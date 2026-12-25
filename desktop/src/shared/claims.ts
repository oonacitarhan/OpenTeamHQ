// Finds people, team and hour counts in English and Turkish text. Anything it cannot read with
// certainty is left without a ready-made correction.
/** Later claims are listed as unchecked instead of flooding the panel. */
export const maxClaims = 40
export type Claim = {
  kind: 'people' | 'teams' | 'hours'
  quote: string
  index: number
  /** The number as written, or '' when it is spelled out. */
  figure: string
  count: number
  /** "200'den fazla" is above the number it names, "142+" is at least that number. */
  bound: '' | 'above' | 'least'
  turkish: boolean
  /** Only a bare number and noun can be replaced without breaking the sentence. */
  plain: boolean
}

const start = '(?<![\\p{L}\\p{M}\\d.,])'
const end = '(?![\\p{L}\\p{M}])'
const number = '\\d+(?:[.,]\\d{3})*(?!\\d)'
const english = 'students?|people|participants?|visitors?|children|attendees?|kids?|teams?|hours?'
const turkishPeople = 'öğrenci|çocu[kğ]|kişi|katılımcı|ziyaretçi'
const turkish = turkishPeople + '|takım|saat'
// Plural, possessive and case endings, then "-lik" and "-ydi" forms: öğrenciye, kişiyle, çocuklarımıza.
const v = '[ıiuü]'
const suffix =
  `(?:l[ae]r)?(?:${v}?m${v}z|${v}?n${v}z|s?${v})?` +
  `(?:n?${v}n|[yn]?[ae]|[yn]?${v}|n?[dt][ae]n?|y?l[ae])?(?:l${v}k|ki|y?[dt]${v}[mk]?)?`
const describingEnglish =
  '(?:middle|high|elementary|primary|secondary)[ -]school|FIRST|LEGO|League|Tech|Challenge|Robotics|Competition|FLL|FTC|FRC|rookie|new|young|local|different|female|male|college|university|volunteer|student'
const describing =
  'kız|erkek|kadın|genç|küçük|yeni|farklı|yerel|köy|gönüllü|engelli|okul öncesi|anaokulu|ilkokul|ortaokul|lise|meslek lisesi|üniversite|FIRST|LEGO|League|FLL|FTC|FRC|çaylak'
const moreThan = "['’]?[dt][ae]n[ \\t]+(?:fazla|çok)"
const digits = new RegExp(
  `${start}(${number})(?:(${moreThan}|\\+)[ \\t]*|[ \\t]+)(?:(?:(?:${describingEnglish})[ \\t]+){0,4}(${english})|((?:(?:${describing})[ \\t]+){0,3})(${turkish})(${suffix}))${end}`,
  'giu',
)
const units = 'bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz'
const tens = 'on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan'
const words = new RegExp(
  // "Bir öğrenci" usually means "a student", so a lone "bir" is not a count.
  `${start}(?!bir[ \\t]+(?!yüz|bin|milyon))(?:(?:${units}|${tens}|yüz|bin|milyon)[ \\t]*)+(?<=[ \\t])` +
    `(?:(?:${describing})[ \\t]+){0,3}(?:${turkishPeople})${suffix}${end}`,
  'giu',
)

const unit = (noun: string): Claim['kind'] =>
  /^(?:team|takım)/iu.test(noun) ? 'teams' : /^(?:hour|saat)/iu.test(noun) ? 'hours' : 'people'

export function claims(body: string): Claim[] {
  const found = Array.from(body.matchAll(digits), (m): Claim => ({
    kind: unit(m[3] ?? m[5]),
    quote: m[0],
    index: m.index,
    figure: m[1],
    count: Number(m[1].replace(/[.,]/g, '')),
    bound: !m[2] ? '' : m[2] === '+' ? 'least' : 'above',
    turkish: !m[3],
    plain: !m[2] && !m[4] && !m[6],
  }))
  const spelled = Array.from(body.matchAll(words), (m): Claim => ({
    kind: 'people',
    quote: m[0],
    index: m.index,
    figure: '',
    count: NaN,
    bound: '',
    turkish: true,
    plain: false,
  }))
  return [...found, ...spelled].sort((a, b) => a.index - b.index)
}

const months =
  'January|February|March|April|May|June|July|August|September|October|November|December|Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık'
// Addresses, dates, clock times, years and list numbers are not claims.
const ignored = new RegExp(
  [
    'https?://\\S+|[\\w.+-]+@[\\w.-]+',
    '\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[./]\\d{1,2}[./]\\d{4}|\\d{1,2}:\\d{2}',
    `\\d{1,2}(?:st|nd|rd|th)?[ \\t]+(?:${months})|(?:${months})[ \\t]+\\d{1,2}(?!\\d)`,
    `${start}(?:19|20)\\d{2}(?![\\d.,]\\d|\\d)`,
    '^[ \\t]*\\d+[.)][ \\t]',
  ].join('|'),
  'gimu',
)
/** Figures in the text that no check above can compare with the team's records. */
export function uncheckedNumbers(body: string, teamNumber: string) {
  const blank = (s: string) => ' '.repeat(s.length)
  let rest = body
  for (const c of claims(body).slice(0, maxClaims))
    rest = rest.slice(0, c.index) + blank(c.quote) + rest.slice(c.index + c.quote.length)
  rest = rest.replace(ignored, blank)
  return Array.from(
    rest.matchAll(/(?<![\p{L}\d._/#-])\d+(?:[.,]\d+)*(?![\p{L}\d])/gu),
    (m) => m[0],
  ).filter((n) => n !== teamNumber)
}
