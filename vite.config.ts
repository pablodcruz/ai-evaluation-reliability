import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// A content fingerprint survives moving a build between a checkout and a workshop laptop.
// Hash the educational inputs and evaluators so timestamps and repository state stay irrelevant.
const sha = (value: Buffer | string) => createHash('sha256').update(value).digest('hex')
const sources = ['content', 'datasets', 'src/core']
  .flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(json|ts)$/.test(file))
      .map((file) => (dir + '/' + file).replaceAll('\\', '/')),
  )
  .sort()
const files = Object.fromEntries(sources.map((path) => [path, sha(readFileSync(path))]))
const fingerprint = sha(JSON.stringify(files))
export default defineConfig({
  base: './',
  define: { 'import.meta.env.LAB_FINGERPRINT': JSON.stringify(fingerprint) },
  build: { target: 'es2022', modulePreload: false },
  plugins: [
    {
      name: 'evidence-record',
      apply: 'build',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'evidence-manifest.json',
          source:
            JSON.stringify(
              { format: 'training-partner/evidence-1', algorithm: 'SHA-256', fingerprint, files },
              null,
              2,
            ) + '\n',
        })
      },
    },
  ],
})
