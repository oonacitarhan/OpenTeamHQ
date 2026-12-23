import readline from 'node:readline/promises'
import { createChoices, profileRoot } from '../registry/choices.mjs'
import { validNumber } from '../registry/client.mjs'
import { languageFlag, reportMessages, sharingText } from '../registry/language.mjs'

// Called once at the end of a confirmed interactive AI-guided install. No profile
// fields, custom endpoints, credentials or batch lists are accepted.
const [mode, number, ...extra] = process.argv.slice(2)
const lang = languageFlag(extra) || 'en'
const tr = lang === 'tr'
const msg = reportMessages[lang]
const validFlags =
  !extra.length ||
  (extra.length === 2 && ['--lang', '--language'].includes(extra[0])) ||
  (extra.length === 1 && /^--(?:lang|language)=(en|tr)$/.test(extra[0]))
if (
  process.env.CI ||
  !validFlags ||
  !validNumber(number) ||
  !['--list', '--private', '--status', '--retry'].includes(mode)
) {
  console.log(tr ? 'Takım numarası gönderilmedi.' : 'Team number reporting skipped.')
} else {
  const choices = createChoices(profileRoot())
  const state = choices.read()
  if (state.error) console.log(msg.localError)
  else if (mode === '--status') {
    const status = state.records[number]
    console.log(status ? msg[status] : tr ? 'Bu cihazda kayıt yok.' : 'No report on this device.')
  } else if (mode === '--retry') {
    let allowed = false
    if (process.stdin.isTTY && process.stdout.isTTY) {
      console.log(
        tr
          ? 'Veri gizliliği · PRIVACY.tr.md    Kullanıcı sözleşmesi · USER_AGREEMENT.tr.md'
          : 'Data privacy · PRIVACY.md    User agreement · USER_AGREEMENT.md',
      )
      console.log(sharingText[lang])
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
      try {
        const answer = await rl.question(
          tr
            ? 'Yalnızca ' + number + ' numarası paylaşılsın mı? [e/H]  '
            : 'Share only ' + number + ' now? [y/N]  ',
        )
        allowed = ['y', 'yes', 'e', 'evet'].includes(answer.trim().toLowerCase())
      } finally {
        rl.close()
      }
    }
    console.log(
      allowed
        ? msg[await choices.decide(number, true, true)]
        : tr
          ? 'Yeni istek gönderilmedi.'
          : 'No new request was sent.',
    )
  } else {
    console.log(msg[await choices.decide(number, mode === '--list')])
  }
}
