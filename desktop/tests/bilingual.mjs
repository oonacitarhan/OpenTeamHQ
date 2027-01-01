import { _electron as electron } from 'playwright'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import axe from 'axe-core'
import { endpoint } from '../../registry/client.mjs'
import { reportMessages, sharingText } from '../../registry/language.mjs'

// Exercise both first-run paths in real Electron windows. Neither profile contains an
// affirmative installer handoff. All registration requests from the renderer use a test double.
// macOS reports the temporary folder through a symlink; the app returns the real path.
const temp = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'othq-language-'))
const output = path.resolve('.cache/tests')
fs.mkdirSync(output, { recursive: true })
let app, win, profile
const errors = [],
  violations = []
const text = (s) => win.getByText(s, { exact: true }).first().waitFor()
const button = (name, scope = win) => scope.getByRole('button', { name, exact: true })
async function click(name, scope) {
  const b = button(name, scope)
  await b.waitFor()
  assert.ok(await b.isEnabled(), name + ' disabled')
  await b.click({ force: true })
}
const nav = (name) => click(name, win.locator('.sidebar'))
async function workspace() {
  await win.locator('.shell').waitFor()
  const dialog = win.getByRole('dialog')
  if (await dialog.isVisible()) {
    await click((await docLanguage()) === 'tr' ? 'PR sorumlusu olarak devam et' : 'Use PR lead', dialog)
    await dialog.waitFor({ state: 'hidden' })
  }
}
const field = (name) => win.getByLabel(name, { exact: true })
const requests = () => app.evaluate(() => globalThis.requests)
async function check(label) {
  await win.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    )
  })
  if (process.argv.includes('--capture')) {
    await win.screenshot({ path: path.join(output, label + '.png') })
    fs.writeFileSync(path.join(output, label + '.txt'), await win.locator('body').innerText())
  }
  const problems = await win.evaluate(() => {
    const results = []
    for (const el of document.querySelectorAll(
      '.first-run, .start-pane, .start-inner, .start-links, .shell, .sidebar, .listing-options label, .dialog, .listing-settings, [role="dialog"], .start-next button,.language-picker button',
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        results.push([el.className, el.scrollWidth, el.clientWidth])
    }
    return results
  })
  assert.deepEqual(problems, [], label + ' horizontal overflow')
  if (process.argv.includes('--axe')) {
    const v = await win.evaluate(async () => {
      const r = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
      })
      return r.violations.map((x) => [
        x.id,
        x.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
      ])
    })
    if (v.length) violations.push([label, v])
  }
}

