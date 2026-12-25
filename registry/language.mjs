import { disclosure, receipts } from './client.mjs'

export const sharingText = {
  en: disclosure,
  tr: 'Evet’i seçerseniz yalnızca FRC takım numaranız 4191 numaralı takımla paylaşılır ve GitHub’daki herkese açık OpenTeamHQ Adopters listesine eklenir. Varsayılan seçim Hayır’dır ve numaranız gizli kalır.',
}
export const reportMessages = {
  en: receipts,
  tr: {
    private: 'Takım numaranız bu cihazda gizli. Bu işlemde numara gönderilmedi.',
    listed: 'Takım numaranız GitHub’daki herkese açık Adopters listesinde.',
    removed: 'Daha önce kaldırılan kayıt yeniden eklenmedi.',
    unavailable:
      'Kayıt hizmetine ulaşılamadı. Numara gönderilmedi. Uygulama kendiliğinden tekrar denemez.',
    unknown: 'GitHub’dan onay alınamadı. Tekrar denemeden önce listeyi kontrol edin.',
    invalid: 'Bu numara FRC takım dizininde bulunamadı. Listeye eklenmedi.',
    busy: 'Kayıt hizmeti meşgul. Numara listeye eklenmedi. Daha sonra tekrar deneyebilirsiniz.',
    localError: 'Gizlilik tercihiniz okunamadı veya kaydedilemedi. Otomatik paylaşım kapalı.',
  },
}

export function languageFlag(args) {
  const i = args.findIndex((v) => /^(?:--lang|--language)(?:=|$)/.test(v))
  if (i < 0) return undefined
  const lang = args[i].includes('=') ? args[i].split('=')[1] : args[i + 1]
  if (lang !== 'tr' && lang !== 'en')
    throw Error('Use --lang tr or --lang en. Dil için tr veya en seçin.')
  return lang
}
