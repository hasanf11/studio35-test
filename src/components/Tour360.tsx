import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import clsx from 'clsx'
import { useLang } from '../i18n'

/**
 * 360-degree viewer for an equirectangular panorama (2:1). Drag or swipe to look around,
 * scroll or pinch to zoom, tilt the phone to look on mobile. Enscape exports these directly.
 */
export default function Tour360({ src, poster, note }: { src: string; poster?: string; note?: string }) {
  const { lang } = useLang()
  const wrap = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [full, setFull] = useState(false)
  const gyro = useRef(false)

  useEffect(() => {
    if (!started) return
    const el = wrap.current!
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.prepend(renderer.domElement)
    renderer.domElement.className = 'absolute inset-0 h-full w-full touch-none'
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100)
    const geo = new THREE.SphereGeometry(50, 64, 40); geo.scale(-1, 1, 1)
    const mat = new THREE.MeshBasicMaterial({ color: 0x222222 })
    scene.add(new THREE.Mesh(geo, mat))
    new THREE.TextureLoader().load(src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
      mat.map = tex; mat.color.set(0xffffff); mat.needsUpdate = true
      setLoaded(true)
    })
    let lon = 180, lat = 0, vLon = 0.03, fov = 75, drag: null | { x: number; y: number; lon: number; lat: number } = null
    let alpha0: number | null = null
    const resize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
    resize(); const ro = new ResizeObserver(resize); ro.observe(el)
    const c = renderer.domElement
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, lon, lat }; vLon = 0; c.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => { if (!drag) return; lon = drag.lon - (e.clientX - drag.x) * 0.12 * (fov / 75); lat = Math.max(-80, Math.min(80, drag.lat + (e.clientY - drag.y) * 0.12 * (fov / 75))) }
    const up = () => { drag = null }
    const wheel = (e: WheelEvent) => { e.preventDefault(); fov = Math.max(35, Math.min(95, fov + e.deltaY * 0.04)); camera.fov = fov; camera.updateProjectionMatrix() }
    const orient = (e: DeviceOrientationEvent) => {
      if (!gyro.current || e.alpha == null || e.beta == null) return
      if (alpha0 == null) alpha0 = e.alpha - lon
      lon = e.alpha - alpha0; lat = Math.max(-80, Math.min(80, e.beta - 90))
    }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up)
    c.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('deviceorientation', orient)
    let raf = 0
    const tick = () => {
      if (!drag && !gyro.current) lon += vLon
      const phi = THREE.MathUtils.degToRad(90 - lat), theta = THREE.MathUtils.degToRad(lon)
      camera.lookAt(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta))
      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('deviceorientation', orient)
      geo.dispose(); mat.map?.dispose(); mat.dispose(); renderer.dispose(); c.remove()
    }
  }, [started, src])

  const toggleFull = () => {
    const el = wrap.current!
    if (!document.fullscreenElement) el.requestFullscreen?.().then(() => setFull(true)).catch(() => setFull((f) => !f))
    else document.exitFullscreen().then(() => setFull(false))
  }
  const enableGyro = async () => {
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
    if (D.requestPermission) { try { if ((await D.requestPermission()) !== 'granted') return } catch { return } }
    gyro.current = !gyro.current
  }

  return (
    <div ref={wrap} className={clsx('relative w-full overflow-hidden bg-[#0b1415] text-[#f6f1e8]', full ? 'h-[100svh]' : 'aspect-[4/5] sm:aspect-[16/9]')}>
      {!started && (
        <button onClick={() => setStarted(true)} className="group absolute inset-0 grid place-items-center">
          {poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-[2s] group-hover:scale-105" loading="lazy" />}
          <span className="relative flex flex-col items-center gap-4">
            <span className="grid h-24 w-24 place-items-center rounded-full border border-white/50 bg-black/30 backdrop-blur-md transition-transform duration-500 group-hover:scale-110">
              <span className="font-display text-3xl">360°</span>
            </span>
            <span className="text-sm font-semibold tracking-wide">{lang === 'ar' ? 'ابدأ الجولة' : 'Start the tour'}</span>
          </span>
        </button>
      )}
      {started && !loaded && <div className="absolute inset-0 grid place-items-center text-sm text-white/70">{lang === 'ar' ? 'جارٍ التحميل…' : 'Loading…'}</div>}
      {started && (
        <div className="absolute bottom-4 end-4 flex gap-2">
          <button onClick={enableGyro} className="h-10 rounded-full bg-black/40 px-4 text-xs font-semibold backdrop-blur ring-1 ring-white/20 md:hidden">{lang === 'ar' ? 'حرّك الهاتف' : 'Move phone'}</button>
          <button onClick={toggleFull} className="h-10 rounded-full bg-black/40 px-4 text-xs font-semibold backdrop-blur ring-1 ring-white/20">{full ? (lang === 'ar' ? 'تصغير' : 'Exit full screen') : (lang === 'ar' ? 'ملء الشاشة' : 'Full screen')}</button>
        </div>
      )}
      {started && <div className="pointer-events-none absolute start-4 top-4 rounded-full bg-black/40 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] backdrop-blur">{lang === 'ar' ? 'اسحب للنظر حولك' : 'Drag to look around'}</div>}
      {note && <div className="pointer-events-none absolute bottom-4 start-4 max-w-[60%] text-[0.72rem] text-white/70">{note}</div>}
    </div>
  )
}
