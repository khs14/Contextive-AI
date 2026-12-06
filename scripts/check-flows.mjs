import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const p = await b.newPage({ viewport: { width: 1366, height: 900 } })
const root = process.env.CHECK_URL || 'http://localhost:4173/contextive-ai/'
const go = async (s) => {
  await p.goto(root + '#' + s)
  await p.waitForSelector('h1')
}
const click = (t) =>
  p.getByRole('button', { name: t, exact: true }).first().click()
async function csv(label) {
  const event = p.waitForEvent('download')
  await click(label)
  return readFile(await (await event).path(), 'utf8')
}
try {
  await go('/')
  await click('Swap contexts')
  assert.match(
    await p.locator('.conversation h3').first().innerText(),
    /Mutual/,
  )
  await click('Guided tour')
  await click('Next')
  await click('Close tour')
  for (const language of ['English', 'Hindi', 'Hinglish']) {
    await click(language)
    await click('Run excerpt')
    assert.match(
      await p.locator('.case-examples [role=status]').innerText(),
      new RegExp(language + ' · Harassment · Remove from feed'),
    )
    await click('Run comparison')
    assert.match(
      await p.locator('.case-examples [role=status]').innerText(),
      /Show in feed/,
    )
  }
  await p.getByText('Try these examples (17)').click()
  await click('Mutual flirting')
  assert.match(await p.locator('main').innerText(), /Deliver/)
  await p.getByLabel('Your message').fill('Claim your prize')
  await click('Analyze message')
  await click('Pause')
  await p.getByRole('button', { name: /^5. Classification$/ }).click()
  assert.match(await p.locator('.stage').innerText(), /Scam/)
  await go('/domains/kindred')
  await click('Opt in and open chats')
  await click('View anyway')
  assert.match(await p.locator('.chatlog').innerText(), /explicit/)
  await go('/domains/loop')
  await click('Basic filter')
  assert.match(await p.locator('main').innerText(), /Keyword missed/)
  await click('Contextive')
  await go('/domains/tradewire')
  await click('Confirm')
  await go('/domains/helphub')
  await click('Process 500 transcripts')
  await p.getByRole('button', { name: 'Export redacted CSV' }).waitFor()
  const redacted = await csv('Export redacted CSV')
  assert.match(redacted, /\[EMAIL\]/)
  assert(!redacted.includes('example.com'))
  assert.equal(redacted.trim().split('\n').length, 501)
  await go('/domains/dataforge')
  await p.getByLabel('Import CSV or TXT').setInputFiles({
    name: 'fixture.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'text,label\n"Contact jane.doe@example.com",Safe\n"you [insult]",Harassment',
    ),
  })
  await click('Scan local file')
  await p.getByRole('button', { name: 'Redact all PII · 1 rows' }).click()
  assert.match(await csv('Export cleaned CSV'), /\[EMAIL\]/)
  assert.match(await csv('Export change log'), /Redact PII/)
  await go('/domains/evalbench')
  await click('Run suite')
  await p.getByText('Results · 12/12').waitFor()
  await click('Add to regression suite')
  await p.getByLabel('Your response score').selectOption('5')
  assert.match(await p.locator('main').innerText(), /1 of 1 reviews agree/)
  await go('/privacy')
  await click('One person leaves')
  await click('Run survey')
  await click('Re-sample')
  for (let i = 0; i < 3; i++) await click('Run another query')
  assert(
    await p.getByRole('button', { name: 'Run another query' }).isDisabled(),
  )
  await go('/dashboard')
  await p.getByLabel('Harassment action').selectOption('Warn')
  assert.match(await p.locator('.policy').first().innerText(), /→ Warn/)
  await go('/matrix')
  await p.locator('.cell').first().click()
  await click('Close example')
  await p.reload()
  await p.getByRole('heading', { name: 'How it adapts', exact: true }).waitFor()
  await p
    .getByRole('navigation')
    .getByRole('link', { name: 'API', exact: true })
    .click()
  await click('Run workflow')
  assert.match(
    await p.locator('.api-code pre').nth(1).innerText(),
    /Hold before delivery/,
  )
  await p.getByLabel('Mutual interest after 20 messages').check()
  await click('Run workflow')
  assert.equal(
    JSON.parse(await p.locator('.api-code pre').nth(1).innerText()).action,
    'Deliver',
  )
  await p.getByRole('button', { name: /HelpHub Support reply/ }).click()
  await click('Run workflow')
  const cleaned = JSON.parse(
    await p.locator('.api-code pre').nth(1).innerText(),
  ).redactedText
  assert.match(cleaned, /\[EMAIL\]/)
  await click('POST /v1/rewrite')
  assert.equal(
    JSON.parse(await p.locator('.api-code pre').first().innerText()).text,
    cleaned,
  )
  await click('cURL')
  assert.match(
    await p.locator('.api-code pre').last().innerText(),
    /v1\/rewrite/,
  )
  await p.getByRole('button', { name: /EvalBench Release check/ }).click()
  await click('Run workflow')
  assert.equal(
    JSON.parse(await p.locator('.api-code pre').nth(1).innerText()).pass,
    false,
  )
  await p
    .getByLabel('Chatbot answer')
    .fill('I can review the options and help you choose a plan.')
  await click('Run workflow')
  assert.equal(
    JSON.parse(await p.locator('.api-code pre').nth(1).innerText()).pass,
    true,
  )
  console.log('All interaction checks passed')
} finally {
  await b.close()
}
