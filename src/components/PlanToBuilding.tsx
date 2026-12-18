import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import clsx from 'clsx'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/smooth'
import { loadPlan, type Plan } from '../data/plan'
import { srcSet, url, meta } from '../data/images'
import { useLang, type Txt } from '../i18n'
import { useTheme } from '../theme'

// Building zones on Dayana's ground floor plan (metres, x right, y down), used to give each
// drawn wall line its height. Everything is derived from her DWG; only the heights are assumed.
const ZONES = {
  west: [2.8, 2.6, 11.2, 28.4],
  north: [11.0, 2.6, 38.2, 12.0],
  service: [25.6, 0, 48.4, 7.2],
  pool: [12.6, 14.0, 34.2, 21.8],
}
const inside = (z: number[], x: number, y: number) => x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3]
function wallHeight(x: number, y: number, W: number, H: number) {
  if (inside(ZONES.pool, x, y)) return 0
  if (inside(ZONES.west, x, y) || inside(ZONES.north, x, y) || inside(ZONES.service, x, y)) return 4.4
  if (x < 1.4 || x > W - 1.4 || y < 1.0 || y > H - 1.4) return 2.4
  return 0.55
}

const STEPS: { at: number; n: string; title: Txt; body: Txt }[] = [
  { at: 0, n: '01', title: { en: 'The plan', ar: 'المخطط' }, body: { en: 'Dayana’s ground floor drawing for Rashidiya Villa, read line by line from her own CAD file.', ar: 'مخطط الطابق الأرضي لفيلا الراشدية كما رسمته دايانا، مقروءًا خطًا بخط من ملفها الأصلي.' } },
  { at: 0.26, n: '02', title: { en: 'Walls rise', ar: 'ترتفع الجدران' }, body: { en: 'The bedroom wing and the living wing lift out of the drawing, wrapped around the long pool.', ar: 'يرتفع جناح النوم وجناح المعيشة من المخطط حول المسبح الطويل.' } },
  { at: 0.5, n: '03', title: { en: 'Light and material', ar: 'الضوء والمادة' }, body: { en: 'Sand-coloured walls, water and a grid of date palms that shade the court.', ar: 'جدران بلون الرمل، ماء، وصفوف من النخيل تظلّل الفناء.' } },
  { at: 0.74, n: '04', title: { en: 'The finished design', ar: 'التصميم النهائي' }, body: { en: 'And the villa as Dayana rendered it, by day and into the evening.', ar: 'والفيلا كما صوّرتها دايانا، نهارًا وحتى المساء.' } },
]

type V3 = [number, number, number]
type Key = { p: number; pos: V3; tgt: V3; fov?: number; up?: V3 }

