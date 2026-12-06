import { Title } from '../ui'
export default function About() {
  return (
    <>
      <Title
        tag="About / Roadmap"
        title="From prototype to platform."
        sub="Contextive is a proposed business-to-business service for context-aware content moderation. Its goal is a safer internet, built as responsible AI and delivered as dependable software. These simulations explore product choices before testing a trained model."
      />
      <div className="grid3" style={{ marginBottom: 18 }}>
        {[
          ['Internet safety', 'Hold harmful messages before they reach someone, give readers control over their feeds, flag misinformation, and protect support agents, in English, Hindi and Hinglish.'],
          ['Responsible AI', 'Explain every decision, keep people in charge, publish error rates per language, protect privacy by design, and test AI answers before release.'],
          ['Dependable software', 'One API called before delivery, publication or release. Per-platform policies, predictable latency, audit logs and data that never leaves the platform unredacted.'],
        ].map(([t, p]) => (
          <div className="card mission" key={t}>
            <h3>{t}</h3>
            <p>{p}</p>
          </div>
        ))}
      </div>
      <div className="grid3">
        {[
          [
            'Business model',
            'Platforms pay per 1,000 messages. Finance desks use a premium tier, support teams pay per seat, and research and evaluation teams pay for batch usage.',
          ],
          [
            'Open questions',
            'How much Hindi and Hinglish coverage do teams need? When will platforms buy instead of build? What on-device latency can they accept?',
          ],
          [
            'Next steps',
            'Validate support, research, and evaluation workflows. Test consent language with users, compare decisions against native-speaker reviewers, close the per-language gaps shown on the Responsible AI page, and publish an appeals process.',
          ],
        ].map(([t, p]) => (
          <div className="card" key={t}>
            <h3>{t}</h3>
            <p>{p}</p>
          </div>
        ))}
      </div>
    </>
  )
}
