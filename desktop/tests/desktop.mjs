import { _electron as electron } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import { zipSync, strToU8, unzipSync } from 'fflate'
import axe from 'axe-core'

// Drive the real desktop shell with a disposable profile. All native file pickers
// and browser opens are replaced before use. Never request a live model response.
// macOS reports the temporary folder through a symlink; the app returns the real path.
const temp = fs.realpathSync(os.tmpdir())
const dir = fs.mkdtempSync(path.join(temp, 'othq-desktop-'))
const profile = path.join(dir, 'Profile')
fs.mkdirSync(profile, { recursive: true })
fs.writeFileSync(path.join(profile, 'ui-language-v1.txt'), 'en')
const out = path.resolve('.cache/tests')
fs.mkdirSync(out, { recursive: true })
const errors = [],
  violations = []
let app, win
const button = (name, scope = win) =>
  scope.getByRole('button', { name, exact: typeof name === 'string' })
const click = async (name, scope) => {
  const b = button(name, scope)
  await b.waitFor()
  if (!(await b.isEnabled())) return b.click()
  await b.click({ force: true })
}
const dialog = () => win.getByRole('dialog')
const field = (name) => dialog().getByLabel(name, { exact: typeof name === 'string' })
const nav = (name) => click(name, win.locator('.sidebar'))
const saved = async () => {
  await win.locator('.saved').filter({ hasText: 'Saved locally' }).waitFor()
}
const settle = async () => {
  await dialog().waitFor({ state: 'hidden' })
  await saved()
}
const screenshot = async (name) => win.screenshot({ path: path.join(out, name + '.png') })
const check = async (label) => {
  // Measure the visible view after the dialog has settled.
  await win.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    ).then(() => true),
  )
  if (process.argv.includes('--capture')) await screenshot(label)
  if (process.argv.includes('--axe')) {
    const findings = await win.evaluate(async () => {
      const results = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
      })
      return results.violations.map((r) => [
        r.id,
        r.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
      ])
    })
    if (findings.length) violations.push([label, findings])
  }
}
const pick = async (file) =>
  app.evaluate(({ dialog }, file) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] })
  }, file)
