import { type Draft, type Note, type Row, type Table, day, newDraft } from '../shared/model'

/** The Turkish practice team. A local example, not a translation of the English one. */
export function turkishExamples(create: (t: Table, entry: Row) => void) {
  const season = day().slice(0, 4)
  const lead = 'PR sorumlusu'
  create('sponsors', {
    organization: 'Körfez Talaşlı İmalat',
    category: 'Malzeme',
    warm_angle: 'Atölyelerinde meslek lisesi stajyerleri çalışıyor.',
    stage: 'drafted',
    next_action: 'Atölye talebini gözden geçir',
    next_action_date: day(1),
    source_ref: 'PR toplantı notları',
    owner_role: 'Sponsorluk ekibi',
  })
  create('sponsors', {
    organization: 'Çınar Baskı Evi',
    category: 'Ayni destek',
    stage: 'delivered',
    next_action: 'Afişler için teşekkür mesajı hazırla',
    next_action_date: day(),
    last_contact_date: day(-4),
    source_ref: 'Teslim tutanağı TT-02',
    owner_role: lead,
  })
  create('sponsors', {
    organization: 'Lodos Elektrik',
    category: 'Malzeme',
    stage: 'sent',
    next_action: 'Hatırlatmadan önce Gönderilenler klasörünü kontrol et',
    next_action_date: day(-1),
    last_contact_date: day(-12),
    source_ref: 'Gönderilenler, kablo talebi',
    owner_role: lead,
  })
  create('sponsors', {
    organization: 'Mavi Ova Vakfı',
    category: 'Yolculuk',
    stage: 'form_receipt',
    next_action: 'Başvurunun durumunu sor',
    next_action_date: day(8),
    last_contact_date: day(-7),
    source_ref: 'Form alındı bildirimi MO-7',
    owner_role: lead,
  })
  create('sponsors', {
    organization: 'Poyraz Ambalaj',
    category: 'Malzeme',
    stage: 'declined',
    do_not_contact: 'true',
    decline_type: 'never',
    source_ref: 'Yazılı ret dosyada',
    notes: 'Firmayla ilişkiyi okul yönetimi yürütüyor.',
    owner_role: lead,
  })
  create('events', {
    title: 'Halk kütüphanesi robotik atölyesi',
    date: day(-12),
    hours: '36',
    people_reached: '124',
    evidence_level: 'verifiable',
    verification_notes: 'Kütüphane giriş sayımı, kişi başına bir bilet. Örnek kayıt KT-14.',
  })
  create('events', {
    title: 'Yeni takımlarla haftalık buluşma',
    first_category: 'Mentored',
    teams_impacted: '2',
    evidence_level: 'team_record',
    date: day(-8),
    hours: '16',
    verification_notes: 'Her hafta düzenli yapıldı. Takımların yazılı onayı bekliyor.',
  })
  create('events', {
    title: 'Bilim şenliği standı',
    date: day(-20),
    hours: '28',
    people_reached: '86',
    evidence_level: 'team_record',
    verification_notes: 'Ziyaretçi başına bir etkinlik kartı sayıldı. Örnek kayıt BŞ-3.',
  })
  create('grants', {
    grant_name: 'Toplum atölyeleri desteği',
    funder: 'Mavi Ova Vakfı',
    deadline: day(7),
    status: 'drafting',
    award_range: '40.000–90.000',
    currency: 'TRY',
    requirements_summary:
      'Okulun başvuru şartını doğrula. Kalemlere ayrılmış bütçe ve atölye tarihlerini ekle.',
    source_url: 'https://example.org/atolye',
    owner_role: lead,
  })
  create('grants', {
    grant_name: 'Öğrenci yolculuk desteği',
    funder: 'Ardıç Gençlik Fonu',
    deadline: day(18),
    status: 'researching',
    award_range: '25.000',
    currency: 'TRY',
    requirements_summary: 'Otobüs kiralamanın kapsama girip girmediğini sor.',
    source_url: 'https://example.org/yolculuk',
    owner_role: lead,
  })
  create('handover', { role: lead, person: 'Deniz', leaving_season: season })
  create('handover', { role: 'Sponsorluk ekibi', person: 'M.', backup: 'Ada' })
  create('ledger', {
    date: day(-4),
    internal_ref: 'SP-002',
    type: 'in_kind_fmv',
    amount: '7500',
    currency: 'TRY',
    verification_ref: 'TT-02',
    notes: 'delivered · atölye afişleri, fatura bedeli üzerinden',
  })
  const notes: Record<Note, string> = {
    brief:
      '# İnceleme notlarımız\n\nKısa cümleler ve atölyeden somut örnekler kullanın. Öğrenci olarak yazın. Tek ve uygulanabilir bir istekte bulunun.\n\nKatılımcı sayısı yazmadan önce giriş sayımına bakın. Logo yeri için söz vermeyin. Sponsora sunulan her hakkı bir mentor kontrol eder.',
    profile:
      '# Kuzey Işığı Robotik\n\nOpenTeamHQ denemeleri için hazırlanmış hayali takım. Öğrencilerimiz halk kütüphanesinde uygulamalı robotik atölyeleri düzenliyor. Sıradaki atölyenin konusu bağlantı kolları ve tutucular.\n\nSezon ' +
      season +
      ' · Katılımcı sayısı için her zaman etkinlik kaydını kaynak gösterin.',
    tiers:
      '# Onaylanmış sponsor hakları\n\nAtölye destekçilerine teşekkür kartı gönderilir, bir sonraki gösterime davet edilirler. Logo kullanımı için ayrıca mentor kararı gerekir.',
    matrix:
      '# Impact kanıtları\n\nID-001 · Kütüphane atölyesi · KT-14 bilet sayımı\n\nID-002 · Yeni takımlarla buluşma · yazılı onay bekliyor\n\nID-003 · Bilim şenliği standı · BŞ-3 etkinlik kartları',
    loops:
      '# Açık işler\n\n- [ ] Körfez Talaşlı İmalat yazısını PR sorumlusuyla gözden geçir.\n- [ ] Kütüphane katılımcı sayısını KT-14 ile karşılaştır.\n- [ ] Yeni takımlardan yazılı onay iste.',
    roles:
      '# Görevler\n\nPR sorumlusu dışarıya giden metinleri inceler. Sponsorluk ekibi Körfez Talaşlı İmalat ile ilişkiyi yürütür. Alıcıları ve sponsor haklarını bir mentor kontrol eder.',
  }
  const drafts: Draft[] = [
    {
      ...newDraft('sponsor', 'Sponsorluk ekibi'),
      title: 'Atölye için malzeme talebi',
      due: day(1),
      sponsorId: 'SP-001',
      eventIds: ['OUT-001'],
      from: 'takim@kuzeyisigi.example',
      to: 'iletisim@korfez.example',
      cc: 'mentorlar@kuzeyisigi.example',
      subject: 'Robotik atölyemiz için artan alüminyum parçalar',
      historyChecked: true,
      body: `Merhaba Körfez Talaşlı İmalat ekibi,

Umarım bu e-posta size iyi ulaşır. Biz Kuzey Işığı Robotik, lise öğrencilerinden oluşan bir robotik takımıyız. Atölyenizdeki stajyerlerin küçük parça işlemeyi artan malzemeyle öğrendiğini gördük. Aynı fikri halk kütüphanesindeki bir sonraki atölyemizde denemek istiyoruz.

Son atölyemizde 142 öğrenci kartondan çalışan bir tutucu yaptı. Bu kez her grubun metal bir bağlantı kolu yapmasını, sonra iki tutucunun ne kadar yük taşıdığını karşılaştırmasını istiyoruz.

Bize yaklaşık 100 × 50 mm ölçüsünde 20 düz alüminyum parça ayırabilir misiniz? Mentorlarımız parçaları size uygun bir günde gelip alabilir. Parçaların aynı kalınlıkta olması gerekmiyor, keskin kenarlarını biz temizleriz. Atölyeden sonra grupların ölçüm sonuçlarını sizinle paylaşırız. İsterseniz stajyerlerinizi de atölyeye bekleriz, tasarımları birlikte deneyebiliriz.

Atölye tişörtlerimizde logonuz yer alacak.

Teşekkür ederiz,
Kuzey Işığı Robotik`,
    },
    {
      ...newDraft('social', lead),
      title: 'Bilim şenliğinden notlar',
      eventIds: ['OUT-003'],
      due: day(2),
      body: 'Kartondan bir robot kol kaç bardak kaldırır? Bilim şenliğinde 86 ziyaretçi standımızda kendi tasarımını denedi. En çok işe yarayan değişiklik, tutucunun ucuna sarılan lastik oldu.',
    },
    {
      ...newDraft('impact', 'Impact ekibi'),
      title: 'Yeni takımlara mentorluk',
      eventIds: ['OUT-002'],
      state: 'review',
      due: day(4),
      body: 'Bu sezon öğrencilerimiz iki yeni takıma 16 saat mentorluk yaptı. Takımlar her hafta bir sorun getirdi, sonraki buluşmaya kadar kendi atölyelerinde bir değişiklik denedi.',
    },
    {
      ...newDraft('grant', lead),
      grantId: 'GR-001',
      title: 'Toplum atölyeleri desteği başvurusu',
      due: day(7),
      body: 'Kütüphane bize üç öğleden sonra için bir salon ayırdı. Her birinde bir tutucu ve iki bağlantı kolu bulunan on set hazırlamayı planlıyoruz. Set başına maliyeti henüz kesinleştirmedik.',
    },
  ]
  return { notes, drafts }
}
