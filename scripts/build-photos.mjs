// Converts the site photos to WebP in public/photos/ and writes their blurred previews to
// src/photos.generated.ts (`npm run photos`). Also writes the Open Graph share image and the seal
// favicons. Exits non-zero if any output is over its size budget or off its required size.
// To add a photo, append it to PHOTOS and rerun.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const SOURCE_DIR = 'docs/design/mock-assets'
const OUT_DIR = 'public/photos'
const PREVIEWS = 'src/photos.generated.ts'
const SEAL = 'public/brand/seal-mm.svg'
const KB = 1024

/**
 * `maxWidth` caps the output width; `budget` is in bytes (hero ≤ 200 KB, others ≤ 120 KB per DESIGN.md).
 * `extract` is a fixed crop box in source pixels, so reruns give identical bytes. Gallery tiles alternate
 * tall 3:4 and square.
 */
const PHOTOS = [
  { name: 'hero-tall', source: 'hero-tall.jpg', maxWidth: 1080, budget: 200 * KB },
  { name: 'hero-wide', source: 'hero-wide.jpg', maxWidth: 1920, budget: 200 * KB },
  { name: 'couple', source: 'couple.jpg', maxWidth: 880, budget: 120 * KB },
  {
    name: 'gallery-1',
    source: 'hero-tall.jpg',
    extract: { left: 90, top: 420, width: 630, height: 840 },
    maxWidth: 900,
    budget: 120 * KB,
  },
  {
    name: 'gallery-2',
    source: 'hero-wide.jpg',
    extract: { left: 400, top: 140, width: 560, height: 560 },
    maxWidth: 900,
    budget: 120 * KB,
  },
  {
    name: 'gallery-3',
    source: 'couple.jpg',
    extract: { left: 0, top: 0, width: 864, height: 1152 },
    maxWidth: 900,
    budget: 120 * KB,
  },
  {
    name: 'gallery-4',
    source: 'ballet-poster.jpg',
    extract: { left: 20, top: 320, width: 700, height: 700 },
    maxWidth: 900,
    budget: 120 * KB,
  },
  {
    name: 'gallery-5',
    source: 'hero-wide.jpg',
    extract: { left: 440, top: 0, width: 540, height: 720 },
    maxWidth: 900,
    budget: 120 * KB,
  },
  {
    name: 'gallery-6',
    source: 'couple.jpg',
    extract: { left: 160, top: 60, width: 560, height: 560 },
    maxWidth: 900,
    budget: 120 * KB,
  },
]

/** WhatsApp previews WebP unreliably, so the share image is a JPEG at the size Open Graph expects. */
const SHARE = { source: 'hero-wide.jpg', out: 'public/og/share.jpg', width: 1200, height: 630, budget: 300 * KB }

/** The 180 px icon is flattened onto the page colour because iOS fills transparency with black. */
const ICONS = [
  { size: 32, background: null },
  { size: 180, background: '#FFF8EE' },
  { size: 512, background: null },
]
const ICON_DIR = 'public/icons'

const PREVIEW_WIDTH = 16

mkdirSync(OUT_DIR, { recursive: true })
mkdirSync(ICON_DIR, { recursive: true })
mkdirSync('public/og', { recursive: true })

const previews = {}
const failures = []

for (const photo of PHOTOS) {
  let input = sharp(join(SOURCE_DIR, photo.source)).rotate()
  if (photo.extract) input = input.extract(photo.extract)
  const out = join(OUT_DIR, `${photo.name}.webp`)
  const info = await input
    .clone()
    .resize({ width: photo.maxWidth, withoutEnlargement: true })
    .webp({ quality: 85, effort: 6 })
    .toFile(out)
  const sizeKb = (info.size / KB).toFixed(1)
  console.log(`${out}: ${info.width}x${info.height}, ${sizeKb} KB`)
  if (info.size > photo.budget) failures.push(`${out} is ${sizeKb} KB, over its ${photo.budget / KB} KB budget`)

  const preview = await input.clone().resize({ width: PREVIEW_WIDTH }).webp({ quality: 40 }).toBuffer()
  previews[photo.name] = `data:image/webp;base64,${preview.toString('base64')}`
}

const share = await sharp(join(SOURCE_DIR, SHARE.source))
  .rotate()
  .resize({ width: SHARE.width, height: SHARE.height, fit: 'cover', position: 'centre' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(SHARE.out)
console.log(`${SHARE.out}: ${share.width}x${share.height}, ${(share.size / KB).toFixed(1)} KB`)
if (share.width !== SHARE.width || share.height !== SHARE.height) {
  failures.push(`${SHARE.out} is ${share.width}x${share.height}, not ${SHARE.width}x${SHARE.height}`)
}
if (share.size > SHARE.budget) failures.push(`${SHARE.out} is over its ${SHARE.budget / KB} KB budget`)

for (const icon of ICONS) {
  const out = join(ICON_DIR, `icon-${icon.size}.png`)
  // The seal is drawn at 240 px; render it above the target size so the downscale stays crisp.
  let image = sharp(SEAL, { density: Math.ceil((72 * icon.size * 2) / 240) }).resize(icon.size, icon.size)
  if (icon.background) image = image.flatten({ background: icon.background })
  const info = await image.png({ compressionLevel: 9 }).toFile(out)
  console.log(`${out}: ${info.width}x${info.height}, ${(info.size / KB).toFixed(1)} KB`)
  if (info.width !== icon.size || info.height !== icon.size) {
    failures.push(`${out} is ${info.width}x${info.height}, not ${icon.size}x${icon.size}`)
  }
}

copyFileSync(SEAL, 'public/favicon.svg')
console.log(`public/favicon.svg: copied from ${SEAL}`)

const body = Object.entries(previews)
  .map(([name, url]) => `  '${name}': '${url}',`)
  .join('\n')
writeFileSync(
  PREVIEWS,
  `// Generated by scripts/build-photos.mjs (npm run photos). Do not edit by hand.\n` +
    `/** Tiny WebP previews, shown blurred while each photo in public/photos/ loads. */\n` +
    `export const photoPreviews = {\n${body}\n} as const\n`,
)
console.log(`${PREVIEWS}: ${Object.keys(previews).length} previews`)

if (failures.length) {
  console.error(`build-photos FAILED\n${failures.join('\n')}`)
  process.exit(1)
}
