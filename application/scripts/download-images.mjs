#!/usr/bin/env node
// Populate /public/images/ with real photos from Unsplash.
//
// Strategy:
//   1. Run a small number of SEARCH queries (each returns ~30 photo IDs)
//      to stay well under the free tier 50-requests-per-hour ceiling.
//   2. Deterministically assign photos from those pools to each slot in
//      listings.json / suburbs.json / agents.json (uses listing.id + index
//      as an assignment key so the mapping is stable across re-runs).
//   3. Download each assigned photo from the Unsplash CDN (no rate limit)
//      to /public/images/.
//   4. Rewrite the seed JSON files with local paths.
//
// Idempotent: skips files that already exist on disk.

import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const DATA_DIR = join(ROOT, 'src', 'data')

// ---------- Load .env.local ----------
try {
  const envText = readFileSync(join(ROOT, '.env.local'), 'utf8')
  for (const line of envText.split('\n')) {
    const match = line.match(/^([A-Z_]+)=(.*)$/)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2]
  }
} catch { /* no .env.local, rely on process.env */ }

const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY
if (!UNSPLASH_KEY) {
  console.error('Missing UNSPLASH_ACCESS_KEY in .env.local or environment')
  process.exit(1)
}

// ---------- Image slot → search query mapping ----------
// Each listing image slot is keyed by (property type, image index).
// Index 0 = exterior; 1–3 = interior rooms (kitchen, living, bedroom, bathroom).

function exteriorQuery(propertyType) {
  switch (propertyType) {
    case 'terrace':    return 'sydney terrace house exterior'
    case 'apartment':  return 'modern apartment building exterior'
    case 'townhouse':  return 'townhouse exterior modern'
    case 'house':      return 'modern australian house exterior'
    case 'unit':       return 'apartment building exterior'
    default:           return 'house exterior modern'
  }
}

const INTERIOR_QUERIES_BY_INDEX = [
  null,                      // slot 0 is exterior
  'modern kitchen interior',
  'modern living room interior',
  'modern bedroom interior',
  'modern bathroom interior',
]

const SUBURB_HERO_QUERY = 'sydney suburb street aerial'
const AGENT_PORTRAIT_QUERY = 'professional headshot portrait'

// ---------- Unsplash client ----------

async function unsplashSearch(query, perPage = 30) {
  const url = new URL('https://api.unsplash.com/search/photos')
  url.searchParams.set('query', query)
  url.searchParams.set('per_page', String(perPage))
  url.searchParams.set('orientation', 'landscape')
  url.searchParams.set('content_filter', 'high')

  const res = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${UNSPLASH_KEY}`,
      'Accept-Version': 'v1',
    },
  })
  if (!res.ok) {
    throw new Error(`Unsplash search failed ${res.status}: ${await res.text()}`)
  }
  const data = await res.json()
  return data.results
}

async function unsplashSearchPortrait(query, perPage = 20) {
  const url = new URL('https://api.unsplash.com/search/photos')
  url.searchParams.set('query', query)
  url.searchParams.set('per_page', String(perPage))
  url.searchParams.set('orientation', 'squarish')
  url.searchParams.set('content_filter', 'high')

  const res = await fetch(url, {
    headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` },
  })
  if (!res.ok) throw new Error(`Unsplash search failed ${res.status}`)
  const data = await res.json()
  return data.results
}

// ---------- Helpers ----------

async function exists(path) {
  try { await access(path, constants.F_OK); return true }
  catch { return false }
}

async function downloadOne(url, localPath) {
  if (await exists(localPath)) return { status: 'skip' }
  await mkdir(dirname(localPath), { recursive: true })
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await writeFile(localPath, buf)
  return { status: 'ok', bytes: buf.byteLength }
}

