import { Link } from 'react-router-dom'
export function RealWorldCases() {
  return (
    <section className="blockgap">
      <div className="sectionhead">
        <div>
          <span className="eyebrow">Field examples</span>
          <h2>Where this helps in the real world</h2>
        </div>
      </div>
      <div className="grid3">
        <article className="card">
          <h3>Moderating replies after a big match</h3>
          <p>
            During the 2023 Women’s World Cup, reviewers confirmed 7,085
            abusive, discriminatory, or threatening posts and comments and
            reported them to platforms.
          </p>
          <p>
            In the demo, a moderator can flag an insult aimed at a player while
            leaving criticism of a missed pass visible. Try the English, Hindi,
            and Hinglish examples to see which words drive the decision.
          </p>
          <Link className="textlink" to="/playground">
            Try multilingual moderation →
          </Link>
          <p>
            <a
              href="https://media.fifpro.org/media/nzqnlabp/fifa-fifpro-social-media-protection-service-report-2023-women-s-world-cup.pdf"
              className="textlink"
            >
              Read the tournament report ↗
            </a>
          </p>
        </article>
        <article className="card">
          <h3>Intercepting an unwanted first message</h3>
          <p>
            In a U.S. survey reported in 2023, 38% of people who had used online
            dating said they had received a sexually explicit message or image
            they hadn’t asked for.
          </p>
          <p>
            In Kindred, someone who opts in can see why a first message was held
            and choose whether to reveal it. Compare that conversation with one
            where both people have already expressed interest.
          </p>
          <Link className="textlink" to="/domains/kindred">
            Try the recipient’s view →
          </Link>
          <p>
            <a
              href="https://www.pewresearch.org/internet/2023/02/02/the-experiences-of-u-s-online-daters/"
              className="textlink"
            >
              Read the survey findings ↗
            </a>
          </p>
        </article>
        <article className="card">
          <h3>Keeping a broadband complaint in the support queue</h3>
          <p>
            A public Hinglish post asks “internet speed slow kyun chalti hai”
            (“Why is the internet speed slow?”). Switching between English and
            Hindi is ordinary for this customer.
          </p>
          <p>
            A support desk can keep the request visible and route it to the
            network team. If the reply attacks an agent personally, the
            well-being shield can hide the insult while preserving the service
            request.
          </p>
          <Link className="textlink" to="/domains/helphub">
            Try the support desk →
          </Link>
          <p>
            <a
              className="textlink"
              href="https://huggingface.co/datasets/pranjali94/HASOC2020_Roman/blob/b38f0a25ffecc6849af7bf0d51aeef04f9b477a7/HASOC2020_Roman_train#L1634"
            >
              See the dataset excerpt ↗
            </a>
          </p>
        </article>
      </div>
    </section>
  )
}
