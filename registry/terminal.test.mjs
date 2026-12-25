import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createChoices } from './choices.mjs'
import { runSetup, writeWorkspace } from '../scripts/setup.mjs'
import { reportMessages, sharingText, languageFlag } from './language.mjs'

const repo = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'othq-cli-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 4 }))
  for (const file of [
    'PRIVACY.tr.md',
    'USER_AGREEMENT.tr.md',
    'PRIVACY.md',
    'USER_AGREEMENT.md',
    'team-hq.yaml',
    'packs',
    'adapters/mcp-presets.json',
  ]) {
    fs.cpSync(path.join(repo, file), path.join(root, file), { recursive: true })
  }
  fs.mkdirSync(path.join(root, 'community'))
  fs.writeFileSync(
    path.join(root, 'community/teams-index.json'),
    JSON.stringify({ teams: { 12345: ['Test FRC', 'Gebze', '', 'Türkiye'] } }),
  )
  const events = [],
    calls = []
  const profile = path.join(root, 'local')
  const preferences = createChoices(profile, async (n) => {
    events.push('only-number')
    calls.push(n)
    return 'listed'
  })
  const run = (answers, opts = {}) => {
    let count = 0
    return runSetup({
      root,
      lang: 'tr',
      interactive: true,
      preferences,
      print: (line) => events.push(line),
      ask: async (prompt) => {
        events.push(prompt)
        if (++count > 45) throw Error('Prompt loop ' + prompt)
        return typeof answers === 'function' ? answers(prompt, count) : (answers.shift() ?? '')
      },
      save: async (dir, cfg) => {
        const saved = writeWorkspace(dir, cfg)
        events.push('complete')
        return saved
      },
      ...opts,
    })
  }
  return { run, root, calls, events, preferences }
}
test('Turkish terminal reads both notices first, builds a PR workspace then reports only one number', async (t) => {
  const f = fixture(t)
  const result = await f.run(['2', '1', '2', '', '12345', 'Evet', '', '', '', '', '1'], { lang: undefined })
  assert.equal(result.status, 'listed')
  assert.deepEqual(f.calls, ['12345'])
  const log = f.events.join('\n')
  assert.ok(log.includes('OpenTeamHQ veri gizliliği') && log.includes('OpenTeamHQ kullanıcı sözleşmesi'))
  assert.ok(log.indexOf('OpenTeamHQ kullanıcı sözleşmesi') < log.indexOf('FRC takım numarası (örnek'))
  assert.ok(log.indexOf('complete') < log.indexOf('only-number'))
  assert.ok(log.includes(sharingText.tr) && log.includes(reportMessages.tr.listed))
  assert.equal(result.cfg.team.name, 'Test FRC')
  assert.equal(result.cfg.team.team_language, 'tr')
  assert.equal(result.cfg.packs['pr-sponsors'], true)
  assert.equal(result.cfg.packs['cad-mechanical'], false)
  assert.equal(result.cfg.adapters.email.policy, 'draft-only')
  assert.deepEqual(result.cfg.ai.harnesses, ['codex', 'web-chat'])
  assert.ok(fs.existsSync(path.join(f.root, 'AGENTS.md')))
  assert.ok(fs.existsSync(path.join(f.root, 'SETUP_GUIDE.md')))
  await f.run([])
  assert.equal(f.calls.length, 1, 'opening an existing configuration does not report it')
})
test('pressing Enter at the sharing question keeps the number private', async (t) => {
  const f = fixture(t)
  const result = await f.run(['', '12345'], { lang: 'en' })
  assert.equal(result.status, 'private')
  assert.deepEqual(f.calls, [])
  assert.ok(f.events.some((line) => line.includes('after setup? y/N')))
})
test('Turkish Hayır, H and English No are real opt-outs, including when selecting Gemini', async (t) => {
  for (const [lang, answer] of [
    ['tr', 'Hayır'],
    ['tr', 'H'],
    ['tr', 'HAYIR'],
    ['en', 'No'],
  ]) {
    const f = fixture(t)
    const result = await f.run(['', '12345', answer, '', '', '', '', '2'], { lang })
    assert.equal(result.status, 'private')
    assert.equal(f.preferences.read().privateDefault, true)
    assert.deepEqual(f.calls, [])
    assert.deepEqual(result.cfg.ai.harnesses, ['gemini-cli', 'web-chat'])
    assert.ok(f.events.join('\n').includes(sharingText[lang]))
  }
})
test('the terminal preserves a previous No, confirms corrections and supports other packs', async (t) => {
  const f = fixture(t)
  await f.preferences.decide('', false)
  const result = await f.run(['', 'x', '00123', '12345', 'maybe', '', '', '', '', '2', '', 'n', ''], {
    lang: 'en',
  })
  assert.equal(result.status, 'private')
  assert.equal(result.cfg.team.number, '12345')
  assert.equal(result.cfg.packs['cad-mechanical'], true)
  assert.ok(f.events.some((line) => line.includes('after setup? y/N')))
  assert.deepEqual(f.calls, [])
})
test('cancel, failure, demo, non-TTY and batch runs never submit', async (t) => {
  const f = fixture(t)
  const before = fs.readFileSync(path.join(f.root, 'team-hq.yaml'), 'utf8')
  assert.equal(await f.run(['', '12345', '', '', '', '', '', '', '', 'h']), null)
  assert.equal(await f.run(['', '12345', '', ':q']), null)
  assert.equal(fs.readFileSync(path.join(f.root, 'team-hq.yaml'), 'utf8'), before)
  await assert.rejects(
    f.run(['', '12345'], {
      save: () => {
        throw Error('simulated write error')
      },
    }),
    /simulated/,
  )
  await f.run([])
  await f.run(['', '12345'], { interactive: false })
  await f.run([], { ask: undefined })
  assert.deepEqual(f.calls, [])
})
test('terminal keeps a custom advanced email approval choice and never submits its roles', async (t) => {
  const f = fixture(t)
  const result = await f.run(
    (q) => {
      if (q.includes('team number (')) return '12345'
      if (q.includes('Share only Team')) return 'yes'
      if (q.includes('Customize integrations')) return 'yes'
      if (q.includes('Email permission')) return '3'
      if (q.includes('Roles, separated')) return 'mentors, pr-lead'
      return ''
    },
    { lang: 'en' },
  )
  assert.equal(result.cfg.adapters.email.policy, 'approved-send')
  assert.deepEqual(result.cfg.adapters.email.allowed_senders, ['mentors', 'pr-lead'])
  assert.deepEqual(f.calls, ['12345'])
})
test('help, status and retry outside a terminal have no registration side effect', () => {
  assert.equal(languageFlag(['--lang=tr']), 'tr')
  assert.throws(() => languageFlag(['--lang', 'skip']))
  const exec = (name, args) =>
    execFileSync(process.execPath, [path.join(repo, 'scripts', name + '.mjs'), ...args], {
      encoding: 'utf8',
      env: { ...process.env, CI: '1' },
    })
  assert.match(exec('setup', ['--help']), /setup:tr/)
  for (const action of ['--retry', '--list', '--status'])
    assert.match(exec('report-team', [action, '12345', '--lang', 'tr']), /gönderilmedi/)
})
