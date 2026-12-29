import { _electron as electron } from 'playwright'
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
const out = path.resolve('.cache/preview')
fs.mkdirSync(out, { recursive: true })
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'othq-preview-'))
// The page names below are English, whatever the computer uses.
fs.writeFileSync(path.join(dir, 'ui-language-v1.txt'), 'en')
const app = await electron.launch({
  args: ['.', '--user-data-dir=' + dir],
  env: { ...process.env, OTHQ_DEV_CAPTURE: '1' },
})
try {
  const win = await app.firstWindow()
  win.on('pageerror', (e) => console.error(e))
  win.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 400))
  })
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].hide())
  const capture = async (name, width, height) => {
    await app.evaluate(
      ({ BrowserWindow }, [w, h]) => {
        const win = BrowserWindow.getAllWindows()[0]
        win.setContentSize(w, h)
      },
      [width, height],
    )
    await win.evaluate(() => document.fonts.ready.then(() => true))
    await win.waitForTimeout(350)
    await win.screenshot({ path: path.join(out, name + '.png'), scale: 'css' })
    const overflow = await win.evaluate(() =>
      [
        ...document.querySelectorAll(
          '.work,.draft-pane,.paper-scroll,.inspector,.editor-foot,.side-body,.dialog,.topbar',
        ),
      ]
        .filter((n) => n.scrollWidth > n.clientWidth + 1)
        .map((n) => n.className),
    )
    if (overflow.length) throw Error(name + ' overflow: ' + overflow.join(', '))
  }
  await win.locator('.first-run').waitFor()
  await win.getByRole('button', { name: /Explore demo|Örnek takımı incele/ }).click()
  console.log('data', await app.evaluate(({ app }) => app.getPath('userData')))
  await win
    .locator('.paper, .boot h1')
    .first()
    .waitFor({ timeout: 10000 })
    .catch(() => {})
  console.log((await win.locator('body').innerText()).slice(0, 420))
  await capture('desktop', 1440, 930)
  await capture('laptop', 1200, 720)
  await capture('narrow', 940, 638)
  await win.locator('.demo-label').waitFor()
  await win.getByRole('button', { name: 'Hide sidebar' }).click()
  await capture('sidebar-hidden', 1440, 930)
  await win.locator('.demo-label').waitFor()
  await win.getByRole('button', { name: 'Show sidebar' }).click()
  if (process.argv.includes('--pages')) {
    for (const [page, selector] of [
      ['drafts', 'Drafts'],
      ['week', 'This week'],
      ['sponsors', 'Sponsors'],
      ['events', 'Impact'],
      ['grants', 'Grants'],
      ['ledger', 'Funding'],
      ['brief', 'Team brief'],
      ['connections', 'AI connections'],
    ]) {
      await win
        .locator('.sidebar')
        .getByRole('button', { name: selector, exact: selector !== 'Drafts' })
        .first()
        .click({ timeout: 4000 })
      await capture(page, 1310, 790)
    }
  }
  if (process.argv.includes('--team')) {
    const root = path.resolve('../../outputs/OpenTeamHQ Desktop/OpenTeamHQ-4191')
    await app.evaluate(({ dialog }, file) => {
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] })
    }, root)
    await win.locator('.team-chooser').click()
    await win.getByRole('button', { name: /Open existing folder/ }).click()
    await win.getByRole('button', { name: 'Use PR lead' }).click()
    await win.getByText('IMC nasıl kuruldu?', { exact: true }).first().waitFor()
    await capture('imc', 1440, 900)
  }
} finally {
  await app.close()
  if (path.dirname(dir) === os.tmpdir() && path.basename(dir).startsWith('othq-preview-'))
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 4 })
}
