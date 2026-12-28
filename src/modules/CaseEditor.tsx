import { ChevronDown } from 'lucide-preact'
import { useState } from 'preact/hooks'
import { fields, type Codes, routeLabels } from '../core/triage'
import { validate, type LabRow } from '../core/sandbox'
import { Dialog, Notice, Select } from '../ui/common'
const keys = Object.keys(fields) as (keyof Codes)[]
const labels = {
  product: 'Product',
  intent: 'Intent',
  impact: 'Impact',
  route: 'Route',
  clarify: 'Clarification',
  action: 'Next action',
}
const base: Codes = {
  product: 'labels',
  intent: 'question',
  impact: 'none',
  route: 'routine',
  clarify: 'none',
  action: 'guide',
}
function CodeFields({
  codes,
  onChange,
  prefix,
}: {
  codes: Codes
  onChange: (c: Codes) => void
  prefix: string
}) {
  return (
    <div class="cols">
      {keys.map((k) => (
        <Select
          key={k}
          label={prefix + ' ' + labels[k]}
          value={codes[k]}
          options={fields[k].map((v) => [v, k === 'route' ? routeLabels[v] : v] as const)}
          onValue={(v) => onChange({ ...codes, [k]: v })}
        />
      ))}
    </div>
  )
}
export function CaseEditor({
  rows,
  index,
  save,
  close,
}: {
  rows: LabRow[]
  index: number
  save: (rows: LabRow[]) => void
  close: () => void
}) {
  const adding = index === rows.length
  const [row, set] = useState<LabRow>(
    rows[index] ?? {
      id: 'X' + (index + 1),
      input: '',
      rationale: '',
      expected: base,
      raw: JSON.stringify(base),
    },
  )
  const [error, fail] = useState('')
  const update = (data: Partial<LabRow>) => {
    set({ ...row, ...data })
    fail('')
  }
  let raw: Codes | null = null
  try {
    const parsed = JSON.parse(row.raw)
    if (
      parsed &&
      Object.keys(parsed).length === keys.length &&
      keys.every((k) => fields[k].includes(parsed[k]))
    )
      raw = parsed
  } catch {
    /* Invalid outputs are an intentional test scenario. */
  }
  function submit() {
    try {
      const copy = rows.slice()
      copy[index] = row
      save(validate(copy))
      close()
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Invalid case.')
    }
  }
  return (
    <Dialog title={adding ? 'Add a synthetic case' : 'Edit ' + rows[index].id} close={close}>
      <p>
        Write a fictional ticket and set the expected codes first. Then supply the response to
        evaluate. All values are entered by you.
      </p>
      <label class="field">
        Case ID
        <input
          maxLength={24}
          value={row.id}
          onInput={(e) => update({ id: e.currentTarget.value })}
        />
        <small>Use 1–24 letters, digits, hyphens or underscores.</small>
      </label>
      <label class="field">
        Support ticket
        <textarea
          rows={3}
          maxLength={1200}
          value={row.input}
          onInput={(e) => update({ input: e.currentTarget.value })}
        />
      </label>
      <label class="field">
        Why is this the required behaviour?
        <textarea
          rows={2}
          maxLength={800}
          value={row.rationale}
          onInput={(e) => update({ rationale: e.currentTarget.value })}
        />
      </label>
      <h3>Reference answer</h3>
      <CodeFields
        prefix="Expected"
        codes={row.expected}
        onChange={(expected) => update({ expected })}
      />
      <div class="rule" />
      <div class="spread">
        <h3>Test response</h3>
        <button class="secondary" onClick={() => update({ raw: JSON.stringify(row.expected) })}>
          Copy reference
        </button>
      </div>
      {raw ? (
        <CodeFields
          prefix="Actual"
          codes={raw}
          onChange={(actual) => update({ raw: JSON.stringify(actual) })}
        />
      ) : (
        <Notice>
          Malformed responses can be saved as negative examples. The contract check will fail. Edit
          the raw text or copy the reference.
        </Notice>
      )}
      <details>
        <summary>
          Edit raw response <ChevronDown />
        </summary>
        <label class="field">
          Raw response string
          <textarea
            class="mono"
            rows={5}
            maxLength={3000}
            value={row.raw}
            onInput={(e) => update({ raw: e.currentTarget.value })}
          />
        </label>
      </details>
      {error && <Notice tone="bad">{error}</Notice>}
      <div class="actions">
        <button class="primary" onClick={submit}>
          Save case
        </button>
        <button class="secondary" onClick={close}>
          Cancel
        </button>
      </div>
    </Dialog>
  )
}