const launch = async () => {
  app = await electron.launch({
    args: [
      '.',
      '--user-data-dir=' + profile,
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
    env: { ...process.env, OTHQ_DEV_CAPTURE: '1' },
  })
  win = await app.firstWindow()
  // Allow for UI and file operations on a busy machine. Provider startup runs separately.
  win.setDefaultTimeout(18000)
  win.on('pageerror', (e) => errors.push(e.message))
  win.on('console', (m) => {
    if (m.type() === 'error') console.warn(m.text().slice(0, 220))
  })
  win.on('dialog', (d) => d.accept())
  await app.evaluate(({ BrowserWindow, dialog, shell, clipboard }, dir) => {
    const main = BrowserWindow.getAllWindows()[0]
    main.hide()
    main.setContentSize(1370, 820)
    dialog.showMessageBoxSync = () => 1
    dialog.showSaveDialog = async (_, opts) => ({
      canceled: false,
      filePath: dir + '/' + opts.defaultPath,
    })
    dialog.showOpenDialog = async () => ({ canceled: true, filePaths: [] })
    // No external address is reachable from the registration tests.
    globalThis.setupRequests = []
    globalThis.fetch = async (url, options) => {
      // Ollama status checks stay on this computer. Treat it as not running.
      if (String(url).startsWith('http://127.0.0.1:11434/')) throw Error('not running')
      globalThis.setupRequests.push({ url, method: options.method, body: options.body })
      return new Response(null, {
        status: options.method === 'HEAD' ? 204 : 201,
        headers: { 'X-OpenTeamHQ-Registry': '1' },
      })
    }
    shell.openExternal = async (url) => {
      globalThis.testURL = url
    }
    clipboard.writeText = (text) => {
      globalThis.testCopy = text
    }
  }, dir)
  assert.equal(await app.evaluate(({ app }) => app.getPath('userData')), profile)
  if (process.argv.includes('--axe')) await win.evaluate(axe.source)
  await win.locator('.shell, .first-run').first().waitFor()
  if (await win.locator('.first-run').isVisible()) {
    await check('first-run')
    await click('Explore demo')
  }
  await win.locator('.shell').waitFor()
}
const exportAs = async (name, ext) => {
  await click('Export draft')
  await click(name, dialog())
  await click('Save file', dialog())
  await dialog().waitFor({ state: 'hidden', timeout: 9000 })
  const file = fs.readdirSync(dir).find((n) => n.endsWith('.' + ext))
  assert.ok(file, 'Missing export ' + ext)
  return path.join(dir, file)
}
try {
  await launch()
  const body = () => win.locator('.cm-content')
  await click(/^Search workspace/)
  await win.keyboard.type('library robotics')
  await win.getByRole('option').first().filter({ hasText: 'Library robotics workshop' }).waitFor()
  await check('search')
  await win.keyboard.press('Enter')
  await dialog().getByLabel('Activity', { exact: true }).waitFor()
  await win.keyboard.press('Escape')
  await dialog().waitFor({ state: 'hidden' })
  assert.equal(await win.evaluate(() => typeof window.require), 'undefined')
  assert.equal(await win.locator('.finding').count(), 3)
  await check('editor')
  await click('Export draft')
  assert.equal(await button(/Unsent email/).isDisabled(), true)
  await click('Close', dialog())
  await click('Apply')
  await saved()
  assert.match(await body().innerText(), /124 participants/)
  assert.doesNotMatch(await body().innerText(), /142 students/)
  await click('History')
  await click('Compare and restore')
  assert.match(await dialog().locator('.diff').innerText(), /142/)
  await click('Restore version')
  await settle()
  assert.match(await body().innerText(), /142 students/)
  await win.getByLabel(/I checked the latest exchange/).click()
  await win.getByText('Check the headcount').waitFor()
  await click('Apply')
  await click('Discuss this comment')
  await win.getByLabel('Team note', { exact: true }).fill('Confirmed for practice only.')
  await click('Save team note')
  await click('Resolve')
  await click('Dismiss')
  await field(/Why does/).fill('This is a direct quotation.')
  await click('Save reason')
  await settle()
  await win.getByText('No open comments').waitFor()
  await click(/^Closed /)
  await click('Reopen', win.locator('.history-item').filter({ hasText: 'Make it specific' }))
  await click('Dismiss')
  await field(/Why does/).fill('Practice quotation.')
  await click('Save reason')
  await settle()
  console.log('PASS local review, correction, compare, restore, discussion, dismissal and reopen')

  const previewStart = Date.now()
  await click('Review with AI')
  await dialog().getByRole('combobox', { name: 'Provider' }).selectOption('webGem')
  console.log('Provider selection available after ' + (Date.now() - previewStart) + ' ms')
  assert.equal(await button('Copy and open').isDisabled(), true)
  assert.doesNotMatch(
    await win.locator('.ai-preview pre').innerText(),
    /community@atlas|LIB-14|Practice quotation|Confirmed for practice/,
  )
  await field(/Linked activities/).check()
  await field(/Prior dismissals/).check()
  await field(/I reviewed the prompt/).check()
  await field('Review brief').check()
  assert.equal(await button('Copy and open').isDisabled(), true)
  await field(/I reviewed the prompt/).check()
  const preview = await win.locator('.ai-preview pre').innerText()
  assert.match(preview, /LIB-14/)
  assert.match(preview, /Practice quotation/)
  await check('review-preview')
  await click('Copy and open')
  await field('Review reply').waitFor()
  assert.deepEqual(await app.evaluate(() => [globalThis.testURL, globalThis.testCopy]), [
    'https://gemini.google.com/app',
    preview,
  ])
  await field('Review reply').fill('invalid')
  await click('Check reply')
  await dialog().getByRole('alert').waitFor()
  await field('Review reply').fill(
    JSON.stringify({
      summary: 'Check details.',
      comments: [
        {
          severity: 'tip',
          quote: 'a metal linkage',
          title: 'Name the material',
          detail: 'Use the specific material in this sentence.',
          suggestion: 'an aluminum linkage',
        },
      ],
      proposedBody: '',
    }),
  )
  await click('Check reply')
  await click('Save review')
  await settle()
  await win.locator('.pin').filter({ hasText: 'metal linkage' }).click()
  await click('Apply')
  await saved()
  assert.match(await body().innerText(), /aluminum linkage/)
  console.log(
    'PASS browser handoff with isolated clipboard, consent reset, prompt privacy and response validation',
  )

  await click('Prepare for review')
  await click('Mark for review', dialog())
  await click('Record human review')
  await field(/Reviewer role/).fill('Lead mentor')
  assert.equal(await button('Record human review', dialog()).isDisabled(), true)
  await field(/I confirm/).check()
  await check('human-review')
  await click('Record human review', dialog())
  await settle()
  const pdf = await exportAs(/Review packet/, 'pdf')
  assert.equal(fs.readFileSync(pdf).subarray(0, 4).toString(), '%PDF')
  const md = await exportAs(/Markdown handoff/, 'md')
  assert.match(fs.readFileSync(md, 'utf8'), /124 participants/)
  const eml = await exportAs(/Unsent email/, 'eml')
  assert.match(fs.readFileSync(eml, 'utf8'), /To: community@atlas\.example/i)
  const copy = await exportAs(/^Review file/, 'othq')
  const payload = JSON.parse(fs.readFileSync(copy, 'utf8'))
  assert.equal(payload.type, 'review')
  assert.equal(payload.to, undefined)
  assert.doesNotMatch(
    JSON.stringify(payload),
    /mentors@northstar|community@atlas|Confirmed for practice|LIB-14/,
  )
  await click('Export draft')
  await click(/^Share with the team/, dialog())
  assert.equal(await dialog().getByRole('button', { name: 'Share copy' }).isDisabled(), true)
  await dialog().getByRole('checkbox').check()
  await check('share-with-team')
  await click('Share copy', dialog())
  await dialog().waitFor({ state: 'hidden', timeout: 9000 })
  await click('Export draft')
  await win.getByText('A copy is in the team folder.').waitFor()
  await click(/^Share with the team/, dialog())
  await click('Stop sharing', dialog())
  await dialog().waitFor({ state: 'hidden', timeout: 9000 })
  const txt = await exportAs(/Plain text/, 'txt')
  assert.match(fs.readFileSync(txt, 'utf8'), /aluminum linkage/)
  await click('Export draft')
  await click('Copy body', dialog())
  await settle()
  assert.equal(await app.evaluate(() => globalThis.testCopy), fs.readFileSync(txt, 'utf8'))
  console.log('PASS human review, clipboard, PDF, Markdown, EML and text exports')
  await app.close()
  await launch()
  await win.getByText('Checked by Lead mentor').waitFor()
  assert.match(await body().innerText(), /aluminum linkage/)
  const openFile = async (file) => {
    await pick(file)
    await click('Draft actions')
    await win.getByRole('menuitem', { name: 'Open review file' }).click()
    await dialog().waitFor()
  }
  await openFile(copy)
  const reader = await field('Review text')
  await reader.dblclick({ position: { x: 28, y: 25 } })
  await dialog().locator('blockquote').filter({ hasText: 'Hello' }).waitFor()
  await field('Reviewing as').fill('Workshop reviewer')
  await field('Comment').fill('Try addressing the shop crew directly.')
  await click('Add to feedback')
  await check('mentor-file')
  await click('Save feedback (1)')
  await settle()
  const returned = path.join(
    dir,
    fs.readdirSync(dir).find((n) => n.startsWith('Feedback - ')),
  )
  const feedback = JSON.parse(fs.readFileSync(returned, 'utf8'))
  assert.equal(feedback.type, 'feedback')
  assert.equal(feedback.body, undefined)
  assert.match(feedback.comments[0].quote, /Hello/)
  await openFile(returned)
  await click('Import comments (1)')
  await settle()
  await win.getByText('Try addressing the shop crew directly.').waitFor()
  await openFile(returned)
  assert.equal(await button('Import comments (0)', dialog()).isDisabled(), true)
  await click('Cancel', dialog())
  await click('Resolve')
  console.log('PASS private review copy, returned comment pin and duplicate detection')
  await body().click()
  await win.keyboard.press('ControlOrMeta+End')
  await win.keyboard.insertText(' +')
  await saved()
  assert.equal(await button('Prepare for review').isVisible(), true)
  await body().press('ControlOrMeta+Home')
  await win.keyboard.down('Shift')
  for (let i = 0; i < 5; i++) await win.keyboard.press('ArrowRight')
  await win.keyboard.up('Shift')
  await click('Comment on selection')
  assert.equal(await dialog().locator('blockquote').innerText(), 'Hello')
  await field('Comment').fill('Read the greeting aloud.')
  await click('Save comment')
  await settle()
  await body().press('ControlOrMeta+Home')
  for (let i = 0; i < 5; i++) await win.keyboard.press('Delete')
  await saved()
  await click(/^Closed /)
  await win.getByText('Earlier wording').waitFor()
  console.log('PASS relaunch, automatic review reset, pinned selection and obsolete text')

  const docx = path.join(dir, 'örnek.docx')
  fs.writeFileSync(
    docx,
    zipSync({
      'word/document.xml': strToU8(
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Gebze’de öğrenciler</w:t></w:r></w:p></w:body></w:document>',
      ),
    }),
  )
  await click(/^New draft/)
  await click('Social post', dialog())
  await check('compose')
  for (const source of [txt, md, eml, pdf, docx]) {
    await pick(source)
    await click(/^(Import text|Replace import)/, dialog())
    await dialog()
      .locator('.import-preview small')
      .filter({ hasText: path.basename(source) })
      .waitFor({ timeout: 9500 })
    assert.match(
      await field('Imported text').inputValue(),
      source === docx ? /Gebze’de öğrenciler/ : /124\s+participants/,
    )
  }
  await field('Draft title').fill('Yerel basın')
  await click('Create draft')
  await settle()
  assert.match(await body().innerText(), /Gebze’de/)
  console.log('PASS DOCX, PDF, EML, Markdown and text imports with Unicode')

  await nav('Sponsors')
  await check('sponsors')
  await click(/^Valley Tool Library/)
  await field(/^Stage/).selectOption('declined')
  assert.equal(await field(/What kind of no/).inputValue(), 'never')
  assert.equal(await field(/Do not contact/).isChecked(), true)
  await field(/What kind of no/).selectOption('not_now')
  await field(/Reason given/).selectOption('budget_cycle')
  await field(/Ask again on/).fill(await win.evaluate(() => new Date().toLocaleDateString('sv-SE')))
  await field(/What to do differently/).fill('Ask for offcuts, not cash')
  await check('decline')
  await click('Save sponsor')
  await dialog().waitFor({ state: 'hidden' })
  await nav('This week')
  await win.locator('.agenda-item').filter({ hasText: 'Ask again' }).waitFor()
  await nav('Drafts')
  await click('New draft', win.locator('.surface'))
  await click(/^Sponsor/, dialog().locator('.kind-choices'))
  await field('Sponsor').selectOption({ label: 'Valley Tool Library' })
  await dialog().getByRole('alert').filter({ hasText: 'Ask for offcuts, not cash' }).waitFor()
  await check('past-decline')
  await click('Cancel', dialog())
  await dialog().waitFor({ state: 'hidden' })
  await nav('Sponsors')
  await click(/^Atlas Precision/)
  await field(/Do not contact/).check()
  await click('Save sponsor')
  await dialog().waitFor({ state: 'hidden' })
  await click('Workshop sponsorship request', win.locator('.sidebar'))
  assert.equal(await button('Export draft').isDisabled(), true)
  assert.equal(await button('Review with AI').isDisabled(), true)
  assert.equal(await body().isEditable(), false)
  await nav('This week')
  await check('week')
  await click('Export all dates')
  await win.locator('.toast').filter({ hasText: '.ics' }).waitFor()
  const dates = fs.readFileSync(
    path.join(
      dir,
      fs.readdirSync(dir).find((n) => n.endsWith('.ics')),
    ),
    'utf8',
  )
  assert.match(dates, /BEGIN:VCALENDAR/)
  assert.doesNotMatch(dates, /Workshop sponsorship request|Atlas Precision|Alder Packaging|ATTENDEE:/)
  await nav('Gaps')
  await win.getByText('Partner confirmation is missing').waitFor()
  await check('gaps')
  await click('Does not apply')
  await field('Why does this not apply?').fill('One school letter covers both teams.')
  await click('Save reason', dialog())
  await dialog().waitFor({ state: 'hidden' })
  await win.getByText('One school letter covers both teams.').waitFor()
  assert.equal(await win.getByText('Partner confirmation is missing').count(), 1)
  // Another program edits the record: the page follows without a reload click.
  const log = path.join(profile, 'Practice/knowledge/outreach/events.csv')
  fs.writeFileSync(log, fs.readFileSync(log, 'utf8').replace('verifiable', 'estimate'))
  await win.getByText('The evidence is weak').waitFor()
  fs.writeFileSync(log, fs.readFileSync(log, 'utf8').replace('estimate', 'verifiable'))
  await win.getByText('The evidence is weak').waitFor({ state: 'detached' })
  // The gap notice follows the change after a pause. Let it show first, or it can
  // replace the notice of the next export.
  await win.locator('.toast').filter({ hasText: '0 new, 1 closed' }).waitFor()
  await nav('Handover')
  await win.getByText(/^No backup\./).waitFor()
  await check('handover')
  await nav('Impact')
  await click('Evidence report')
  await win.locator('.toast').filter({ hasText: '.md' }).waitFor()
  await nav('Settings')
  await click('Save PR snapshot')
  await win.locator('.toast').filter({ hasText: '.zip' }).waitFor()
  const zip = path.join(
    dir,
    fs.readdirSync(dir).find((n) => n.endsWith('.zip')),
  )
  const files = unzipSync(fs.readFileSync(zip))
  assert.ok(files['team-hq.yaml'])
  assert.equal(Object.keys(files).filter((f) => f.endsWith('.json')).length, 5)
  assert.equal(
    Object.keys(files).some((f) => /auth|codex|\.env/.test(f)),
    false,
  )
  console.log('PASS contact hold, evidence report, private backup scope')
  await pick(dir)
  await click('Switch workspace', win.locator('.surface'))
  await click(/^Create team workspace/)
  await field(/FRC team number/).fill('4191')
  await win.waitForFunction(() =>
    [...document.querySelectorAll('dialog input')].some((n) => n.value === 'IMC'),
  )
  assert.equal(await dialog().getByRole('combobox', { name: 'Writing language' }).inputValue(), 'tr')
  await check('new-team')
  await click('Continue')
  await check('team-sharing')
  assert.equal(await win.getByRole('radio', { name: /^Yes/ }).isChecked(), true)
  await win.getByRole('radio', { name: /^No/ }).check()
  await click('Choose location')
  await win.locator('.surface h1').filter({ hasText: 'Drafts' }).waitFor()
  if (await button('Use PR lead').isVisible()) await click('Use PR lead')
  const root = path.join(dir, 'OpenTeamHQ-4191')
  assert.deepEqual(await app.evaluate(() => globalThis.setupRequests), [])
  assert.ok(fs.existsSync(path.join(root, 'team-hq.yaml')))
  assert.doesNotMatch(await win.locator('.shell').innerText(), /Northstar|Atlas Precision/)
  await nav('Team brief')
  await win.getByLabel('Review brief', { exact: true }).fill('# Üslup\n\nSomut örnekler verin.')
  await click('Save changes')
  await win.locator('.toast').filter({ hasText: 'Review brief saved' }).waitFor()
  assert.match(fs.readFileSync(path.join(root, 'knowledge/comms/review-brief.md'), 'utf8'), /Somut/)
  await nav('Sponsors')
  await button('Add sponsor').first().click()
  await field('Organization').fill('Test Fabrikası')
  await field(/Owner role/).fill('PR')
  await field(/Source or thread/).fill('Sample entry 1')
  await click('Save sponsor')
  await dialog().waitFor({ state: 'hidden' })
  await win.getByText('Test Fabrikası', { exact: true }).first().waitFor()
  await click(/^New draft/, win.locator('.sidebar'))
  await field('Draft title').fill('Atölye desteği')
  await click('Add a sponsor first')
  await field('Organization').fill('Atölye Örneği')
  await click('Save sponsor')
  await field('Draft title').waitFor()
  assert.equal(await field('Draft title').inputValue(), 'Atölye desteği')
  assert.equal(
    await dialog().getByRole('combobox', { name: 'Sponsor', exact: true }).inputValue(),
    'SP-002',
  )
  await click('Create draft')
  await dialog().getByRole('alert').filter({ hasText: 'Check the latest conversation' }).waitFor()
  await field(/I checked the latest exchange/).check()
  await click('Create draft')
  await settle()
  await body().click()
  await win.keyboard.insertText('Gebze\u2019deki atölyemize destek olur musunuz?')
  await saved()
  assert.match(await body().innerText(), /atölyemize/)
  const privateDir = path.join(root, 'raw', 'private', 'openteamhq', 'drafts')
  const privateFile = path.join(
    privateDir,
    fs.readdirSync(privateDir).find((n) => n.endsWith('.json')),
  )
  const disk = JSON.parse(fs.readFileSync(privateFile, 'utf8'))
  disk.body = 'Another editor saved this.'
  fs.writeFileSync(privateFile, JSON.stringify(disk))
  await body().click()
  await win.keyboard.press('ControlOrMeta+End')
  await win.keyboard.insertText(' Local change')
  await win.locator('.conflict').waitFor()
  assert.equal(JSON.parse(fs.readFileSync(privateFile, 'utf8')).body, disk.body)
  await click('Save a copy')
  await win.locator('.conflict').waitFor({ state: 'hidden' })
  await saved()
  assert.match(await body().innerText(), /Local change/)
  assert.equal(fs.readdirSync(privateDir).filter((x) => x.endsWith('.json')).length, 2)
  await nav('Impact')
  await button('Add activity').first().click()
  await field('Activity').fill('Atölye günü')
  await field('People reached').fill('37')
  await field(/Counting method/).fill('Ticket count A-1')
  await click('Save activity')
  await dialog().waitFor({ state: 'hidden' })
  await nav('Funding')
  await button('Add funding record').first().click()
  await field('Sponsor or grant ID').fill('SP-001')
  await field('Amount').fill('5200')
  await field('Currency').fill('TRY')
  await field('Confirmation reference').fill('Record P-02')
  await click('Save funding record')
  await dialog().getByRole('alert').filter({ hasText: 'Choose pledged' }).waitFor()
  await dialog().getByRole('combobox', { name: 'Confirmation status' }).selectOption('pledged')
  await click('Save funding record')
  await dialog().waitFor({ state: 'hidden' })
  await win.getByText('5,200.00 TRY').waitFor()
  await nav('Grants')
  await button('Add grant').first().click()
  await field('Grant name').fill('Travel test')
  await field('Funder').fill('Demo Foundation')
  await field('Deadline').fill('2027-05-01')
  await click('Save grant')
  await dialog().waitFor({ state: 'hidden' })
  await button('Draft', win.locator('.actions-cell')).click()
  await field('Draft title').fill('Team travel')
  await click('Create draft')
  await settle()
  await click('Review with AI')
  await dialog().getByRole('combobox', { name: 'Provider' }).selectOption('webChat')
  assert.equal(await dialog().getByRole('combobox', { name: 'What do you need?' }).inputValue(), 'draft')
  await field(/Verified facts/).fill('Test note only. No model call.')
  await click('I already have a JSON response')
  await field('Review reply').fill(
    JSON.stringify({
      summary: 'Compare this version.',
      comments: [],
      proposedBody: 'Suggested text for the travel application.',
    }),
  )
  await click('Check reply')
  await click('Use suggested text')
  await settle()
  assert.match(await body().innerText(), /Suggested text/)
  await click('History')
  await win.locator('.review-message').filter({ hasText: 'Compare this version.' }).waitFor()
  const eventsFile = path.join(privateDir, '../../../../knowledge/outreach/events.csv')
  const row = 'OUT-001,2026,2026-03-01,Science fair,Reached,,20,,ID-001,Sign-in sheet\n'
  fs.appendFileSync(eventsFile, row)
  await nav('This week')
  await click('Reload workspace from disk')
  await nav('Impact')
  await win.getByRole('group', { name: 'OUT-001' }).waitFor()
  assert.equal(await button('Add activity').first().isDisabled(), true)
  await check('table-repair')
  await screenshot('table-repair')
  await click('Save repaired table')
  await win.getByRole('group', { name: 'OUT-001' }).waitFor({ state: 'hidden' })
  assert.match(fs.readFileSync(eventsFile, 'utf8'), /OUT-002.*Science fair.*ID-002/)
  await nav('AI connections')
  console.log('PASS conflict recovery, evidence, funding, grant response and saved AI history')
  await check('connections')
  await click('Use an API key')
  assert.equal(await button('Use for this session').isDisabled(), true)
  await click('Cancel setup')
  console.log(
    'PASS team setup from offline directory, review brief, sponsor entry and connection settings',
  )
  assert.deepEqual(errors, [])
  if (process.argv.includes('--axe')) {
    fs.writeFileSync(path.join(out, 'accessibility.json'), JSON.stringify(violations, null, 2))
    assert.equal(violations.length, 0, 'See .cache/tests/accessibility.json')
    console.log('PASS accessibility scan')
  }
} catch (e) {
  if (win && !win.isClosed()) {
    console.log('App errors', errors)
    // A slow or crashed renderer must not mask the original failing action.
    try {
      console.log((await win.locator('body').innerText({ timeout: 4500 })).slice(-740))
      await screenshot('failure')
    } catch (diagnostic) {
      console.warn('Renderer diagnostics unavailable:', diagnostic.message)
    }
  }
  throw e
} finally {
  if (app) await app.close().catch(() => {})
  if (path.dirname(dir) === temp && path.basename(dir).startsWith('othq-desktop-'))
    fs.rmSync(dir, { force: true, recursive: true, maxRetries: 4 })
}
