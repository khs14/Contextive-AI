import { Title } from '../ui'
export default function About() {
  return (
    <>
      <Title
        tag="About / Roadmap"
        title="From prototype to platform."
        sub="Contextive is a proposed business-to-business service. These simulations explore product choices before testing a trained model."
      />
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
            'Validate support, research, and evaluation workflows. Test consent language with users, compare decisions against human reviewers, and measure false positives by language.',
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
