// Fails if any server secret appears in the built site (INV-1). Run after `npm run build`.
// Secret values come from .env.local, falling back to the process environment (e.g. on CI).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const SECRET_KEY = /PASSWORD|DATABASE_URL|POSTGRES_URL|POSTGRES_PRISMA_URL|SECRET|TOKEN/
const DIST = 'dist'

function parseEnv(text) {
  const env = {}
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line)
    if (!match) continue
    env[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2')
  }
  return env
}

const env = { ...process.env, ...(existsSync('.env.local') ? parseEnv(readFileSync('.env.local', 'utf8')) : {}) }
const candidates = Object.entries(env).filter(([key, value]) => SECRET_KEY.test(key) && typeof value === 'string' && value)
for (const [key, value] of candidates) {
  if (value.length < 8) console.warn(`check:secrets: skipping ${key}, its value is shorter than 8 characters`)
}
const secrets = candidates.filter(([, value]) => value.length >= 8).map(([key, value]) => ({ key, value }))

if (!secrets.length) {
  console.error('check:secrets found no secret values to look for. Pull them with `npx vercel env pull .env.local`.')
  process.exit(1)
}
if (!existsSync(DIST)) {
  console.error('check:secrets: dist/ does not exist. Run `npm run build` first.')
  process.exit(1)
}

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) yield* files(path)
    else yield path
  }
}

const leaks = []
let scanned = 0
for (const file of files(DIST)) {
  scanned++
  const text = readFileSync(file, 'latin1')
  for (const { key, value } of secrets) {
    if (text.includes(value)) leaks.push(`${file}: contains ${key}`)
  }
}

if (leaks.length) {
  console.error(`check:secrets FAILED\n${leaks.join('\n')}`)
  process.exit(1)
}
console.log(`check:secrets passed: ${secrets.length} secret values, ${scanned} files in ${DIST}/`)
