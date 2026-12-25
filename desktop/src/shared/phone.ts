// A run of digits as people type phone numbers. Newlines and commas end a run.
const runs = /\+?\d(?:(?:[^\S\n]|[().-])*\d)*/g
const year = '(?:19|20)\\d\\d'
const month = '(?:0?[1-9]|1[0-2])'
const dayOf = '(?:0?[1-9]|[12]\\d|3[01])'
const date = `(?:${year}-${month}-${dayOf}|${dayOf}\\.${month}\\.${year}|${year}-\\d\\d|${year})(?!\\d)`
const dates = new RegExp(`^${date}(?:[\\s().-]+${date})*$`)
const grouped = '[1-9]\\d{0,2}(?:\\.\\d{3})+'
const range = new RegExp(`^${grouped}\\s+-\\s+${grouped}$`)
// Next to a currency, plain and space-grouped amounts are also safe to read as money.
const amount = `(?:${grouped}|[1-9]\\d{0,2}(?: \\d{3})+|[1-9]\\d{3,8})`
const money = new RegExp(`^${amount}(?:\\s*-\\s*${amount})?$`)
const currencyAfter = /^\s*(?:TL|TRY|USD|EUR|GBP|lira|dolar|dollars?|euros?|[₺$€£])(?![\p{L}])/iu
const currencyBefore = /(?:[₺$€£]|\b(?:TL|TRY|USD|EUR|GBP))\s*$/iu

// When a run could be either, treat it as a phone number: hiding a date costs less than leaking a contact.
function isPhone(run: string, before: string, after: string) {
  if (run.replace(/\D/g, '').length < 10) return false
  if (dates.test(run) || range.test(run)) return false
  return !(money.test(run) && (currencyAfter.test(after) || currencyBefore.test(before)))
}
function phones(text: string) {
  return Array.from(text.matchAll(runs)).filter(({ 0: run, index }) => {
    const end = index + run.length
    return isPhone(run, text.slice(Math.max(0, index - 5), index), text.slice(end, end + 12))
  })
}
export function findPhone(text: string) {
  return phones(text)[0]?.[0]
}
export function removePhones(text: string) {
  return phones(text).reduceRight(
    (s, { 0: run, index }) => s.slice(0, index) + '[phone removed]' + s.slice(index + run.length),
    text,
  )
}
