import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { LangProvider } from './i18n'
import { ThemeProvider } from './theme'
import Header from './components/Header'
import Footer from './components/Footer'
import Loader from './components/Loader'
import WhatsAppFab from './components/WhatsAppFab'
import { ScrollTrigger, scrollToTop, startSmooth } from './lib/smooth'
import { pick, preload } from './data/images'
import { HERO_FRAMES } from './components/Hero'
import { loadPlan } from './data/plan'
import Home from './pages/Home'

const Projects = lazy(() => import('./pages/Projects'))
const ProjectPage = lazy(() => import('./pages/ProjectPage'))
const Studio = lazy(() => import('./pages/Studio'))
const Services = lazy(() => import('./pages/Services'))
const Archive = lazy(() => import('./pages/Archive'))
const Press = lazy(() => import('./pages/Press'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

const EASE = [0.76, 0, 0.24, 1] as const
let firstPage = true

function Curtain() {
  const skip = firstPage
  useEffect(() => { firstPage = false }, [])
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[70] origin-bottom bg-[#1f3a3d]"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.65, ease: EASE } }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[70] origin-top bg-[#1f3a3d]"
        initial={{ scaleY: skip ? 0 : 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.85, ease: EASE, delay: 0.05 } }}
        exit={{ scaleY: 0 }}
      />
    </>
  )
}

const HERO_ROUTES = (p: string) => p === '/' || /^\/projects\/[^/]+/.test(p)

function Shell({ ready }: { ready: boolean }) {
  const loc = useLocation()
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])
  const onExit = useCallback(() => {
    scrollToTop(true)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [])
  return (
    <div className="grain">
      <Header overHero={HERO_ROUTES(loc.pathname)} />
      <AnimatePresence mode="wait" onExitComplete={onExit}>
        <motion.main key={loc.pathname} id="main" className="relative">
          <Suspense fallback={<div className="min-h-[100svh]" />}>
            <Routes location={loc}>
              <Route path="/" element={<Home ready={ready} />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:slug" element={<ProjectPage />} />
              <Route path="/studio" element={<Studio />} />
              <Route path="/services" element={<Services />} />
              <Route path="/archive" element={<Archive />} />
              <Route path="/press" element={<Press />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <Footer />
          <Curtain />
        </motion.main>
      </AnimatePresence>
      <WhatsAppFab />
    </div>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [loaderGone, setLoaderGone] = useState(false)
  useEffect(() => { startSmooth() }, [])
  const w = window.innerWidth
  const tasks = [
    () => preload(pick(HERO_FRAMES[0].k, w)),
    () => preload(pick(HERO_FRAMES[1].k, w)),
    () => preload(pick(HERO_FRAMES[0].night ?? HERO_FRAMES[0].k, w)),
    () => preload('/brand/signature.png'),
    () => loadPlan(),
  ]
  return (
    <ThemeProvider>
      <LangProvider>
        <BrowserRouter>
          <Shell ready={ready} />
          {!loaderGone && (
            <Loader
              tasks={tasks}
              onDone={() => { setLoaderGone(true); ScrollTrigger.refresh() }}
            />
          )}
          <ReadySignal onReady={() => setReady(true)} gone={loaderGone} />
        </BrowserRouter>
      </LangProvider>
    </ThemeProvider>
  )
}

/** The hero waits for the loader's exit so its title animation is seen in full. */
function ReadySignal({ gone, onReady }: { gone: boolean; onReady: () => void }) {
  useEffect(() => { if (gone) onReady() }, [gone, onReady])
  return null
}
