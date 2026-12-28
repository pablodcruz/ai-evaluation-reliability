import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'
import './notices.mjs'

// Fail if Vite emits a different asset structure. Do not ship a partly offline file.
const read = (path) => readFileSync('dist/' + path)
const inline = (path, mime) => 'data:' + mime + ';base64,' + read(path).toString('base64')
const input = read('index.html').toString()
const script = input.match(/<script type="module"[^>]* src="\.\/(assets\/[\w.-]+\.js)"><\/script>/)
const sheet = input.match(/<link rel="stylesheet"[^>]* href="\.\/(assets\/[\w.-]+\.css)">/)
assert(script && sheet, 'Expected one script and one stylesheet')
const icon = inline('mark.svg', 'image/svg+xml')
const js = read(script[1]).toString().replaceAll('./mark.svg', icon)
const css = read(sheet[1])
  .toString()
  .replace(
    /url\(["']?\.\/([\w.-]+\.woff2)["']?\)/g,
    (_, font) => 'url(' + inline('assets/' + font, 'font/woff2') + ')',
  )
assert(js.includes(icon) && css.includes('data:font/woff2'))
assert(!/<\/script/i.test(js) && !/<\/style/i.test(css))
const hash = createHash('sha256').update(js).digest('base64')
const policy = `default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'`
const output = input
  .replace(
    '<meta charset="UTF-8" />',
    (x) => x + '\n<meta http-equiv="Content-Security-Policy" content="' + policy + '" />',
  )
  .replace(script[0], () => '<script type="module">' + js + '</script>')
  .replace(sheet[0], () => '<style>' + css + '</style>')
  .replaceAll('./mark.svg', icon)
assert(!/(href|src)="\.\//.test(output) && !output.includes('url(./'))
writeFileSync('dist/AI-Evaluation-Lab.html', output)
copyFileSync('content/catalogue.json', 'dist/catalogue.json')
copyFileSync('THIRD-PARTY-NOTICES.txt', 'dist/THIRD-PARTY-NOTICES.txt')
console.log('Created a self-contained lab, workshop catalogue and evidence manifest.')