// Hash a string to a stable integer for deterministic pool indexing
function hash(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

// ---------- Build photo pools ----------

console.log(`[plan] loading seed data...`)
const listings = JSON.parse(await readFile(join(DATA_DIR, 'listings.json'), 'utf8'))
const suburbs = JSON.parse(await readFile(join(DATA_DIR, 'suburbs.json'), 'utf8'))
const agents = JSON.parse(await readFile(join(DATA_DIR, 'agents.json'), 'utf8'))

const uniqueExteriorQueries = [...new Set(listings.map(l => exteriorQuery(l.propertyType)))]
const uniqueInteriorQueries = INTERIOR_QUERIES_BY_INDEX.filter(Boolean)
const searchQueries = [
  ...uniqueExteriorQueries,
  ...uniqueInteriorQueries,
  SUBURB_HERO_QUERY,
  AGENT_PORTRAIT_QUERY,
]
console.log(`[plan] ${searchQueries.length} Unsplash searches planned (well under 50/hr limit):`)
for (const q of searchQueries) console.log(`         - "${q}"`)

const pools = new Map() // query → array of photo objects
for (const query of searchQueries) {
  console.log(`[search] "${query}"...`)
  const isPortrait = query === AGENT_PORTRAIT_QUERY
  const results = isPortrait
    ? await unsplashSearchPortrait(query)
    : await unsplashSearch(query)
  pools.set(query, results)
  console.log(`         → ${results.length} photos`)
}

// ---------- Assign photos to each slot ----------

function pickFromPool(query, key) {
  const pool = pools.get(query)
  if (!pool || pool.length === 0) throw new Error(`No photos in pool for "${query}"`)
  return pool[hash(key) % pool.length]
}

const downloadTasks = []

function creditEntry(photo) {
  return {
    photoId: photo.id,
    photographer: photo.user.name,
    photographerUrl: photo.user.links?.html ?? `https://unsplash.com/@${photo.user.username}`,
    photoUrl: photo.links?.html ?? `https://unsplash.com/photos/${photo.id}`,
    attribution: `Photo by ${photo.user.name} on Unsplash`,
  }
}

// Listings — 3–5 images each
for (const listing of listings) {
  listing.images = listing.images.map((_, i) => {
    const query = i === 0 ? exteriorQuery(listing.propertyType) : INTERIOR_QUERIES_BY_INDEX[i] ?? INTERIOR_QUERIES_BY_INDEX[1]
    const photo = pickFromPool(query, `${listing.id}-${i}`)
    const publicPath = `/images/listings/${listing.id}/${i}.jpg`
    downloadTasks.push({
      url: photo.urls.regular,         // ~1080px wide, good for hero
      localPath: join(ROOT, 'public', publicPath.replace(/^\//, '')),
      publicPath,
      credit: creditEntry(photo),
    })
    return publicPath
  })
}

// Suburb hero images
for (const suburb of suburbs) {
  const photo = pickFromPool(SUBURB_HERO_QUERY, `suburb-${suburb.slug}`)
  const publicPath = `/images/suburbs/${suburb.slug}.jpg`
  downloadTasks.push({
    url: photo.urls.regular,
    localPath: join(ROOT, 'public', publicPath.replace(/^\//, '')),
    publicPath,
    credit: creditEntry(photo),
  })
  suburb.heroImage = publicPath
}

// Agent portraits
for (const agent of agents) {
  const photo = pickFromPool(AGENT_PORTRAIT_QUERY, `agent-${agent.id}`)
  const publicPath = `/images/agents/${agent.id}.jpg`
  downloadTasks.push({
    url: photo.urls.regular,
    localPath: join(ROOT, 'public', publicPath.replace(/^\//, '')),
    publicPath,
    credit: creditEntry(photo),
  })
  agent.photo = publicPath
}

console.log('')
console.log(`[download] ${downloadTasks.length} images from Unsplash CDN (no rate limit)...`)

// ---------- Download ----------

let ok = 0, skipped = 0, failed = 0
const startAll = Date.now()

for (const task of downloadTasks) {
  try {
    const res = await downloadOne(task.url, task.localPath)
    if (res.status === 'skip') {
      skipped++
      console.log(`  ↷ skip: ${task.localPath.replace(ROOT, '')}`)
    } else {
      ok++
      console.log(`  ✓ ${(res.bytes / 1024).toFixed(0)}KB → ${task.localPath.replace(ROOT, '')} — ${task.credit.attribution}`)
    }
  } catch (err) {
    failed++
    console.log(`  ✗ FAIL: ${task.localPath.replace(ROOT, '')} — ${err.message}`)
  }
}

const totalSec = ((Date.now() - startAll) / 1000).toFixed(1)
console.log('')
console.log(`[done] ${ok} downloaded, ${skipped} skipped, ${failed} failed — in ${totalSec}s`)

// ---------- Rewrite JSON files ----------

if (failed === 0) {
  await writeFile(join(DATA_DIR, 'listings.json'), JSON.stringify(listings, null, 2) + '\n')
  await writeFile(join(DATA_DIR, 'suburbs.json'), JSON.stringify(suburbs, null, 2) + '\n')
  await writeFile(join(DATA_DIR, 'agents.json'), JSON.stringify(agents, null, 2) + '\n')

  // Emit credits manifest for license compliance when we go public (M8 polish)
  const credits = Object.fromEntries(
    downloadTasks.map((t) => [t.publicPath, t.credit])
  )
  await mkdir(join(ROOT, 'public', 'images'), { recursive: true })
  await writeFile(
    join(ROOT, 'public', 'images', 'credits.json'),
    JSON.stringify(credits, null, 2) + '\n'
  )
  console.log('[done] seed JSON files updated to use local paths')
  console.log(`[done] credits manifest written to public/images/credits.json (${downloadTasks.length} entries)`)
} else {
  console.log('[skip] JSON not updated — re-run to retry failed downloads')
  process.exit(1)
}
