import messages from './tr.json'
import type { Language } from '../../../registry/language.mjs'

export const fieldLabels: Record<string, string> = {
  organization: 'Organization',
  owner_role: 'Owner role',
  stage: 'Stage',
  decline_type: 'What kind of no?',
  decline_reason: 'Reason given',
  decline_note: 'Short note',
  ask_again_date: 'Ask again on',
  try_differently: 'What to do differently next time',
  category: 'Category',
  warm_angle: 'Connection to the team',
  last_contact_date: 'Last contact',
  next_action_date: 'Next action date',
  next_action: 'Next action',
  source_ref: 'Source or thread reference',
  notes: 'Notes',
  season: 'Season',
  date: 'Date',
  title: 'Activity',
  first_category: 'Category',
  hours: 'Volunteer hours',
  people_reached: 'People reached',
  teams_impacted: 'Teams impacted',
  evidence_id: 'Evidence ID',
  verification_notes: 'Counting method and proof reference',
  grant_name: 'Grant name',
  funder: 'Funder',
  region_scope: 'Region',
  deadline: 'Deadline',
  status: 'Status',
  award_range: 'Award range',
  currency: 'Currency',
  requirements_summary: 'Eligibility and requirements',
  source_url: 'Source link',
  internal_ref: 'Sponsor or grant ID',
  type: 'Funding type',
  amount: 'Amount',
  fx_rate_to_usd: 'USD per unit (optional)',
  fx_date: 'Rate date',
  attribution: 'OpenTeamHQ contribution',
  verification_ref: 'Confirmation reference',
  evidence_level: 'Evidence level',
  role: 'Role',
  person: 'Person (first name or initials)',
  leaving_season: 'Leaving after season',
  backup: 'Backup (first name or initials)',
  handed_over_from: 'Handed over from',
  handover_date: 'Handover date',
}

const translated: Record<string, string> = messages
let active: Language = 'en'

export function language() {
  return active
}
export function locale() {
  return active === 'tr' ? 'tr-TR' : 'en-US'
}
export function activate(next: Language) {
  active = next
  document.documentElement.lang = next
}

// Translate owned interface labels only. Drafts, team names, review quotations,
// imported records, provider responses and persisted enum values stay verbatim.
export function t(key: string, ...values: (string | number)[]) {
  if (active === 'tr' && !Object.hasOwn(translated, key)) {
    // These three sentences come from the local review engine. Leave quoted
    // activity titles exactly as the team entered them, even if they are English.
    const counts =
      /^(.+) records ([\d.]+) (people|teams|hours)\. This sentence says ([\d.,]+)\. Check that both refer to the same activity\.$/.exec(
        key,
      )
    if (counts)
      return (
        '“' +
        counts[1] +
        '” kaydında ' +
        counts[2] +
        { people: ' kişi', teams: ' takım', hours: ' saat' }[counts[3]] +
        ' var. Bu cümlede ' +
        counts[4] +
        ' yazıyor. İki sayının aynı etkinliğe ait olup olmadığını kontrol edin.'
      )
    const pending =
      /^(.+) still has pending evidence\. Ask the partner for confirmation before using it as verified work\.$/.exec(
        key,
      )
    if (pending)
      return (
        '“' +
        pending[1] +
        '” için kanıt bekleniyor. Çalışmayı doğrulanmış olarak sunmadan önce iş birliği yaptığınız kurumdan teyit alın.'
      )
    const over =
      /^This text has (\d+) characters\. The limit for each answer is (\d+), including spaces\.$/.exec(
        key,
      )
    if (over)
      return 'Metin ' + over[1] + ' karakter. Boşluklar dahil her yanıt için sınır ' + over[2] + '.'
    const retired =
      /^(.+) uses a category that is no longer a FIRST definition\. Choose the current one that fits\.$/.exec(
        key,
      )
    if (retired)
      return (
        '“' + retired[1] + '” artık FIRST tanımı olmayan bir kategoride. Uygun olan güncel tanımı seçin.'
      )
    const count = /^This introduction has (\d+) words\. The team guide suggests 120–180\.$/.exec(key)
    if (count) return 'Bu tanıtım metni ' + count[1] + ' kelime. Takım rehberi 120–180 kelime öneriyor.'
  }
  const msg = active === 'tr' && Object.hasOwn(translated, key) ? translated[key] : key
  return values.length ? msg.replace(/\{(\d+)\}/g, (m, i) => String(values[Number(i)] ?? m)) : msg
}
export function local(en: string, tr: string) {
  return active === 'tr' ? tr : en
}

export function errorMessage(message: string) {
  if (active !== 'tr') return message
  const exists = /^(OpenTeamHQ-\d+) already exists here\. Open it or choose another location\.$/.exec(
    message,
  )
  if (exists) return exists[1] + ' bu konumda zaten var. Mevcut klasörü açın veya başka bir konum seçin.'
  const field =
    /^(Choose a valid|Missing field|Remove the leading formula character in|Check the date in|Use a nonnegative number for) (.+?)\.(?: Leave unknown counts blank\.)?$/.exec(
      message,
    )
  if (field) {
    const key = field[2].replaceAll(' ', '_')
    const label = Object.hasOwn(fieldLabels, key) ? t(fieldLabels[key]) : key
    const prefix = '“' + label + '” '
    switch (field[1]) {
      case 'Choose a valid':
        return prefix + 'alanı için geçerli bir değer seçin.'
      case 'Missing field':
        return prefix + 'alanı eksik.'
      case 'Remove the leading formula character in':
        return prefix + 'alanının başındaki formül karakterini kaldırın.'
      case 'Check the date in':
        return prefix + 'alanındaki tarihi kontrol edin.'
      case 'Use a nonnegative number for':
        return prefix + 'için sıfır veya pozitif bir sayı girin. Bilmiyorsanız boş bırakın.'
    }
  }
  if (message.startsWith('Check the input for '))
    return 'Girdiğiniz bilgileri kontrol edin. ' + message.slice('Check the input for '.length)
  const updated = /^Another writer has locked (.+)\. Retry after the save finishes\.$/.exec(message)
  if (updated)
    return (
      updated[1] + ' başka bir kullanıcı tarafından kaydediliyor. Kayıt tamamlanınca tekrar deneyin.'
    )
  const formatting = /^Check the quotes and column counts in (.+)\. No data was changed\.$/.exec(message)
  if (formatting)
    return (
      formatting[1] + ' dosyasındaki tırnakları ve sütun sayılarını kontrol edin. Kayıtlar değişmedi.'
    )
  const ids = /^Missing or duplicate (.+) in (.+)\.$/.exec(message)
  if (ids) return ids[2] + ' dosyasında eksik veya aynı ' + ids[1] + ' var.'
  const encoding = /^(.+) must use UTF-8\. Save a UTF-8 copy and try again\.$/.exec(message)
  if (encoding) return encoding[1] + ' dosyasının UTF-8 kopyasını kaydedip yeniden deneyin.'
  return t(message)
}