// Dayana's own camera for her aerial renders (V11 by day, N1 at night): Enscape scene 11 in her
// SketchUp model. Its eye and target were moved onto this drawing in Blender, without rendering:
// the model's walls were sliced at 1 m and fitted onto her DWG wall lines (median error 5 cm).
// Units are metres in this scene: x and z centred on the plan, y up.
const V11 = { eye: [31.949, 12.4, 27.262] as V3, tgt: [27.801, 9.352, 24.367] as V3, up: [-0.423, 0.856, -0.295] as V3, vfov: 62.165, aspect: 16 / 9 }
/** Vertical field of view that shows exactly what CSS object-fit: cover shows of her picture. */
const coverFov = (aspect: number) => {
  const t = Math.tan((V11.vfov * Math.PI) / 360)
  return aspect > V11.aspect ? (360 / Math.PI) * Math.atan((t * V11.aspect) / aspect) : V11.vfov
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

function buildScene(plan: Plan) {
  const W = plan.meta.w, H = plan.meta.h
  const cx = W / 2, cz = H / 2
  const X = (x: number) => x - cx
  const Z = (y: number) => y - cz

  // ---- plan lines on the ground, drawn in a diagonal sweep ----
  const planPos: number[] = [], planOrder: number[] = [], planKind: number[] = []
  const push = (lines: number[][], kind: number) => {
    for (const a of lines) for (let i = 2; i < a.length; i += 2) {
      const x0 = a[i - 2], y0 = a[i - 1], x1 = a[i], y1 = a[i + 1]
      planPos.push(X(x0), 0.02, Z(y0), X(x1), 0.02, Z(y1))
      const o0 = (x0 / W) * 0.55 + (y0 / H) * 0.45, o1 = (x1 / W) * 0.55 + (y1 / H) * 0.45
      planOrder.push(o0, o1); planKind.push(kind, kind)
    }
  }
  push(plan.w, 0); push(plan.f, 1); push(plan.c, 1); push(plan.t, 2)
  const planGeo = new THREE.BufferGeometry()
  planGeo.setAttribute('position', new THREE.Float32BufferAttribute(planPos, 3))
  planGeo.setAttribute('aOrder', new THREE.Float32BufferAttribute(planOrder, 1))
  planGeo.setAttribute('aKind', new THREE.Float32BufferAttribute(planKind, 1))

  // ---- walls: every straight wall line becomes a vertical face of its zone's height ----
  const wPos: number[] = [], wTop: number[] = [], wH: number[] = [], wN: number[] = []
  const ePos: number[] = [], eTop: number[] = [], eH: number[] = []
  for (const a of plan.w) for (let i = 2; i < a.length; i += 2) {
    const x0 = a[i - 2], y0 = a[i - 1], x1 = a[i], y1 = a[i + 1]
    const len = Math.hypot(x1 - x0, y1 - y0)
    if (len < 0.22) continue
    const h = wallHeight((x0 + x1) / 2, (y0 + y1) / 2, W, H)
    if (h <= 0) continue
    const nx = -(y1 - y0) / len, nz = (x1 - x0) / len
    const quad: [number, number, number][] = [[x0, y0, 0], [x1, y1, 0], [x1, y1, 1], [x0, y0, 0], [x1, y1, 1], [x0, y0, 1]]
    for (const [x, y, t] of quad) { wPos.push(X(x), 0, Z(y)); wTop.push(t); wH.push(h); wN.push(nx, 0, nz) }
    const edges: [number, number, number][] = [[x0, y0, 1], [x1, y1, 1], [x0, y0, 0], [x0, y0, 1], [x1, y1, 0], [x1, y1, 1]]
    for (const [x, y, t] of edges) { ePos.push(X(x), 0, Z(y)); eTop.push(t); eH.push(h) }
  }
  const wallGeo = new THREE.BufferGeometry()
  wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3))
  wallGeo.setAttribute('aTop', new THREE.Float32BufferAttribute(wTop, 1))
  wallGeo.setAttribute('aH', new THREE.Float32BufferAttribute(wH, 1))
  wallGeo.setAttribute('aN', new THREE.Float32BufferAttribute(wN, 3))
  const edgeGeo = new THREE.BufferGeometry()
  edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(ePos, 3))
  edgeGeo.setAttribute('aTop', new THREE.Float32BufferAttribute(eTop, 1))
  edgeGeo.setAttribute('aH', new THREE.Float32BufferAttribute(eH, 1))

  // ---- palms: one per tree symbol on the plan (clustered from the drawing) ----
  const cells = new Map<string, { x: number; y: number; n: number }>()
  for (const a of plan.t) for (let i = 0; i < a.length; i += 2) {
    const k = `${Math.floor(a[i] / 3.2)}:${Math.floor(a[i + 1] / 3.2)}`
    const c = cells.get(k) ?? { x: 0, y: 0, n: 0 }
    c.x += a[i]; c.y += a[i + 1]; c.n++; cells.set(k, c)
  }
  const palms = [...cells.values()].filter((c) => c.n > 30).map((c) => [c.x / c.n, c.y / c.n])
  // merge neighbours that fell into two cells
  const merged: number[][] = []
  for (const p of palms) if (!merged.some((m) => Math.hypot(m[0] - p[0], m[1] - p[1]) < 2.2)) merged.push(p)
  const pPos: number[] = [], pT: number[] = []
  for (const [px, py] of merged) {
    const bx = X(px), bz = Z(py), top = 6.2 + ((px * 13.7 + py * 7.1) % 1.4)
    const segs = 8
    for (let s = 0; s < segs; s++) { // trunk, slightly curved
      const t0 = s / segs, t1 = (s + 1) / segs
      pPos.push(bx + Math.sin(t0 * 1.4) * 0.25, t0 * top, bz, bx + Math.sin(t1 * 1.4) * 0.25, t1 * top, bz); pT.push(t0, t1)
    }
    const fronds = 16
    const hx = bx + Math.sin(1.4) * 0.25
    for (let f = 0; f < fronds; f++) {
      const ang = (f / fronds) * Math.PI * 2 + px * 0.7
      const len = 2.6 + ((f * 7) % 5) * 0.22
      const lift = f % 2 ? 0.7 : 1.1
      const pt = (u: number): [number, number, number] => [
        hx + Math.cos(ang) * len * u,
        top + lift * Math.sin(u * Math.PI * 0.7) - 1.9 * u * u,
        bz + Math.sin(ang) * len * u,
      ]
      let prev = pt(0)
      for (let s2 = 1; s2 <= 7; s2++) {
        const u = s2 / 7, cur = pt(u)
        pPos.push(...prev, ...cur); pT.push(1 + (u - 1 / 7), 1 + u)
        // two leaflets hanging off each frond segment
        const lw = 0.55 * (1 - u * 0.6)
        for (const side of [-1, 1]) {
          const ox = -Math.sin(ang) * lw * side, oz = Math.cos(ang) * lw * side
          pPos.push(...cur, cur[0] + ox, cur[1] - 0.35, cur[2] + oz); pT.push(1 + u, 1 + u)
        }
        prev = cur
      }
    }
  }
  const palmGeo = new THREE.BufferGeometry()
  palmGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3))
  palmGeo.setAttribute('aT', new THREE.Float32BufferAttribute(pT, 1))

  return { W, H, planGeo, wallGeo, edgeGeo, palmGeo, pool: ZONES.pool.map((v, i) => (i % 2 ? Z(v) : X(v))), X, Z }
}

