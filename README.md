# Contextive AI

Contextive AI is a browser-only stakeholder prototype. Our goal is a safer internet through **context-aware content moderation**, built as **responsible AI** and delivered as **dependable software**.

- **Internet safety:** hold unwanted sexual messages before delivery (Kindred), give readers control over harassment, hate and scams in their feed (Loop), flag misinformation in market news (Tradewire Desk), and protect support agents from abuse (HelpHub). All of this works in English, Hindi and Hinglish.
- **Responsible AI:** every decision is explained and can be overruled by a person. Error rates are measured per language on the Responsible AI page, privacy is protected by design (Privacy Lab), and the same checks clean AI training data (DataForge) and test chatbot answers before release (EvalBench).
- **Dependable software:** one proposed API (Developers page), per-platform policies (Dashboard) and exportable change logs.

 Compare the same message in two conversations, trace a deterministic decision, and explore six fictional platforms. The Privacy Lab demonstrates randomized response and noisy counts. All processing, feedback, and CSV handling happen locally in the browser. The rules, scores, policies, and market signals are illustrative.

![Contextive AI overview](docs/overview.png)

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm install
npm run dev
```

Open the URL printed by Vite. The default base path is `/contextive-ai/`. For a root-mounted site, run `VITE_BASE=/ npm run dev`.

```sh
npm test
npm run build
npm run preview
```

The production site is in `dist/`. A static HTTP server serves it under the configured base path. Hash routes such as `/contextive-ai/#/privacy` work on refresh.

## Deploy to GitHub Pages

1. Create a GitHub repository and push the contents of this directory, including `.github/workflows/deploy.yml`, to its `main` branch.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Deploy Contextive AI** workflow in **Actions**. Run it manually or push to `main`. It runs the engine tests, type-checks the project, builds Vite with the repository’s Pages base path, and deploys the static artifact.
4. Open the Pages URL reported by the workflow, normally `https://<username>.github.io/<repo-name>/`.

## Public examples

The Playground includes short, de-identified public excerpts from TweetEval / OLID, HASOC 2020 Hindi, and the HASOC 2020 Roman corpus. Each example links to its dataset. The Hindi and English comparison sentences are written for the demo. The labels and recommended actions are produced by the local engine. The overview and domain library link to sources for sports moderation, unwanted dating messages, and a bilingual support complaint.

## API integration demo

Open `#/api` to run local message-delivery, support-drafting, and model-release workflows. Inspect each proposed JSON endpoint and copy its cURL request or the complete Node.js handler. The mock service runs in the browser. The snippets describe the proposed hosted contract.

## Explore the project

- `src/engine/` contains the shared rules, context adjustments, rewrite and evaluation logic, privacy sampling functions, and dataset scanner.
- `src/engine/profiles/` defines each domain’s categories, thresholds, dimensions, actions, and correction style.
- `src/data/` holds the bundled datasets. Run `npm run generate` to reproduce them from the seeded generator. Dashboard values are indexed by domain, week, category, language, and city.
- `src/pages/ResponsibleAI.tsx` holds the six responsible-AI commitments, a live per-language fairness check over `src/data/fairness_benchmark.json`, and a model card for the simulated engine.
- `src/pages/` contains the story, interactive matrix, Playground, six domain demos, Privacy Lab, dashboard, and roadmap.
- `DEMO_SCRIPT.md` is a five-minute presentation guide.

## Browser checks

Start the production preview on port 4173 first. The checks use Playwright with Chromium. Set `CHROME_PATH` to a local Chromium executable if it is installed somewhere other than `/usr/bin/chromium`.

```sh
node scripts/check-flows.mjs
npm run check:browser
```

The responsive check captures all 14 routes at seven portrait or desktop widths plus phone landscape. It records console errors, rendering exceptions, and page-level horizontal overflow. Set `CHECK_URL` to change the target and `CAPTURE_DIR` to change the screenshot directory.

## Simulation assumptions

The privacy examples bound one person’s contribution to a single count per release. The dashboard applies seeded noise once to the count table and aggregates those released cells. The Privacy Lab uses repeatable random draws for teaching. A real deployment requires secure randomness, contribution limits, consent, privacy accounting, and validation against human reviewers. Evaluation scores and financial analogs come from fictional examples. A page refresh clears all session feedback and uploaded data.
