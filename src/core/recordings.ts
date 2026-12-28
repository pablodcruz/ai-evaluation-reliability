import recording from '../../datasets/dispatch/recordings.json'
import { dispatch, batchSchema, type Candidate } from './triage'
export const capture = recording
export function recorded(id: Candidate) {
  const b = dispatch(id)
  return batchSchema.parse({
    ...b,
    prompt: capture.prefix + b.prompt + '\n{ticket}' + capture.suffix,
    outputs: capture.outputs[id],
    origin: 'Local model recording',
    model: capture.model,
  })
}
