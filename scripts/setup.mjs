#!/usr/bin/env node
// Bilingual terminal setup. Team identity and sharing are separate from the optional
// adapter setup. Non-interactive runs never report an inferred or stored number.
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { fileURLToPath } from 'node:url'
import {
  ALL_PACKS,
  DEFAULT_CONFIG,
  HARNESS_METADATA,
  parseTeamHqYaml,
  stringifyTeamHqYaml,
} from './compiler.mjs'
import { buildHq } from './build-hq.mjs'
import { validNumber } from '../registry/client.mjs'
import { createChoices, profileRoot } from '../registry/choices.mjs'
import { languageFlag, reportMessages, sharingText } from '../registry/language.mjs'

const here = fileURLToPath(import.meta.url)
const folder = path.resolve(path.dirname(here), '..')
const url = 'https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ'
const core = ['core', 'pr-sponsors', 'impact-outreach']
const canceled = Symbol('canceled')

function detectLocalAiTools(root) {
  return Object.entries({
    'vscode-copilot': ['.vscode', '.github/copilot-instructions.md'],
    antigravity: ['.agents/mcp_config.json', '.agents/rules'],
    cursor: ['.cursor/mcp.json', '.cursor/skills'],
    'claude-code': ['.mcp.json', '.claude'],
    codex: ['.codex'],
    'gemini-cli': ['.gemini'],
    opencode: ['opencode.json'],
    cline: ['.clinerules'],
    windsurf: ['.windsurfrules', '.windsurf'],
    goose: ['.goosehints'],
  })
    .filter(([, paths]) => paths.some((file) => fs.existsSync(path.join(root, file))))
    .map(([id]) => id)
}
function readConfig(root) {
  const file = path.join(root, 'team-hq.yaml')
  return fs.existsSync(file)
    ? parseTeamHqYaml(fs.readFileSync(file, 'utf8'))
    : structuredClone(DEFAULT_CONFIG)
}
export function writeWorkspace(root, cfg) {
  const file = path.join(root, 'team-hq.yaml')
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
  const next = stringifyTeamHqYaml(cfg)
  try {
    fs.writeFileSync(file, next, 'utf8')
    return buildHq({ rootDir: root, quiet: true }).config
  } catch (error) {
    if (old !== null && fs.readFileSync(file, 'utf8') === next) fs.writeFileSync(file, old, 'utf8')
    throw error
  }
}

const categories = [
  [
    'knowledge',
    'Knowledge base',
    'Bilgi arşivi',
    'git-markdown obsidian basic-memory notion google-drive onedrive nextcloud',
  ],
  ['drive', 'Cloud storage', 'Bulut depolama', 'google-drive onedrive nextcloud dropbox none', true],
  ['email', 'Email', 'E-posta', 'gmail outlook imap-thunderbird manual', true],
  [
    'tasks',
    'Tasks',
    'Görev takibi',
    'markdown-open-loops jira trello github-projects clickup linear freedcamp asana monday',
  ],
  ['chat', 'Team chat', 'Takım sohbeti', 'discord slack whatsapp-manual remind-manual none'],
  ['cad', 'CAD', 'CAD', 'onshape solidworks fusion inventor freecad creo none', true],
  [
    'inventory',
    'Inventory',
    'Envanter',
    'csv-in-git google-sheets excel cheesy-parts orders-frctools snipe-it',
  ],
  ['frc_data', 'Scouting', 'Maç analizi', 'tba-statbotics manual none'],
]
const split = (value) => [
  ...new Set(
    value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ),
]
const clean = (text) =>
  String(text)
    .replace(/[\x00-\x1f\x7f-\x9f]/g, ' ')
    .trim()

