// Finds headcount claims in English and Turkish text. Anything it cannot read with
// certainty is left without a ready-made correction.
export type Claim = {
  quote: string
  index: number
  /** The number as written, or '' when it is spelled out. */
  figure: string
  count: number
  /** "200'den fazla" claims more than the number it names. */
  more: boolean
  turkish: boolean
  /** Only a bare number and noun can be replaced without breaking the sentence. */
  plain: boolean
}

const start = '(?<![\\p{L}\\p{M}\\d.,])'
const end = '(?![\\p{L}\\p{M}])'
const number = '\\d+(?:[.,]\\d{3})*(?!\\d)'
const english = 'students?|people|participants?|visitors?|children|attendees?|kids?'
const turkish = 'öğrenci|çocu[kğ]|kişi|katılımcı|ziyaretçi'
// Plural, possessive and case endings, then "-lik" and "-ydi" forms: öğrenciye, kişiyle, çocuklarımıza.
const v = '[ıiuü]'
const suffix =
  `(?:l[ae]r)?(?:${v}?m${v}z|${v}?n${v}z|s?${v})?` +
  `(?:n?${v}n|[yn]?[ae]|[yn]?${v}|n?[dt][ae]n?|y?l[ae])?(?:l${v}k|ki|y?[dt]${v}[mk]?)?`
const describing =
  'kız|erkek|kadın|genç|küçük|yeni|farklı|yerel|köy|gönüllü|engelli|okul öncesi|anaokulu|ilkokul|ortaokul|lise|meslek lisesi|üniversite'
const moreThan = "['’]?[dt][ae]n[ \\t]+(?:fazla|çok)"
const digits = new RegExp(
  `${start}(${number})(?:(${moreThan})[ \\t]+|[ \\t]+)(?:(${english})|((?:(?:${describing})[ \\t]+){0,3})(${turkish})(${suffix}))${end}`,
  'giu',
)
const units = 'bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz'
const tens = 'on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan'
const words = new RegExp(
  // "Bir öğrenci" usually means "a student", so a lone "bir" is not a count.
  `${start}(?!bir[ \\t]+(?!yüz|bin|milyon))(?:(?:${units}|${tens}|yüz|bin|milyon)[ \\t]*)+(?<=[ \\t])` +
    `(?:(?:${describing})[ \\t]+){0,3}(?:${turkish})${suffix}${end}`,
  'giu',
)

export function claims(body: string): Claim[] {
  const found = Array.from(body.matchAll(digits), (m) => ({
    quote: m[0],
    index: m.index,
    figure: m[1],
    count: Number(m[1].replace(/[.,]/g, '')),
    more: !!m[2],
    turkish: !m[3],
    plain: !m[2] && !m[4] && !m[6],
  }))
  const spelled = Array.from(body.matchAll(words), (m) => ({
    quote: m[0],
    index: m.index,
    figure: '',
    count: NaN,
    more: false,
    turkish: true,
    plain: false,
  }))
  return [...found, ...spelled].sort((a, b) => a.index - b.index)
}
