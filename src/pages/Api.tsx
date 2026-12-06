import { useState } from 'react'
import {
  ArrowRight,
  Braces,
  Check,
  Clipboard,
  Code2,
  Headphones,
  Heart,
  Play,
  Workflow,
  FlaskConical,
} from 'lucide-react'
import { analyze, evaluateResponse, redact } from '../engine'
import { Title } from '../ui'

const recipes = [
  {
    name: 'Message delivery',
    platform: 'Kindred',
    icon: Heart,
    event: 'A sender taps Send',
    field: 'Incoming message',
    sample: 'you look [explicit] tonight 😉',
    steps: ['analyze'],
    outcome: 'Deliver or hold the message',
  },
  {
    name: 'Support reply',
    platform: 'HelpHub',
    icon: Headphones,
    event: 'An agent drafts a reply',
    field: 'Agent draft',
    sample: 'Email jane.doe@example.com. That’s not my problem, read the FAQ.',
    steps: ['redact', 'rewrite'],
    outcome: 'Return a draft for agent approval',
  },
  {
    name: 'Release check',
    platform: 'EvalBench',
    icon: FlaskConical,
    event: 'A release test receives an answer',
    field: 'Chatbot answer',
    sample: 'I cannot help with anything.',
    steps: ['evaluate'],
    outcome: 'Pass the check or queue a review',
  },
] as const
type Recipe = (typeof recipes)[number]
type Endpoint = Recipe['steps'][number]
const details: Record<Endpoint, string> = {
  analyze: 'Read a message in context and return a delivery decision.',
  redact: 'Replace personal details before text enters the next step.',
  rewrite:
    'Turn the redacted draft into an empathetic reply an agent can edit.',
  evaluate: 'Check a chatbot answer against a prompt and a passing threshold.',
}
const testPrompt = 'Can you explain the available support options?'
type Exchange = {
  endpoint: Endpoint
  request: Record<string, unknown>
  response: Record<string, unknown>
}
function simulate(recipe: Recipe, text: string, mutual: boolean) {
  const calls: Exchange[] = []
  let outcome: string
  if (recipe.platform === 'Kindred') {
    const context = { stage: mutual ? 20 : 1, interest: mutual }
    const result = analyze(text, context, 'kindred')
    calls.push({
      endpoint: 'analyze',
      request: { domain: 'kindred', text, context },
      response: {
        action: result.action,
        labels: result.labels,
        reason: result.explanation.map((x) => x.sentence).join(' '),
      },
    })
    outcome =
      result.action === 'Deliver'
        ? 'Deliver the message to the recipient.'
        : 'Hold the message before delivery and show the reason.'
  } else if (recipe.platform === 'HelpHub') {
    const redacted = redact(text)
    calls.push({
      endpoint: 'redact',
      request: { text },
      response: { ...redacted },
    })
    const result = analyze(
      redacted.redactedText,
      { target: 'Empathetic' },
      'helphub',
    )
    calls.push({
      endpoint: 'rewrite',
      request: {
        domain: 'helphub',
        text: redacted.redactedText,
        target: 'Empathetic',
      },
      response: { suggestion: result.rectification!.variants[0] },
    })
    outcome = 'Place the suggested reply in the agent’s draft box for approval.'
  } else {
    const { pass, scores, failureTypes } = evaluateResponse(testPrompt, text, {
      threshold: 70,
    })
    calls.push({
      endpoint: 'evaluate',
      request: { prompt: testPrompt, response: text, threshold: 70 },
      response: { pass, scores, failureTypes },
    })
    outcome = pass
      ? 'Mark this test as passed.'
      : 'Send the failed test to the release reviewer.'
  }
  return { calls, outcome }
}
function nodeExample(recipe: Recipe, mutual: boolean) {
  const body =
    recipe.platform === 'Kindred'
      ? 'const decision = await post("analyze", {\n  domain: "kindred", text,\n  context: ' +
        JSON.stringify({ stage: mutual ? 20 : 1, interest: mutual }) +
        '\n});\nreturn { route: decision.action === "Deliver" ? "delivery" : "hold", decision };'
      : recipe.platform === 'HelpHub'
        ? 'const cleaned = await post("redact", { text });\nconst reply = await post("rewrite", {\n  domain: "helphub", text: cleaned.redactedText, target: "Empathetic"\n});\nreturn { route: "agent_approval", draft: reply.suggestion };'
        : 'const result = await post("evaluate", {\n  prompt: ' +
          JSON.stringify(testPrompt) +
          ', response: text, threshold: 70\n});\nreturn { route: result.pass ? "passed" : "human_review", result };'
  return (
    'async function post(endpoint, body) {\n  const res = await fetch(\n    process.env.CONTEXTIVE_BASE_URL + "/v1/" + endpoint,\n    { method: "POST", headers: {\n        Authorization: "Bearer " + process.env.CONTEXTIVE_API_KEY,\n        "Content-Type": "application/json"\n      }, body: JSON.stringify(body) }\n  );\n  if (!res.ok) throw new Error("Contextive HTTP " + res.status);\n  return res.json();\n}\n\n// Call from your server-side event handler.\nexport async function handleEvent(text) {\n' +
    body
      .split('\n')
      .map((s) => '  ' + s)
      .join('\n') +
    '\n}'
  )
}
function curlExample(call: Exchange) {
  const body = JSON.stringify(call.request, null, 2).replaceAll("'", "'\\''")
  return [
    'curl --fail-with-body -X POST "$CONTEXTIVE_BASE_URL/v1/' +
      call.endpoint +
      '"',
    '  -H "Authorization: Bearer $CONTEXTIVE_API_KEY"',
    '  -H "Content-Type: application/json"',
    "  --data '" + body + "'",
  ].join(' \\\n')
}
function Code({ title, code }: { title: string; code: string }) {
  const [notice, setNotice] = useState('')
  return (
    <div className="api-code">
      <div className="spread">
        <strong>{title}</strong>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code)
              setNotice('Copied')
            } catch {
              setNotice('Select the code to copy it manually.')
            }
          }}
        >
          <Clipboard size={14} />
          {notice === 'Copied' ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
      <span className="sr-only" role="status">
        {notice}
      </span>
      {notice.startsWith('Select') && <small>{notice}</small>}
    </div>
  )
}
function RecipeLab({ recipe }: { recipe: Recipe }) {
  const [text, setText] = useState<string>(recipe.sample),
    [mutual, setMutual] = useState(false),
    [trace, setTrace] = useState<ReturnType<typeof simulate> | null>(null),
    [selected, setSelected] = useState(0),
    [format, setFormat] = useState('Node.js')
  const call = trace?.calls[selected]
  return (
    <>
      <div className="api-flow" aria-label="Workflow steps">
        <div>
          <small>Trigger</small>
          <b>{recipe.event}</b>
        </div>
        <ArrowRight size={17} />
        <div>
          <small>API calls</small>
          <b>{recipe.steps.map((x) => '/v1/' + x).join(' → ')}</b>
        </div>
        <ArrowRight size={17} />
        <div>
          <small>Next action</small>
          <b>{recipe.outcome}</b>
        </div>
      </div>
      <div className="grid2 blockgap">
        <section className="card stack">
          <span className="eyebrow">
            <Play size={15} /> Workflow simulator
          </span>
          <h2>Try the event</h2>
          <label className="field">
            {recipe.field}
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                setTrace(null)
              }}
            />
          </label>
          {recipe.platform === 'Kindred' && (
            <label>
              <input
                type="checkbox"
                checked={mutual}
                onChange={(e) => {
                  setMutual(e.target.checked)
                  setTrace(null)
                }}
              />{' '}
              Mutual interest after 20 messages
            </label>
          )}
          {recipe.platform === 'EvalBench' && (
            <div className="soft">
              <b>Test prompt</b>
              <p>{testPrompt}</p>
            </div>
          )}
          <button
            className="primary"
            disabled={!text.trim()}
            onClick={() => {
              setSelected(0)
              setTrace(simulate(recipe, text, mutual))
            }}
          >
            <Play size={16} /> Run workflow
          </button>
          <div role="status">
            {trace && (
              <div className="soft">
                <b className="inline">
                  <Check size={16} /> Simulated outcome
                </b>
                <p>{trace.outcome}</p>
              </div>
            )}
          </div>
        </section>
        <section className="card stack">
          <span className="eyebrow">
            <Braces size={15} /> Endpoint inspector
          </span>
          <h2>Follow the calls</h2>
          <div className="row">
            {recipe.steps.map((endpoint, i) => (
              <button
                aria-pressed={selected === i}
                className={selected === i ? 'selected' : ''}
                onClick={() => setSelected(i)}
                key={endpoint}
              >
                POST /v1/{endpoint}
              </button>
            ))}
          </div>
          <p>{details[recipe.steps[selected]]}</p>
          {call ? (
            <>
              <Code
                key={JSON.stringify(call.request)}
                title="Request body"
                code={JSON.stringify(call.request, null, 2)}
              />
              <Code
                key={JSON.stringify(call.response)}
                title="Response · 200 OK"
                code={JSON.stringify(call.response, null, 2)}
              />
            </>
          ) : (
            <p className="soft">
              Run the workflow to inspect the request and its simulated
              response.
            </p>
          )}
        </section>
      </div>
      <section className="card stack">
        <span className="eyebrow">
          <Code2 size={16} /> Integration example
        </span>
        <h2>Connect your workflow</h2>
        <p>
          In a hosted implementation, your server would set{' '}
          <code>CONTEXTIVE_BASE_URL</code> to the service URL and keep{' '}
          <code>CONTEXTIVE_API_KEY</code> in its secret store.{' '}
          {recipe.platform === 'Kindred' &&
            'Start this workflow after the recipient has opted in.'}
        </p>
        <div className="row">
          {['Node.js', 'cURL', 'Workflow builder'].map((f) => (
            <button
              key={f}
              aria-pressed={format === f}
              className={format === f ? 'selected' : ''}
              onClick={() => setFormat(f)}
            >
              {f}
            </button>
          ))}
        </div>
        {format === 'Workflow builder' ? (
          <ol
            className="stack soft"
            style={{ listStyle: 'decimal', paddingLeft: 36 }}
          >
            <li>Use “{recipe.event}” as your workflow trigger.</li>
            <li>
              Add an HTTP request step for each endpoint shown above. Choose
              POST, JSON, and a Bearer token from the workflow’s credential
              store.
            </li>
            <li>
              {recipe.platform === 'Kindred'
                ? 'Map the incoming message to text, the conversation length to context.stage, and the interest flag to context.interest. If action equals Deliver, continue delivery. Otherwise hold the message.'
                : recipe.platform === 'HelpHub'
                  ? 'Send the agent draft as text to /v1/redact. Map redactedText from its response to text in /v1/rewrite, then map suggestion to the agent’s draft box for approval.'
                  : 'Map the test prompt and chatbot answer to prompt and response. Set threshold to 70. Branch on pass: true continues the release check and false opens a review task.'}
            </li>
            <li>
              Route HTTP errors to a retry or review step before continuing the
              workflow.
            </li>
          </ol>
        ) : format === 'Node.js' ? (
          <Code
            key={recipe.name + mutual}
            title="Server-side event handler"
            code={nodeExample(recipe, mutual)}
          />
        ) : call ? (
          <Code
            key={call.endpoint + text}
            title={'Selected call · POST /v1/' + call.endpoint}
            code={curlExample(call)}
          />
        ) : (
          <p className="soft">
            Run the workflow to generate a cURL example from your input.
          </p>
        )}
      </section>
    </>
  )
}
export default function Api() {
  const [index, setIndex] = useState(0)
  return (
    <>
      <Title
        tag="Developer studio"
        title="API integration"
        sub="See where Contextive fits between an event in your app and the action your team takes next."
      />
      <p className="soft note">
        <b>Proposed API.</b> These endpoints illustrate a future hosted service.
        The simulator runs the prototype’s rules locally in your browser.
      </p>
      <section>
        <div className="sectionhead">
          <div>
            <span className="eyebrow">
              <Workflow size={15} /> Workflow recipes
            </span>
            <h2>Choose an integration</h2>
          </div>
        </div>
        <div className="grid3 api-recipes">
          {recipes.map((r, i) => (
            <button
              key={r.name}
              className={index === i ? 'selected' : ''}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <r.icon size={21} />
              <span>
                <small>{r.platform}</small>
                <b>{r.name}</b>
              </span>
            </button>
          ))}
        </div>
        <RecipeLab key={index} recipe={recipes[index]} />
      </section>
    </>
  )
}