// This entry point also drives offline transcript tests. Neither the destination nor
// any network setting is configurable through team-hq.yaml or command-line input.
export async function runSetup({
  root = folder,
  lang,
  ask,
  print = console.log,
  color = false,
  width = 72,
  interactive = false,
  preferences,
  save = writeWorkspace,
} = {}) {
  const cfg = readConfig(root)
  const fresh = !validNumber(String(cfg.team.number))
  const trOS = Intl.DateTimeFormat().resolvedOptions().locale.startsWith('tr')
  const tint = (s, code = 1) => (color ? '\x1b[' + code + 'm' + s + '\x1b[0m' : s)
  const line = '─'.repeat(Math.max(20, Math.min(72, width - 2)))
  if (!lang && ask) {
    const fallback = cfg.team.team_language === 'tr' || trOS ? 'tr' : 'en'
    while (!lang) {
      const choice =
        (await ask('OpenTeamHQ     1  English    2  Türkçe    [' + fallback + ']  '))
          .trim()
          .toLowerCase() || fallback
      if (['1', 'english', 'en'].includes(choice)) lang = 'en'
      else if (['2', 'tr', 'turkish', 'türkçe', 'turkce'].includes(choice)) lang = 'tr'
      else if (['q', 'quit'].includes(choice)) return null
      else print('1 English   2 Türkçe')
    }
  }
  const tr = lang === 'tr'
  const t = (en, turkish) => (tr ? turkish : en)
  const msgs = reportMessages[tr ? 'tr' : 'en']
  const summary = (k, v) => print('  ' + tint(k + '  ') + clean(v))
  const header = (n, en, turkish) => {
    print('\n' + tint(line, 90))
    print(tint(n + '/4   ' + t(en, turkish), '1;36') + '\n')
  }
  async function read(
    label,
    fallback = '',
    valid = () => true,
    error = t('Check your answer.', 'Yanıtınızı kontrol edin.'),
  ) {
    while (true) {
      const raw = clean(
        await ask('  ' + label + (fallback ? '  ' + tint('[' + clean(fallback) + ']', 36) : '') + '  '),
      )
      if (raw.toLowerCase() === ':q') throw canceled
      const result = raw || String(fallback)
      if (valid(result)) return result
      print(tint('  ' + error, 33))
    }
  }
  async function menu(label, items, fallback) {
    items.forEach((item, i) => print('  ' + tint(String(i + 1), 36) + '   ' + item))
    return Number(
      await read(label, String(fallback), (s) => /^[1-9]$/.test(s) && Number(s) <= items.length),
    )
  }
  async function confirm(label, normal = true) {
    const options = tr ? (normal ? 'E/h' : 'e/H') : normal ? 'Y/n' : 'y/N'
    const yes = ['y', 'yes', 'e', 'evet'],
      no = ['n', 'no', 'h', 'hayır', 'hayir']
    const value = await read(
      label + ' ' + options,
      '',
      (v) => !v || [...yes, ...no].includes(v.toLowerCase()),
      t('Type Y for Yes or N for No.', 'Evet için E, Hayır için H yazın.'),
    )
    return !value ? normal : yes.includes(value.toLowerCase())
  }
  if (!ask) {
    const result = await save(root, cfg)
    print(
      t(
        'Workspace built. Unattended setup sends no number.',
        'Çalışma alanı hazır. Gözetimsiz kurulumda numara gönderilmez.',
      ),
    )
    return { cfg: result, status: null }
  }
  let choice = null
  let status = null
  let prefs
  try {
    print('\n' + tint('OpenTeamHQ', 1) + '   ' + t('Team setup', 'Takım kurulumu'))
    print(
      t(
        'Enter accepts the default. Type :q to cancel.',
        'Varsayılanı kabul etmek için Enter’a basın. Çıkmak için :q yazın.',
      ),
    )
    header(1, 'Data privacy and user agreement', 'Veri gizliliği ve kullanıcı sözleşmesi')
    const policies = tr ? ['PRIVACY.tr.md', 'USER_AGREEMENT.tr.md'] : ['PRIVACY.md', 'USER_AGREEMENT.md']
    print('  1   ' + t('Data privacy', 'Veri gizliliği') + '     ' + policies[0])
    print('  2   ' + t('User agreement', 'Kullanıcı sözleşmesi') + '     ' + policies[1])
    print(
      '  ' +
        t(
          'Both files are in this folder. Sharing is a separate choice.',
          'İki metin de bu klasörde. Numaranızı paylaşıp paylaşmayacağınıza ayrıca karar vereceksiniz.',
        ),
    )
    while (true) {
      const section = await read(
        t(
          'Read 1 or 2, or press Enter to accept and continue',
          'Okumak için 1 veya 2 yazın. Kabul edip devam etmek için Enter’a basın',
        ),
        '',
        (v) => ['', '1', '2'].includes(v),
      )
      if (!section) break
      print('\n' + fs.readFileSync(path.join(root, policies[Number(section) - 1]), 'utf8') + '\n')
    }
    header(2, 'Your team', 'Takımınız')
    const original = String(cfg.team.number)
    const number = await read(
      t('FRC team number (0000 for a demo)', 'FRC takım numarası (örnek takım için 0000)'),
      fresh ? '0000' : original,
      (v) => v === '0000' || validNumber(v),
      t('Use 1 to 5 digits with no leading zero.', 'Başında sıfır olmadan 1 ila 5 rakam yazın.'),
    )
    const changed = original !== number
    if (validNumber(number) && changed && interactive) {
      prefs = preferences || createChoices(profileRoot())
      const state = prefs.read()
      const before = state.records[number]
      if (state.error || before === 'listed' || before === 'removed') {
        status = state.error ? 'localError' : before
        print('  ' + msgs[status])
      } else {
        if (before) print('  ' + msgs[before])
        print('  ' + sharingText[lang])
        choice = await confirm(
          t(
            'Share only Team ' + number + ' after setup?',
            'Kurulumdan sonra yalnızca ' + number + ' numarası paylaşılsın mı?',
          ),
          !before && !state.privateDefault,
        )
      }
    } else {
      print(
        '  ' + t('No new team number will be submitted.', 'Yeni bir takım numarası gönderilmeyecek.'),
      )
    }
    let directory = {}
    try {
      directory = JSON.parse(
        fs.readFileSync(path.join(root, 'community', 'teams-index.json'), 'utf8'),
      ).teams
    } catch {}
    const match = directory[number]
    if (changed) {
      cfg.team.number = number
      cfg.team.name = match?.[0] || t('FRC Team ', 'FRC Takımı ') + number
      cfg.team.location = match?.slice(1).filter(Boolean).join(', ') || ''
    }
    if (match)
      print(
        '  ' +
          t(
            'Local FRC directory match. Check the name and location.',
            'Takımı yerel FRC dizininde bulduk. Adı ve konumu kontrol edin.',
          ),
      )
    cfg.team.name = await read(
      t('Team name', 'Takım adı'),
      cfg.team.name,
      (v) => v.length > 0 && v.length <= 130,
    )
    cfg.team.location = await read(t('Location', 'Konum'), cfg.team.location, (v) => v.length <= 200)
    cfg.team.team_language = (
      await read(
        t('Draft language (en, tr, …)', 'Taslak dili (tr, en, …)'),
        fresh ? lang : cfg.team.team_language,
        (v) => /^[a-z]{2,3}$/i.test(v),
      )
    ).toLowerCase()
    header(3, 'PR workspace and tools', 'PR çalışma alanı ve araçlar')
    const selection = await menu(
      t('Workspace', 'Çalışma alanı'),
      [
        t('PR, sponsors and Impact', 'PR, sponsorluk ve Impact'),
        t('All subteams, including robot tools', 'Robot araçları dâhil tüm ekipler'),
        t('Choose individual packs', 'Paketleri tek tek seç'),
        ...(!fresh ? [t('Keep current configuration', 'Mevcut ayarları koru')] : []),
      ],
      fresh ? 1 : 4,
    )
    for (const key of ALL_PACKS.filter((k) => k !== 'core')) {
      if (selection === 1) cfg.packs[key] = core.includes(key)
      if (selection === 2) cfg.packs[key] = true
      if (selection === 3)
        cfg.packs[key] = await confirm(t('Include ', 'Etkinleştir • ') + key + '?', cfg.packs[key])
    }
    if (selection === 1 && fresh) cfg.addons['equipment-catalog'] = false
    if (selection === 2 && fresh) cfg.addons['equipment-catalog'] = true
    if (fresh) cfg.ai.harnesses = [...new Set([...detectLocalAiTools(root), ...cfg.ai.harnesses])]
    print(
      '\n  ' +
        t(
          'Use your own account. This step does not sign you in or request an API key.',
          'Kendi hesabınızı kullanın. Bu adımda oturum açılmaz veya API anahtarı istenmez.',
        ),
    )
    const tools = await menu(
      t('AI tools', 'Yapay zekâ araçları'),
      [
        'ChatGPT / Codex',
        'Gemini / Gemini CLI',
        t('Keep ', 'Koru • ') + cfg.ai.harnesses.join(', '),
        t('Choose other tools', 'Diğer araçları seç'),
      ],
      3,
    )
    if (tools === 1) cfg.ai.harnesses = ['codex', 'web-chat']
    if (tools === 2) cfg.ai.harnesses = ['gemini-cli', 'web-chat']
    if (tools === 4) {
      print('  ' + Object.keys(HARNESS_METADATA).join(', '))
      cfg.ai.harnesses = split(
        await read(
          t('Tools, separated by commas', 'Araçları virgülle ayırın'),
          cfg.ai.harnesses.join(', '),
          (s) => split(s).length > 0 && split(s).every((v) => Object.hasOwn(HARNESS_METADATA, v)),
        ),
      )
    }
    if (
      await confirm(
        t(
          'Customize integrations, add-ons and email permissions?',
          'Bağlantıları, eklentileri ve e-posta izinlerini düzenlemek ister misiniz?',
        ),
        false,
      )
    ) {
      cfg.team.shared_workstation_attribution = await confirm(
        t('Ask who is writing on shared computers?', 'Ortak bilgisayarlarda yazarı soralım mı?'),
        cfg.team.shared_workstation_attribution,
      )
      cfg.ai.model_tier = await read(
        t('Model size', 'Model boyutu') + ' (frontier, mid, local-small)',
        cfg.ai.model_tier,
        (v) => ['frontier', 'mid', 'local-small'].includes(v),
      )
      for (const id of ['equipment-catalog', 'sponsor-a-part'])
        cfg.addons[id] = await confirm(t('Include add-on ', 'Eklenti • ') + id + '?', cfg.addons[id])
      print(
        '  ' +
          t(
            'A = direct tool, B = local helper, C = copy and paste',
            'A = doğrudan bağlantı, B = yerel yardımcı, C = kopyala ve yapıştır',
          ),
      )
      for (const [id, en, tu, choices, mode] of categories) {
        const adapter = cfg.adapters[id]
        const options = choices.split(' ')
        print('\n  ' + options.join(' · '))
        const provider = await read(
          t(en, tu),
          adapter.provider,
          (v) => options.includes(v) || v === adapter.provider,
        )
        adapter.provider = provider
        if (mode && provider !== 'none')
          adapter.mode = (
            await read(t('Mode', 'Bağlantı') + ' (A/B/C)', adapter.mode, (v) => /^[abc]$/i.test(v))
          ).toUpperCase()
        if (id === 'email') {
          const wasApproved = adapter.policy === 'approved-send'
          const mentorsOnly = adapter.allowed_senders?.join(',') === 'mentors'
          const policy = await menu(
            t('Email permission', 'E-posta izni'),
            [
              t('Draft only', 'Yalnızca taslak'),
              t('Mentor approves each message', 'Her iletiyi mentor onaylar'),
              t('Choose roles to approve each message', 'Her iletiyi onaylayacak rolleri seç'),
            ],
            !wasApproved ? 1 : mentorsOnly ? 2 : 3,
          )
          adapter.policy = policy === 1 ? 'draft-only' : 'approved-send'
          if (policy === 2) adapter.allowed_senders = ['mentors']
          if (policy === 3)
            adapter.allowed_senders = split(
              await read(
                t('Roles, separated by commas', 'Rolleri virgülle ayırın'),
                adapter.allowed_senders?.join(', ') || 'mentors',
                (v) => split(v).length > 0,
              ),
            )
        }
      }
      cfg.impact_reminders = await confirm(
        t('Show local Impact reminders?', 'Yerel Impact hatırlatmaları açılsın mı?'),
        cfg.impact_reminders,
      )
    }
    header(4, 'Review and finish', 'Kontrol ve onay')
    summary(t('Team', 'Takım'), number + ' · ' + cfg.team.name)
    summary(t('Packs', 'Paketler'), ALL_PACKS.filter((key) => cfg.packs[key]).join(', '))
    summary(t('Tools', 'Araçlar'), cfg.ai.harnesses.join(', '))
    summary(
      t('Email', 'E-posta'),
      cfg.adapters.email.policy === 'draft-only'
        ? t('Draft only', 'Yalnızca taslak')
        : t('Approval required', 'Onay gerekli'),
    )
    summary(
      'GitHub',
      choice === true
        ? t('Only ' + number + ' will be public.', 'Yalnızca ' + number + ' herkese açık olacak.')
        : t('No number will be sent.', 'Numara gönderilmeyecek.'),
    )
    summary(t('Folder', 'Klasör'), root)
    if (
      !(await confirm(
        t('Save and build this workspace?', 'Bu ayarlarla çalışma alanı oluşturulsun mu?'),
      ))
    )
      throw canceled
    const result = await save(root, cfg)
    if (choice !== null && prefs && result.team.number === number && interactive)
      status = await prefs.decide(number, choice, true)
    print('\n' + tint(t('Your workspace is ready.', 'Çalışma alanınız hazır.'), '1;32'))
    if (status) print('  ' + msgs[status])
    print('  ' + t('Next, open SETUP_GUIDE.md.', 'Sonraki adım için KURULUM.md dosyasını açın.'))
    if (status && status !== 'private')
      print(
        '  ' +
          t('List and removal options', 'Liste ve kayıt kaldırma') +
          '  ' +
          url +
          '/blob/main/ADOPTERS.md',
      )
    return { cfg: result, status }
  } catch (err) {
    if (err !== canceled) throw err
    print(t('Setup canceled. No number sent.', 'Kurulum iptal edildi. Numara gönderilmedi.'))
    return null
  }
}

async function main() {
  const args = process.argv.slice(2)
  const lang = languageFlag(args)
  if (args.includes('--help')) {
    console.log(
      'OpenTeamHQ   npm run setup -- --lang en    |    npm run setup:tr\n--defaults    Build locally without prompting or reporting.\n--defaults    Soru sormadan ve numara göndermeden yerel kurulumu tamamlar.',
    )
    return
  }
  const batch = args.includes('--defaults') || args.includes('--non-interactive')
  const rl = batch ? null : readline.createInterface({ input, output })
  const abort = new AbortController()
  rl?.once('SIGINT', () => {
    abort.abort()
    rl.close()
  })
  try {
    await runSetup({
      lang,
      ask: rl ? (question) => rl.question(question, { signal: abort.signal }) : undefined,
      color: !!output.isTTY && !process.env.NO_COLOR && process.env.TERM !== 'dumb',
      width: output.columns,
      interactive: !!input.isTTY && !!output.isTTY && !process.env.CI && !batch,
    })
  } catch (error) {
    if (!abort.signal.aborted) throw error
    process.exitCode = 130
  } finally {
    rl?.close()
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === here) {
  main().catch((err) => {
    console.error('OpenTeamHQ · ' + err.message)
    process.exitCode = 1
  })
}
