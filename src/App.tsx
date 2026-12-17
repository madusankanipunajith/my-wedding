import { MotionConfig } from 'motion/react'
import { RsvpSection } from './components/rsvp/RsvpSection'
import { WishesSection } from './components/wishes/WishesSection'

/**
 * Fixed section slots. Each later story fills its own slot and leaves the rest alone:
 * top (hero), couple, story, details, gallery, wishes, footer.
 */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <section id="top" />
        <section id="couple" />
        <section id="story" />
        <section id="details" />
        <section id="gallery" />
        <RsvpSection />
        <WishesSection />
      </main>
      <footer id="footer" />
    </MotionConfig>
  )
}
