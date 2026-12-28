// Optional offline reference capture. Run in an isolated directory as described in docs/data.md.
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { getLlama, LlamaChatSession } from 'node-llama-cpp'
import { resolve } from 'node:path'
const dir = process.argv[2]
const load = async (name) => JSON.parse(await readFile(resolve(dir, name + '.json'), 'utf8'))
const fields = await load('fields'),
  prompts = await load('prompts'),
  cases = await load('development.cases')
const expected = 'ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a'
const modelPath = resolve('qwen.gguf')
if (
  createHash('sha256')
    .update(await readFile(modelPath))
    .digest('hex') !== expected
)
  throw Error('Unexpected model')
const engine = await getLlama({ gpu: false, build: 'never' })
const model = await engine.loadModel({ modelPath })
const grammar = await engine.createGrammarForJsonSchema({
  type: 'object',
  properties: Object.fromEntries(
    Object.entries(fields).map(([field, values]) => [field, { enum: values }]),
  ),
})
const prefix =
  'Return only JSON. Each field must use one allowed value. ' + JSON.stringify(fields) + '\n'
const outputs = {}
const settings = { temperature: 0, seed: 42, maxTokens: 150 }
for (const [id, instruction] of Object.entries(prompts)) {
  outputs[id] = []
  for (const ticket of cases) {
    const context = await model.createContext({ contextSize: 1536, threads: 3 })
    const session = new LlamaChatSession({
      contextSequence: context.getSequence(),
      systemPrompt: prefix + instruction,
    })
    const raw = await session.prompt(ticket.input + ' /no_think', { ...settings, grammar })
    outputs[id].push({ id: ticket.id, raw })
    console.log(id, ticket.id, JSON.stringify(raw))
    session.dispose()
    await context.dispose()
  }
}
await writeFile(
  'recordings.json',
  JSON.stringify(
    {
      model: 'Qwen3-0.6B Q4_K_M',
      sha256: expected,
      runtime: 'node-llama-cpp 3.22.5 / CPU',
      date: new Date().toISOString(),
      prefix,
      suffix: ' /no_think',
      settings,
      outputs,
    },
    null,
    2,
  ) + '\n',
  { flag: 'wx' },
)
await model.dispose()
await engine.dispose()