async function launch(id, first = false, privateChoice = false) {
  profile = path.join(temp, id)
  if (first) {
    fs.mkdirSync(profile)
    fs.writeFileSync(path.join(profile, 'ui-language-v1.txt'), 'tr')
    if (privateChoice) fs.writeFileSync(path.join(profile, 'setup-choice-v1.txt'), 'private:4191')
  }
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
  win.setDefaultTimeout(9000)
  win.on('pageerror', (e) => errors.push(e.message))
  await app.evaluate(({ BrowserWindow, dialog, shell }, dir) => {
    const main = BrowserWindow.getAllWindows()[0]
    main.hide()
    main.setContentSize(960, 650)
    dialog.showMessageBoxSync = () => 1
    dialog.showOpenDialog = async (_, opts) => {
      globalThis.pickTitle = opts.title
      return globalThis.cancel
        ? { canceled: true, filePaths: [] }
        : { canceled: false, filePaths: [dir] }
    }
    globalThis.requests = []
    globalThis.fetch = async (url, opts) => {
      // Ollama status checks stay on this computer. Treat it as not running.
      if (String(url).startsWith('http://127.0.0.1:11434/')) throw Error('not running')
      globalThis.requests.push([url, opts.method, opts.body || ''])
      if (globalThis.offline) throw Error('offline')
      return new Response(null, {
        status: opts.method === 'HEAD' ? 204 : 201,
        headers: { 'X-OpenTeamHQ-Registry': '1' },
      })
    }
    shell.openExternal = async (url) => {
      globalThis.externalLink = url
    }
  }, temp)
  assert.equal(await app.evaluate(({ app }) => app.getPath('userData')), profile)
  if (process.argv.includes('--axe')) await win.evaluate(axe.source)
  await win.locator('.first-run,.shell').first().waitFor()
}
async function close() {
  assert.deepEqual(errors, [])
  await app.close()
  app = null
}
const docLanguage = () => win.evaluate(() => document.documentElement.lang)
const recorded = () => JSON.parse(fs.readFileSync(path.join(profile, 'team-number-v1.json'), 'utf8'))
try {
  await launch('initial', true)
  await text('PR çalışma alanınızı kurun')
  assert.equal(await docLanguage(), 'tr')
  await check('welcome-tr')
  for (const page of ['Veri gizliliği', 'Kullanıcı sözleşmesi']) {
    await click(page)
    const dialog = win.getByRole('dialog')
    await dialog.waitFor()
    assert.match(await dialog.innerText(), /takım/i)
    await check(page.startsWith('V') ? 'privacy-tr' : 'agreement-tr')
    await click('Bitti', dialog)
    await dialog.waitFor({ state: 'hidden' })
  }
  assert.equal(await app.evaluate(() => globalThis.externalLink), undefined)
  const number = field('FRC takım numarası')
  for (const n of ['0123', '123456', '4.1', 'abc', '0']) {
    await number.fill(n)
    assert.equal(await button('Devam et').isEnabled(), false)
  }
  await number.fill('4191')
  assert.equal(await field('Takım adı').inputValue(), 'IMC')
  assert.equal(await field('Taslak dili').inputValue(), 'tr')
  await click('English')
  await text('Set up your PR workspace')
  assert.equal(await field('FRC team number').inputValue(), '4191')
  assert.equal(await field('Writing language').inputValue(), 'tr')
  await click('Türkçe')
  await number.fill('99999')
  await field('Takım adı').fill('Örnek Çalışma')
  await win.locator('.fields input').last().fill('İzmir')
  await click('Devam et')
  await text(sharingText.tr)
  const opts = win.getByRole('radio')
  assert.equal(await opts.first().isChecked(), true)
  await check('team-sharing-tr')
  await opts.last().check({ force: true })
  await click('English')
  await text(sharingText.en)
  assert.equal(await opts.last().isChecked(), true)
  await click('Türkçe')
  await click('Geri')
  assert.equal(await field('Takım adı').inputValue(), 'Örnek Çalışma')
  await click('Devam et')
  assert.equal(await opts.last().isChecked(), true)
  await opts.first().check({ force: true })
  await app.evaluate(() => {
    globalThis.cancel = true
  })
  await click('Klasör seç')
  await win.waitForFunction(() => document.querySelector('.start-next .primary')?.disabled === false)
  assert.match(await app.evaluate(() => globalThis.pickTitle), /konumu seçin/)
  assert.equal(await win.locator('.first-run').isVisible(), true)
  assert.equal(fs.existsSync(path.join(profile, 'team-number-v1.json')), false)
  assert.deepEqual(await requests(), [])
  await app.evaluate(() => {
    globalThis.cancel = false
  })
  await click('Klasör seç')
  await workspace()
  const privateReadme = path.join(temp, 'OpenTeamHQ-99999', 'README.md')
  const originalReadme = fs.readFileSync(privateReadme, 'utf8')
  assert.match(originalReadme, /Bu klasörü OpenTeamHQ Desktop ile açın/)
  await check('drafts-tr')
  await nav('Ayarlar')
  await text(reportMessages.tr.listed)
  await check('settings-tr')
  assert.deepEqual(await requests(), [
    [endpoint, 'HEAD', ''],
    [endpoint, 'POST', '{"team_number":99999}'],
  ])
  assert.equal(recorded().records['99999'], 'listed')
  await click('English')
  await text(reportMessages.en.listed)
  assert.equal(fs.readFileSync(privateReadme, 'utf8'), originalReadme)
  assert.equal(await docLanguage(), 'en')
  assert.equal(fs.readFileSync(path.join(profile, 'ui-language-v1.txt'), 'utf8'), 'en')
  await close()
  await launch('initial')
  await workspace()
  await nav('Settings')
  await text(reportMessages.en.listed)
  assert.deepEqual(await requests(), [])
  await close()
  console.log(
    'PASS two local notices, opt-out, cancellation, mock number-only report, language and receipt after restart',
  )
  await launch('declined', true, true)
  await text(reportMessages.tr.private)
  assert.equal(fs.existsSync(path.join(profile, 'setup-choice-v1.txt')), false)
  assert.equal(await numberFromInstaller(), '4191')
  assert.equal(await field('Takım adı').inputValue(), 'IMC')
  await check('handoff-private-tr')
  await click('Klasör seç')
  await workspace()
  await nav('Ayarlar')
  await text(reportMessages.tr.private)
  await click('Takım numarasını paylaş')
  await check('confirm-share-tr')
  await click('İptal', win.getByRole('dialog'))
  assert.deepEqual(await requests(), [])
  assert.equal(recorded().privateDefault, true)
  await close()
  await launch('declined')
  await workspace()
  await nav('Ayarlar')
  await text(reportMessages.tr.private)
  assert.deepEqual(await requests(), [])
  assert.equal(recorded().records['4191'], 'private')
  await close()
  console.log(
    'PASS installer No retained through folder creation, dismissed confirmation and restart without a request',
  )
  await launch('demo', true)
  await click('Örnek takımı incele')
  await win.locator('.shell').waitFor()
  await check('editor-tr')
  const content = await win.locator('.cm-content').innerText()
  assert.match(content, /142 öğrenci/)
  await nav('Sponsorlar')
  await check('sponsors-tr')
  await nav('Hibeler')
  await check('grants-tr')
  await nav('Yapay zekâ bağlantıları')
  await check('connections-tr')
  await nav('Ayarlar')
  await click('English')
  await click('Türkçe')
  await nav('Taslaklar')
  await win
    .getByRole('button', { name: /Atölye için malzeme talebi/ })
    .filter({ visible: true })
    .first()
    .click({ force: true })
  assert.equal(await win.locator('.cm-content').innerText(), content)
  // The English demo is a separate folder, so an edit in the Turkish one survives a round trip.
  const openOther = async (settings, language, team, demo) => {
    await nav(settings)
    await click(language)
    await win.locator('.team-chooser').click()
    await click(demo)
    await win.locator('.team-chooser').filter({ hasText: team }).waitFor()
  }
  const tr = path.join(profile, 'Practice-tr/knowledge/open-loops.md')
  fs.appendFileSync(tr, '\nTakımın kendi notu\n')
  await openOther('Ayarlar', 'English', 'Northstar', /Practice with the demo team/)
  await openOther('Settings', 'Türkçe', 'Kuzey', /Örnek takımı incele/)
  assert.match(fs.readFileSync(tr, 'utf8'), /Takımın kendi notu/)
  assert.deepEqual(await requests(), [])
  await close()
  console.log('PASS Turkish PR screens and demo without registration or draft changes')
  assert.deepEqual(violations, [])
  if (process.argv.includes('--axe')) console.log('PASS Turkish accessibility scans')
} catch (error) {
  if (win && !win.isClosed()) {
    // A slow or crashed renderer must not mask the original failing action.
    try {
      console.error((await win.locator('body').innerText({ timeout: 4500 })).slice(0, 1700))
      await win.screenshot({ path: path.join(output, 'failure-tr.png') })
    } catch (diagnostic) {
      console.warn('Renderer diagnostics unavailable:', diagnostic.message)
    }
  }
  throw error
} finally {
  if (app) await app.close()
  fs.rmSync(temp, { recursive: true, force: true, maxRetries: 6, retryDelay: 180 })
}
function numberFromInstaller() {
  return field('FRC takım numarası').inputValue()
}
