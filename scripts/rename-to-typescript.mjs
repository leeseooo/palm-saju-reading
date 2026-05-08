import { readdir, rename } from 'node:fs/promises'
import path from 'node:path'

const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd()
const ignoredDirs = new Set([
  '.git',
  'dist',
  'build',
  'coverage',
  'node_modules',
  '.next',
  '.vite',
])

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })

  for (const entry of entries) {
    const from = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) {
        await walk(from)
      }
      continue
    }

    if (!entry.isFile()) {
      continue
    }

    const ext = path.extname(entry.name)
    if (ext !== '.js' && ext !== '.jsx') {
      continue
    }

    const nextExt = ext === '.jsx' ? '.tsx' : '.ts'
    const to = path.join(dir, `${path.basename(entry.name, ext)}${nextExt}`)
    await rename(from, to)
    console.log(`${path.relative(root, from)} -> ${path.relative(root, to)}`)
  }
}

await walk(root)