const lineVS = /* glsl */ `
  attribute float aOrder; attribute float aKind;
  varying float vOrder; varying float vKind;
  void main() { vOrder = aOrder; vKind = aKind; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const lineFS = /* glsl */ `
  uniform float uDraw; uniform float uFade; uniform vec3 uInk; uniform vec3 uAccent; uniform float uKindFade;
  varying float vOrder; varying float vKind;
  void main() {
    float d = smoothstep(vOrder - 0.002, vOrder + 0.002, uDraw * 1.02);
    float a = d * uFade * (vKind < 0.5 ? 0.95 : mix(0.55, 0.0, uKindFade));
    if (a < 0.01) discard;
    vec3 c = vKind > 1.5 ? uAccent : uInk;
    gl_FragColor = vec4(c, a);
  }
`
const wallVS = /* glsl */ `
  attribute float aTop; attribute float aH; attribute vec3 aN;
  uniform float uGrow; varying vec3 vN; varying float vY; varying float vTop;
  void main() {
    vec3 p = position; float g = clamp(uGrow * 1.25 - (1.0 - aH / 4.4) * 0.25, 0.0, 1.0);
    p.y = aTop * aH * g; vN = aN; vY = p.y; vTop = aTop;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const wallFS = /* glsl */ `
  uniform float uMat; uniform float uOpacity; uniform vec3 uGhost; uniform vec3 uSand; uniform vec3 uSun; uniform float uEvening;
  varying vec3 vN; varying float vY; varying float vTop;
  void main() {
    float l = 0.62 + 0.38 * abs(dot(normalize(vN), normalize(uSun)));
    float ao = mix(0.72, 1.0, smoothstep(0.0, 0.9, vTop));
    vec3 sand = uSand * l * ao;
    vec3 dusk = sand * vec3(0.92, 0.80, 0.70) + vec3(0.16, 0.09, 0.03) * (1.0 - vTop) * 0.9;
    vec3 warm = mix(sand, dusk, uEvening);
    vec3 c = mix(uGhost, warm, uMat);
    float a = mix(0.08 + 0.10 * vTop, 1.0, uMat) * uOpacity;
    gl_FragColor = vec4(c, a);
  }
`
const edgeVS = /* glsl */ `
  attribute float aTop; attribute float aH; uniform float uGrow;
  void main() { vec3 p = position; float g = clamp(uGrow * 1.25 - (1.0 - aH / 4.4) * 0.25, 0.0, 1.0); p.y = aTop * aH * g + 0.01; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }
`
const edgeFS = /* glsl */ `uniform vec3 uInk; uniform float uA; void main() { if (uA < 0.01) discard; gl_FragColor = vec4(uInk, uA); }`
const palmVS = /* glsl */ `
  attribute float aT; uniform float uGrow; varying float vT;
  void main() { vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const palmFS = /* glsl */ `
  uniform float uGrow; uniform vec3 uInk; uniform vec3 uLeaf; uniform float uMat; varying float vT;
  void main() { if (vT > uGrow * 2.0) discard; vec3 c = mix(uInk, vT > 1.0 ? uLeaf : uLeaf * vec3(1.3, 1.0, 0.7), uMat); gl_FragColor = vec4(c, 0.9); }
`

export default function PlanToBuilding() {
  const { L, lang } = useLang()
  const { theme } = useTheme()
  const section = useRef<HTMLElement>(null)
  const canvasWrap = useRef<HTMLDivElement>(null)
  const dayImg = useRef<HTMLDivElement>(null)
  const nightImg = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [failed, setFailed] = useState(false)
  const themeRef = useRef(theme)
  themeRef.current = theme

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    loadPlan().then((plan) => {
      if (disposed) return
      const wrap = canvasWrap.current!
      let renderer: THREE.WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
      } catch { setFailed(true); return }
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.75 : 2)
      renderer.setPixelRatio(dpr)
      wrap.appendChild(renderer.domElement)
      renderer.domElement.className = 'absolute inset-0 h-full w-full'
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 600)
      const S = buildScene(plan)

      const dark = () => themeRef.current === 'dark'
      const ink = new THREE.Color(), accent = new THREE.Color(), ghost = new THREE.Color()
      const uniforms = {
        uDraw: { value: 0 }, uFade: { value: 1 }, uInk: { value: ink }, uAccent: { value: accent }, uKindFade: { value: 0 },
        uGrow: { value: 0 }, uMat: { value: 0 }, uOpacity: { value: 1 }, uGhost: { value: ghost },
        uSand: { value: new THREE.Color('#e6d2b0') }, uSun: { value: new THREE.Vector3(0.6, 0.4, 0.8) }, uEvening: { value: 0 },
        uA: { value: 0.8 }, uLeaf: { value: new THREE.Color('#8fa866') },
      }
      const planMat = new THREE.ShaderMaterial({ vertexShader: lineVS, fragmentShader: lineFS, uniforms, transparent: true, depthWrite: false })
      const wallMat = new THREE.ShaderMaterial({ vertexShader: wallVS, fragmentShader: wallFS, uniforms, transparent: true, side: THREE.DoubleSide, depthWrite: false })
      const edgeMat = new THREE.ShaderMaterial({ vertexShader: edgeVS, fragmentShader: edgeFS, uniforms, transparent: true, depthWrite: false })
      const palmMat = new THREE.ShaderMaterial({ vertexShader: palmVS, fragmentShader: palmFS, uniforms, transparent: true, depthWrite: false })
      scene.add(new THREE.LineSegments(S.planGeo, planMat))
      const walls = new THREE.Mesh(S.wallGeo, wallMat); walls.renderOrder = 2; scene.add(walls)
      const edges = new THREE.LineSegments(S.edgeGeo, edgeMat); edges.renderOrder = 3; scene.add(edges)
      const palms = new THREE.LineSegments(S.palmGeo, palmMat); palms.renderOrder = 4; scene.add(palms)
      const [px0, pz0, px1, pz1] = S.pool
      const water = new THREE.Mesh(new THREE.PlaneGeometry(px1 - px0, pz1 - pz0), new THREE.MeshBasicMaterial({ color: '#5fbfc6', transparent: true, opacity: 0 }))
      water.rotation.x = -Math.PI / 2; water.position.set((px0 + px1) / 2, 0.03, (pz0 + pz1) / 2); water.renderOrder = 1; scene.add(water)
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(S.W + 0.4, S.H + 0.4), new THREE.MeshBasicMaterial({ color: '#cdb995', transparent: true, opacity: 0 }))
      ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.renderOrder = -1; scene.add(ground)

      const keys = (aspect: number): Key[] => {
        const fov = (34 * Math.PI) / 180
        const fit = Math.max(S.H / (2 * Math.tan(fov / 2)), S.W / (2 * Math.tan(fov / 2) * aspect)) * 1.12
        const far = aspect < 1 ? 1.25 : 1
        return [
          { p: 0, pos: [0, fit, 0.001], tgt: [0, 0, 0] },
          { p: 0.24, pos: [0, fit * 0.98, 0.001], tgt: [0, 0, 0] },
          { p: 0.48, pos: [-34 * far, 30 * far, 40 * far], tgt: [0, 0, -1] },
          // lands on her camera before her render fades in, and holds there
          { p: 0.72, pos: V11.eye, tgt: V11.tgt, fov: coverFov(aspect), up: V11.up },
          { p: 1, pos: V11.eye, tgt: V11.tgt, fov: coverFov(aspect), up: V11.up },
        ]
      }
      let K = keys(1)
      const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), t0 = new THREE.Vector3(), t1 = new THREE.Vector3(), u0 = new THREE.Vector3(), u1 = new THREE.Vector3()
      const resize = () => {
        const w = wrap.clientWidth, h = wrap.clientHeight
        renderer.setSize(w, h, false)
        camera.aspect = w / h; camera.updateProjectionMatrix(); K = keys(w / h)
      }
      resize()
      const ro = new ResizeObserver(resize); ro.observe(wrap)

      let progress = 0, shown = 0, raf = 0, visible = false
      const draw = () => {
        raf = 0
        shown += (progress - shown) * (reducedMotion() ? 1 : 0.14)
        const p = shown
        const d = dark()
        ink.set(d ? '#efe9df' : '#1b2a2c'); accent.set(d ? '#7db0b3' : '#2f6267'); ghost.set(d ? '#cfe3e3' : '#3e7379')
        uniforms.uDraw.value = smooth(0.0, 0.2, p)
        uniforms.uKindFade.value = smooth(0.3, 0.55, p)
        uniforms.uGrow.value = smooth(0.26, 0.5, p)
        uniforms.uMat.value = smooth(0.5, 0.64, p)
        uniforms.uEvening.value = smooth(0.62, 0.72, p)
        uniforms.uA.value = (1 - smooth(0.52, 0.66, p)) * 0.85 * smooth(0.26, 0.3, p)
        uniforms.uFade.value = 1 - smooth(0.55, 0.68, p) * 0.75
        ;(water.material as THREE.MeshBasicMaterial).opacity = smooth(0.42, 0.6, p) * 0.85
        ;(ground.material as THREE.MeshBasicMaterial).opacity = smooth(0.5, 0.66, p) * 0.92
        // camera along the keyframes
        let a = K[0], b = K[K.length - 1]
        for (let i = 0; i < K.length - 1; i++) if (p >= K[i].p && p <= K[i + 1].p) { a = K[i]; b = K[i + 1]; break }
        const u = smooth(a.p, b.p, p)
        v0.fromArray(a.pos); v1.fromArray(b.pos); t0.fromArray(a.tgt); t1.fromArray(b.tgt)
        camera.position.lerpVectors(v0, v1, u)
        u0.fromArray(a.up ?? [0, 1, 0]); u1.fromArray(b.up ?? [0, 1, 0])
        camera.up.copy(u0.lerp(u1, u).normalize())
        const fov = (a.fov ?? 34) + ((b.fov ?? 34) - (a.fov ?? 34)) * u
        if (Math.abs(camera.fov - fov) > 1e-4) { camera.fov = fov; camera.updateProjectionMatrix() }
        camera.lookAt(t0.lerp(t1, u))
        renderer.render(scene, camera)
        if (dayImg.current) dayImg.current.style.opacity = String(smooth(0.74, 0.84, p))
        if (nightImg.current) nightImg.current.style.opacity = String(smooth(0.9, 0.98, p))
        if (bar.current) bar.current.style.transform = `scaleX(${p})`
        if (Math.abs(progress - shown) > 0.0005 && visible) raf = requestAnimationFrame(draw)
      }
      const kick = () => { if (!raf) raf = requestAnimationFrame(draw) }

      const st = ScrollTrigger.create({
        trigger: section.current!,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          progress = self.progress
          const s = STEPS.reduce((acc, x, i) => (progress >= x.at ? i : acc), 0)
          setStep(s)
          kick()
        },
        onToggle: (self) => { visible = self.isActive || true; kick() },
      })
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() })
      io.observe(section.current!)
      const themeObs = new MutationObserver(kick)
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
      kick()

      cleanup = () => {
        st.kill(); ro.disconnect(); io.disconnect(); themeObs.disconnect()
        cancelAnimationFrame(raf)
        scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.() })
        renderer.dispose(); renderer.domElement.remove()
      }
    })
    return () => { disposed = true; cleanup() }
  }, [])

  useLayoutEffect(() => {
    const el = section.current!
    const ctx = gsap.context(() => {
      gsap.fromTo('.ptb-intro', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  const day = 'exterior-day/v11', night = 'exterior-night/n1'
  return (
    <section ref={section} className="relative h-[520svh] bg-bg" aria-label={lang === 'ar' ? 'من المخطط إلى المبنى' : 'From plan to building'}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={canvasWrap} className="absolute inset-0" />
        {failed && <div className="absolute inset-0 grid place-items-center text-ink-3">3D is not available on this device.</div>}
        <div ref={dayImg} className="absolute inset-0 opacity-0" style={{ opacity: 0 }}>
          <img src={url(day, meta(day).sizes[1])} srcSet={srcSet(day)} sizes="100vw" alt={lang === 'ar' ? 'فيلا الراشدية من الأعلى' : 'Rashidiya Villa from above, render by Dayana Hamad'} className="h-full w-full object-cover" loading="lazy" />
        </div>
        <div ref={nightImg} className="absolute inset-0" style={{ opacity: 0 }}>
          <img src={url(night, meta(night).sizes[1])} srcSet={srcSet(night)} sizes="100vw" alt="" className="h-full w-full object-cover" loading="lazy" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--bg)_0%,transparent_45%)] opacity-70 max-md:hidden rtl:bg-[linear-gradient(270deg,var(--bg)_0%,transparent_45%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--bg)_0%,transparent_26%,transparent_58%,var(--bg)_88%)] opacity-90 md:hidden" />

        <div className="ptb-intro container-x pointer-events-none relative z-10 flex h-full flex-col justify-between py-24 md:py-28">
          <div>
            <div className="eyebrow mb-4 flex items-center gap-3"><span className="h-px w-8 bg-current opacity-50" />{lang === 'ar' ? 'مشروع مميز · فيلا الراشدية' : 'Signature project · Rashidiya Villa'}</div>
            <h2 className="display max-w-[12ch] text-[clamp(2.4rem,5.6vw,5.4rem)] text-ink">{lang === 'ar' ? 'من المخطط إلى المكان' : 'From plan to place'}</h2>
          </div>
          <div className="max-w-md">
            <div className="relative h-[11.5rem] md:h-[10rem]">
              {STEPS.map((s, i) => (
                <div key={s.n} className={clsx('absolute inset-x-0 bottom-0 transition-[opacity,transform] duration-700 ease-out-expo', i === step ? 'translate-y-0 opacity-100' : i < step ? '-translate-y-6 opacity-0' : 'translate-y-6 opacity-0')}>
                  <div className="mb-3 flex items-baseline gap-3">
                    <span className="font-display text-3xl text-teal">{s.n}</span>
                    <span className="display text-[2rem] text-ink">{L(s.title)}</span>
                  </div>
                  <p className={clsx('text-[0.98rem] leading-relaxed', step === 3 ? 'text-[#f6f1e8]' : 'text-ink-2')} style={step === 3 ? { textShadow: '0 1px 18px rgba(0,0,0,.6)' } : undefined}>{L(s.body)}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 h-px w-full bg-line"><div ref={bar} className="h-full origin-left bg-teal rtl:origin-right" style={{ transform: 'scaleX(0)' }} /></div>
          </div>
        </div>
      </div>
    </section>
  )
}
