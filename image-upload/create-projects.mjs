import { createClient } from '@sanity/client'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
dotenv.config()

const client = createClient({
  projectId: 'w5arpvh7',
  dataset: 'production',
  token: process.env.SANITY_TOKEN,
  apiVersion: '2024-01-01',
  useCdn: false
})

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

async function uploadWithRetry(filePath, filename, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const asset = await client.assets.upload('image', fs.createReadStream(filePath), { filename })
      return asset
    } catch (err) {
      console.log(`  ⚠ Fejl på ${filename}, forsøger igen (${i + 1}/${retries})...`)
      await sleep(2000)
    }
  }
  throw new Error(`Kunne ikke uploade ${filename} efter ${retries} forsøg`)
}

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const folderNr = (name) => {
  const m = name.match(/^Nr(\d+)/i)
  return m ? parseInt(m[1], 10) : null
}

// Nr3–Nr8 already exist in Sanity under different slugs (kronprinsessegade,
// brede, …) so they cannot be matched by auto-slug. Skip them by number.
const ALREADY_IN_SANITY_NRS = new Set([3, 4, 5, 6, 7, 8])

const imageDir = './billeder'
const folders = fs.readdirSync(imageDir, { withFileTypes: true })
  .filter(e => e.isDirectory())
  .map(e => e.name)
  .filter(name => {
    const nr = folderNr(name)
    if (nr === null) {
      console.log(`⚠  Mappe uden Nr-prefix, springes over: ${name}`)
      return false
    }
    if (ALREADY_IN_SANITY_NRS.has(nr)) {
      console.log(`⏭  Springer over (findes allerede i Sanity): ${name}`)
      return false
    }
    return true
  })
  .sort((a, b) => folderNr(a) - folderNr(b))

console.log(`\nFandt ${folders.length} mapper på disk: ${folders.join(', ')}`)

console.log('\nHenter eksisterende projekter fra Sanity...')
const existingSlugs = new Set(
  await client.fetch(`*[_type == "project" && defined(slug.current)].slug.current`)
)
console.log(`  Fandt ${existingSlugs.size} eksisterende projekter\n`)

let created = 0
let skipped = 0
let failed = 0

for (const folder of folders) {
  const slug = slugify(folder)

  if (existingSlugs.has(slug)) {
    console.log(`⏭  Springer over (findes allerede i Sanity): ${folder}`)
    skipped++
    continue
  }

  try {
    const folderPath = path.join(imageDir, folder)
    const files = fs.readdirSync(folderPath)
      .filter(f => !f.startsWith('.'))
      .sort()

    if (files.length === 0) {
      console.log(`⚠  Tom mappe, springes over: ${folder}`)
      skipped++
      continue
    }

    console.log(`\nOpretter projekt: ${folder} (${files.length} billeder)`)

    const uploadedAssets = []
    for (const file of files) {
      const filePath = path.join(folderPath, file)
      const asset = await uploadWithRetry(filePath, file)
      uploadedAssets.push(asset)
      console.log(`  ✓ ${file}`)
      await sleep(200)
    }

    const [coverAsset, ...galleryAssets] = uploadedAssets

    await client.create({
      _type: 'project',
      title: { da: folder, en: folder },
      slug: { current: slug },
      cover: {
        _type: 'image',
        asset: { _type: 'reference', _ref: coverAsset._id }
      },
      gallery: galleryAssets.map((asset, i) => ({
        _type: 'image',
        _key: `img-${i}`,
        asset: { _type: 'reference', _ref: asset._id }
      }))
    })

    existingSlugs.add(slug)
    created++
    console.log(`  ✅ Projekt oprettet: ${folder}`)
  } catch (err) {
    failed++
    console.log(`  ❌ Fejl ved ${folder}: ${err.message}`)
    console.log(`     Fortsætter med næste projekt...`)
  }
}

console.log(`\nFærdig! Oprettet: ${created}, sprunget over: ${skipped}, fejlet: ${failed}`)
