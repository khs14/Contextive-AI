import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const root = process.env.CHECK_URL || 'http://localhost:4173/contextive-ai/',
  out = process.env.CAPTURE_DIR || 'checks'
const routes = [
  '/',
  '/playground',
  '/matrix',
  '/privacy',
  '/domains',
  '/domains/kindred',
  '/domains/loop',
  '/domains/tradewire',
  '/domains/helphub',
  '/domains/dataforge',
  '/domains/evalbench',
  '/dashboard',
  '/about',
  '/api',
  '/responsible-ai',
]
const issues = []
await mkdir(out, { recursive: true })
async function check([w, h]) {
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    reducedMotion: 'reduce',
  })
  page.on('pageerror', (e) =>
    issues.push(w + ' ' + page.url() + ' ' + e.message),
  )
  page.on('console', (msg) => {
    if (msg.type() === 'error')
      issues.push(w + ' ' + page.url() + ' ' + msg.text())
  })
  for (const path of routes) {
    await page.goto(root + '#' + path)
    await page.waitForSelector('main h1')
    await page.waitForTimeout(120)
    const dims = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: innerWidth,
    }))
    if (dims.scroll > dims.inner)
      issues.push(w + ' ' + path + ' overflow ' + dims.scroll)
    await page.screenshot({
      path:
        out +
        '/' +
        (path.slice(1).replaceAll('/', '-') || 'overview') +
        '-' +
        w +
        'x' +
        h +
        '.png',
      animations: 'disabled',
    })
  }
  await page.close()
  console.log(w + ' × ' + h + ' complete')
}
try {
  const sizes = [
    [320, 690],
    [375, 812],
    [414, 896],
    [768, 1024],
    [1024, 768],
    [1280, 900],
    [1920, 1080],
    [844, 390],
  ]
  for (let i = 0; i < sizes.length; i += 2)
    await Promise.all(sizes.slice(i, i + 2).map(check))
  await writeFile(
    out + '/results.json',
    JSON.stringify(
      { routes: routes.length, viewports: sizes.length, issues },
      null,
      2,
    ),
  )
  if (issues.length) throw Error(issues.join('\n'))
} finally {
  await browser.close()
}
