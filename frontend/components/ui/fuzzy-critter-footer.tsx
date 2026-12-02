"use client"

import * as React from "react"
import {
  bendFor,
  bodyAt,
  dropStart,
  floorFor,
  // FuzzyCritterStage, // Moved to HeroSection
  makeBody,
  restInRow,
  stepBodies,
  unitFor,
  type Body,
  type Critter,
  type CritterEyes,
  type CritterShape,
  type Hand,
  type World,
} from "@/components/ui/fuzzy-critter-stage"

export type { Body, Critter, CritterEyes, CritterShape, Hand, World }
export { bendFor, bodyAt, dropStart, floorFor, makeBody, restInRow, stepBodies, unitFor }

export type FooterLink = { label: string; href: string }
export type FooterColumn = { title: string; links: FooterLink[] }

export type FuzzyCritterFooterProps = {
  /** The giant word along the bottom; it fits the footer width */
  wordmark?: string
  /** Optional logo rendered to the left of the brand name */
  logo?: React.ReactNode
  /** Small name over the tagline */
  name?: string
  tagline?: string
  columns?: FooterColumn[]
  legal?: FooterLink[]
  copyright?: string
  /** The creatures that drop in, left to right */
  critters?: Critter[]
  /** Fall acceleration, stage px/s² */
  gravity?: number
  /** Restitution off the floor, walls and each other (0–0.9) */
  bounce?: number
  /** Breeze in the fur. 0 holds still. */
  wind?: number
  /** Fur strands per creature, as a multiple of 10 000 */
  density?: number
  /** Little synthesised blips on grab, click and landing */
  sound?: boolean
  volume?: number
  /** The wordmark arcs while the footer is partly on screen and straightens as it settles */
  curve?: boolean
  /** Now and then a resting creature hops on its own */
  idleHops?: boolean
  /** Label of the re-drop button. Empty string hides it. */
  dropLabel?: string
  onDrop?: () => void
  onCritterClick?: (shape: CritterShape) => void
  className?: string
}

const CSS =
  ".fcf-root{position:relative;overflow:hidden;width:100%;box-sizing:border-box;padding:72px clamp(20px,5vw,64px) 48px;border-top:1px solid var(--color-border);background:var(--color-background);color:var(--color-foreground);font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased}" +
  ".fcf-root *,.fcf-root *::before,.fcf-root *::after{box-sizing:border-box}" +
  ".fcf-top{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:40px clamp(48px,9vw,128px);max-width:72rem;margin:0 auto}" +
  ".fcf-brand{display:flex;align-items:flex-start;gap:16px}" +
  ".fcf-logo{flex-shrink:0;margin-top:2px}" +
  ".fcf-name{margin:0;font-size:22px;line-height:1.2;font-weight:500;letter-spacing:-.02em}" +
  ".fcf-tag{margin:8px 0 0;max-width:26ch;font-size:15px;line-height:1.5;color:var(--color-muted-foreground)}" +
  ".fcf-cols{display:flex;flex-wrap:wrap;justify-content:center;gap:32px clamp(48px,9vw,128px)}" +
  ".fcf-ct{margin:0 0 14px;font-size:13px;line-height:1.2;color:var(--color-muted-foreground)}" +
  ".fcf-list{margin:0;padding:0;list-style:none}" +
  ".fcf-list li{margin:0;line-height:1.3}" +
  ".fcf-list li+li{margin-top:10px}" +
  ".fcf-link{position:relative;z-index:3;color:var(--color-foreground);text-decoration:none;font-size:15px;transition:color .2s ease}" +
  ".fcf-link:hover{color:var(--color-muted-foreground)}" +
  ".fcf-link:focus-visible,.fcf-again:focus-visible{outline:2px solid var(--color-primary);outline-offset:3px;border-radius:2px}" +
  ".fcf-bottom{position:relative;z-index:3;display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;text-align:center;gap:12px 24px;margin-top:64px;padding-top:20px;border-top:1px solid var(--color-border);font-size:13px;line-height:1.3;color:var(--color-muted-foreground)}" +
  ".fcf-legal{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:20px}" +
  ".fcf-legal .fcf-link{font-size:13px;color:var(--color-muted-foreground)}" +
  ".fcf-legal .fcf-link:hover{color:var(--color-foreground)}" +
  ".fcf-again{margin:0;padding:0;border:0;background:none;font:inherit;line-height:inherit;color:var(--color-foreground);cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--color-border);transition:text-decoration-color .2s ease}" +
  ".fcf-again:hover{text-decoration-color:currentColor}" +
  ".fcf-word{position:relative;z-index:1;display:block;left:50%;width:max-content;margin:clamp(48px,7vw,110px) 0 0;padding:0 .065em .05em 0;transform:translateX(-50%);font-size:22vw;font-weight:400;letter-spacing:-.065em;line-height:.82;white-space:nowrap;color:var(--color-foreground);user-select:none;-webkit-user-select:none}" +
  ".fcf-ch{display:inline-block;transform-origin:50% 0}" +
  ".fcf-haze{position:absolute;left:0;right:0;top:0;height:150px;z-index:2;pointer-events:none}" +
  ".fcf-haze i{position:absolute;inset:0}" +
  ".fcf-haze i:nth-child(1){-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);-webkit-mask-image:linear-gradient(#000 0%,#000 55%,transparent 100%);mask-image:linear-gradient(#000 0%,#000 55%,transparent 100%)}" +
  ".fcf-haze i:nth-child(2){-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);-webkit-mask-image:linear-gradient(#000 0%,#000 30%,transparent 70%);mask-image:linear-gradient(#000 0%,#000 30%,transparent 70%)}" +
  ".fcf-haze i:nth-child(3){-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);-webkit-mask-image:linear-gradient(#000 0%,transparent 45%);mask-image:linear-gradient(#000 0%,transparent 45%)}" +
  ".fcf-haze::after{content:'';position:absolute;inset:0;background:linear-gradient(var(--color-background),transparent 38%)}" +
  ".fcf-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}" +
  "@media (max-width:760px){.fcf-root{padding:48px 20px 36px}.fcf-top{flex-direction:column;align-items:center;text-align:center;gap:32px}.fcf-brand{flex-direction:column;align-items:center;gap:12px}.fcf-tag{margin-inline:auto}.fcf-cols{justify-content:center;gap:28px 44px}.fcf-bottom{margin-top:40px;padding-top:16px}.fcf-word{margin-top:36px}}" +
  "@media (prefers-reduced-motion:reduce){.fcf-link,.fcf-again{transition:none}}"

