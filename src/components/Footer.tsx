import { useRef } from 'react'
import { content, type SiteContent } from '../content'
import { shownSections } from '../lib/sections'
import { Butterflies } from './footer/Butterflies'

export function Footer({ site = content, inert }: { site?: Pick<SiteContent, 'gallery'>; inert?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  return (
    <footer
      ref={ref}
      id="footer"
      inert={inert}
      className="overflow-x-clip border-t border-border px-gutter pt-14 pb-[90px] text-center"
    >
      <Butterflies footerRef={ref}>
        <img
          src="/brand/seal-mm.svg"
          alt=""
          width={76}
          height={76}
          className="mx-auto block size-[76px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.15)]"
        />
      </Butterflies>
      <nav aria-label="Quick links" className="mt-6">
        <ul className="m-0 flex list-none flex-wrap justify-center gap-x-2 p-0 md:flex-nowrap md:gap-x-4">
          {shownSections(site).map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="inline-flex min-h-12 items-center px-2 text-[11px] font-medium tracking-[0.2em] whitespace-nowrap text-ink-muted uppercase no-underline hover:text-primary"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-4 text-[13px] text-ink-muted">© 2026 Madhusanka &amp; Madhumadhavi</p>
      <p className="mt-2 text-[13px] text-ink-muted">Designed and developed by Madhusanka Nipunajith</p>
    </footer>
  )
}
