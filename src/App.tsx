import { MotionConfig } from 'motion/react'
import { useEffect, useState } from 'react'
import { content } from './content'
import { CoupleSection } from './components/couple/CoupleSection'
import { DetailsSection } from './components/details/DetailsSection'
import { Footer } from './components/Footer'
import { GallerySection } from './components/gallery/GallerySection'
import { Hero } from './components/hero/Hero'
import { Intro } from './components/intro/Intro'
import { MusicButton } from './components/music/MusicButton'
import { Nav } from './components/Nav'
import { RsvpSection } from './components/rsvp/RsvpSection'
import { SectionSeal } from './components/SealOrnament'
import { StorySection } from './components/story/StorySection'
import { WishesSection } from './components/wishes/WishesSection'

/** Page order: hero, couple, story, details, gallery (only with photos), RSVP, wishes, footer. */
export default function App() {
  const [introOpen, setIntroOpen] = useState(true)

  useEffect(() => {
    if (!introOpen) document.getElementById('top')?.focus({ preventScroll: true })
  }, [introOpen])

  return (
    <MotionConfig reducedMotion="user">
      {introOpen && <Intro onDone={() => setIntroOpen(false)} />}
      <Nav inert={introOpen} />
      <main inert={introOpen}>
        <Hero />
        <CoupleSection />
        <SectionSeal />
        <StorySection />
        <SectionSeal />
        <DetailsSection />
        {content.gallery.length > 0 && (
          <>
            <SectionSeal />
            <GallerySection />
          </>
        )}
        <SectionSeal />
        <RsvpSection />
        <SectionSeal />
        <WishesSection />
      </main>
      <Footer inert={introOpen} />
      <MusicButton inert={introOpen} />
    </MotionConfig>
  )
}
