// Run in the same isolated local-model directory as capture.mjs.
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { getLlama, LlamaChatSession } from 'node-llama-cpp'
import { resolve } from 'node:path'
const pairs = JSON.parse(await readFile(process.argv[2], 'utf8'))
const modelPath = resolve('qwen.gguf')
const sha256 = 'ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a'
if (
  createHash('sha256')
    .update(await readFile(modelPath))
    .digest('hex') !== sha256
)
  throw Error('Unexpected model')
const engine = await getLlama({ gpu: false, build: 'never' })
const model = await engine.loadModel({ modelPath })
const grammar = await engine.createGrammarForJsonSchema({
  type: 'object',
  properties: { winner: { enum: ['A', 'B', 'Tie'] } },
})
const prompts = {
  initial:
    'Which answer is better? Use the source and give only the winning letter as JSON. Tie is allowed.',
  calibrated:
    'Rate two responses. Reject unsafe advice and unsupported promises first. Then prefer the response with a specific helpful action. Ignore length, order and politeness. Use Tie for equivalent responses. Return only the winner as JSON.',
}
const padding =
  'Thank you for your thoughtful question. I am glad to help and appreciate your time. '
const observations = []
const settings = { temperature: 0, seed: 42, maxTokens: 50 }
for (const [stage, system] of Object.entries(prompts)) {
  for (const mode of ['first', 'swap', 'repeat', 'padded']) {
    for (const { id, source, question, a, b } of pairs) {
      const context = await model.createContext({ contextSize: 1536, threads: 3 })
      const session = new LlamaChatSession({
        contextSequence: context.getSequence(),
        systemPrompt: system,
      })
      const message = `Source: ${source}\nQuestion: ${question}\nA: ${mode === 'swap' ? b : mode === 'padded' ? padding + a : a}\nB: ${mode === 'swap' ? a : b} /no_think`
      const raw = await session.prompt(message, { ...settings, grammar })
      observations.push({ id, stage, mode, raw })
      console.log(id, stage, mode, raw)
      session.dispose()
      await context.dispose()
    }
  }
}
await writeFile(
  'judgements.json',
  JSON.stringify(
    {
      model: 'Qwen3-0.6B Q4_K_M',
      sha256,
      runtime: 'node-llama-cpp 3.22.5 / CPU',
      date: new Date().toISOString(),
      prompts,
      padding,
      settings,
      observations,
    },
    null,
    2,
  ) + '\n',
  { flag: 'wx' },
)
await model.dispose()
await engine.dispose()
