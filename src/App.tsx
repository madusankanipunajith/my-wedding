import { MotionConfig } from 'motion/react'
import { useEffect, useState } from 'react'
import { Hero } from './components/hero/Hero'
import { Intro } from './components/intro/Intro'
import { MusicButton } from './components/music/MusicButton'
import { RsvpSection } from './components/rsvp/RsvpSection'
import { WishesSection } from './components/wishes/WishesSection'

/**
 * Fixed section slots. Each later story fills its own slot and leaves the rest alone:
 * top (hero), couple, story, details, gallery, wishes, footer.
 */
export default function App() {
  const [introOpen, setIntroOpen] = useState(true)

  useEffect(() => {
    if (!introOpen) document.getElementById('top')?.focus({ preventScroll: true })
  }, [introOpen])

  return (
    <MotionConfig reducedMotion="user">
      {introOpen && <Intro onDone={() => setIntroOpen(false)} />}
      <main inert={introOpen}>
        <Hero />
        <section id="couple" />
        <section id="story" />
        <section id="details" />
        <section id="gallery" />
        <RsvpSection />
        <WishesSection />
      </main>
      <footer id="footer" inert={introOpen} />
      <MusicButton inert={introOpen} />
    </MotionConfig>
  )
}
