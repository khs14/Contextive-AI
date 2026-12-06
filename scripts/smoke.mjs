import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
for (const path of process.argv.slice(2)) {
  await page.goto('http://localhost:4173/contextive-ai/#' + path)
  await page.waitForSelector('h1')
  console.log(path, await page.locator('h1').first().innerText())
}
await browser.close()
if (errors.length) throw Error(errors.join('; '))