const DEFAULT_COLUMNS: FooterColumn[] = [
  { title: "Product", links: [{ label: "Overview", href: "#" }, { label: "Pricing", href: "#" }, { label: "Changelog", href: "#" }, { label: "Roadmap", href: "#" }] },
  { title: "Company", links: [{ label: "About", href: "#" }, { label: "Careers", href: "#" }, { label: "Press", href: "#" }, { label: "Contact", href: "#" }] },
  { title: "Elsewhere", links: [{ label: "Journal", href: "#" }, { label: "Newsletter", href: "#" }, { label: "Community", href: "#" }, { label: "Press kit", href: "#" }] },
]
const DEFAULT_LEGAL: FooterLink[] = [{ label: "Privacy", href: "#" }, { label: "Terms", href: "#" }]

/** Wordmark arc for glyph i of n at bend w (0 = straight): em offsets and degrees */
export function arcFor(i: number, n: number, w: number) {
  const c = n > 1 ? (i / (n - 1)) * 2 - 1 : 0
  return { x: w * 0.14 * c, y: w * 0.2 * c * c, deg: w * 13 * c }
}

export default function FuzzyCritterFooter({
  logo,
  name = "Tuftworks",
  tagline = "Soft little things that sit on your desk.",
  columns = DEFAULT_COLUMNS,
  legal = DEFAULT_LEGAL,
  copyright = "© 2026 Tuftworks",
  className,
}: FuzzyCritterFooterProps) {
  return (
    <footer className={"fcf-root" + (className ? " " + className : "")}>
      <style>{CSS}</style>
      <div className="fcf-top">
        <div className="fcf-brand">
          {logo ? <div className="fcf-logo">{logo}</div> : null}
          <div>
            <p className="fcf-name">{name}</p>
            <p className="fcf-tag">{tagline}</p>
          </div>
        </div>
        <nav className="fcf-cols" aria-label="Footer">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="fcf-ct">{col.title}</p>
              <ul className="fcf-list">
                {col.links.map((l) => {
                  const external = /^https?:\/\//.test(l.href)
                  return (
                    <li key={l.label}>
                      <a
                        className="fcf-link"
                        href={l.href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                      >
                        {l.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="fcf-bottom">
        <span>{copyright}</span>
        <span className="fcf-legal">
          {legal.map((l) => (
            <a key={l.label} className="fcf-link" href={l.href}>{l.label}</a>
          ))}
          {/* Re-drop button disabled while footer cubes/critters are commented out
          {dropLabel ? (
            <button type="button" className="fcf-again" onClick={() => dropRef.current()}>{dropLabel}</button>
          ) : null}
          */}
        </span>
      </div>
      {/* Footer watermark commented out (now used in HeroSection)
      <div ref={wordRef} className="fcf-word" aria-label={wordmark} role="img">
        {Array.from(wordmark).map((ch, i) => (
          <span key={i} className="fcf-ch" aria-hidden="true">{ch}</span>
        ))}
      </div>
      */}
      {/* Footer cubes / fuzzy critters component commented out (now used in HeroSection)
      <FuzzyCritterStage
        rootRef={rootRef}
        critters={critters}
        gravity={gravity}
        bounce={bounce}
        wind={wind}
        density={density}
        sound={sound}
        volume={volume}
        idleHops={idleHops}
        dropMode="scroll-bottom"
        curve={curve}
        onDrop={onDrop}
        onCritterClick={onCritterClick}
        onPlace={handlePlace}
        dropTriggerRef={dropRef}
      />
      <div ref={hazeRef} className="fcf-haze" aria-hidden="true"><i /><i /><i /></div>
      <p className="fcf-sr">Six fuzzy creatures sit along the bottom of the footer. Drag them around, or click one to make it hop.</p>
      */}
    </footer>
  )
}
