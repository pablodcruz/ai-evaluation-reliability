import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync(path, 'utf8')
const deps = JSON.parse(read('package.json')).dependencies
const notice =
  'AI Evaluation & Reliability Lab · Training Partner\nThird-party software included in the browser build\n\n' +
  Object.keys(deps)
    .sort()
    .map((name) => {
      const dir = 'node_modules/' + name + '/'
      const meta = JSON.parse(read(dir + 'package.json'))
      if (meta.version !== deps[name]) throw Error('Unexpected installed version of ' + name)
      return (
        name + ' ' + meta.version + '\n' + '='.repeat(60) + '\n' + read(dir + 'LICENSE').trimEnd()
      )
    })
    .join('\n\n') +
  '\n'
const path = 'THIRD-PARTY-NOTICES.txt'
if (process.argv.includes('--write')) writeFileSync(path, notice)
else if (read(path) !== notice)
  throw Error('Review changed third-party licences before updating the notices.')
else console.log('Verified ' + Object.keys(deps).length + ' runtime notices.')
