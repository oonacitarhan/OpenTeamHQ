import { sharingText, reportMessages } from '../../registry/language.mjs'

// The same disclosure and localized documents are shared by the desktop and terminal installers.
const strings = {
  Caption: ['OpenTeamHQ Setup', 'OpenTeamHQ Kurulumu'],
  Step0: ['Privacy and terms', 'Gizlilik ve koşullar'],
  Step1: ['Your team', 'Takımınız'],
  Step2: ['Installation', 'Kurulum'],
  Heading0: ['Before you install', 'Kuruluma başlamadan'],
  Heading1: ['Your FRC team', 'FRC takımınız'],
  Heading2: ['Ready to install', 'Kurulumu gözden geçirin'],
  Heading3: ['Installing OpenTeamHQ…', 'OpenTeamHQ kuruluyor…'],
  Heading4: ['OpenTeamHQ is ready', 'OpenTeamHQ hazır'],
  Intro: [
    'Your drafts and team records stay in a folder you control. Read both notices before you continue.',
    'Taslaklarınız ve takım kayıtlarınız sizin seçtiğiniz klasörde kalır. Devam etmeden önce iki metni de okuyun.',
  ],
  DataPrivacy: ['Data privacy', 'Veri gizliliği'],
  PrivacyHint: [
    'What stays on this computer and what you can share',
    'Hangi bilgiler cihazda kalır, hangilerini paylaşabilirsiniz?',
  ],
  Terms: ['User agreement', 'Kullanıcı sözleşmesi'],
  TermsHint: [
    'Student privacy, AI accounts and the open-source license',
    'Öğrenci gizliliği, yapay zekâ hesapları ve açık kaynak lisansı',
  ],
  Separate: [
    'Sharing your team number is a separate choice on the next screen. All features work if you choose No.',
    'Takım numaranızı paylaşıp paylaşmayacağınızı sonraki adımda seçeceksiniz. Hayır’ı seçseniz de tüm özellikleri kullanabilirsiniz.',
  ],
  NumberLabel: ['FRC team number (optional)', 'FRC takım numarası (isteğe bağlı)'],
  Empty: [
    'Leave blank to enter it later in the app.',
    'Dilerseniz boş bırakıp numarayı uygulamada girebilirsiniz.',
  ],
  Invalid: ['Use 1 to 5 digits without a leading zero.', 'Başında sıfır olmadan 1 ila 5 rakam yazın.'],
  Unknown: [
    'No local match. Check your number or enter it later.',
    'Yerel dizinde bulunamadı. Numarayı kontrol edin veya daha sonra girin.',
  ],
  Disclosure: [sharingText.en, sharingText.tr],
  ShareTitle: ['Yes, share only my team number', 'Evet, yalnızca takım numaramı paylaş'],
  ShareDetail: ['Send it once when I first open the app.', 'Uygulamayı ilk açtığımda bir kez gönder.'],
  NoTitle: ['No, keep my team number private', 'Hayır, takım numaramı gizli tut'],
  NoDetail: [
    'Skip the report and remember my choice on this device.',
    'Numarayı gönderme. Bu cihazda tercihimi hatırla.',
  ],
  Prior: [
    'Setup will not send a new report. You can check team number sharing in Settings.',
    'Kurulum sırasında yeni bir istek gönderilmeyecek. Numara paylaşımını Ayarlar’dan kontrol edebilirsiniz.',
  ],
  InstallIntro: [
    'OpenTeamHQ will be installed for your Windows account. You can choose a private workspace when the app opens.',
    'OpenTeamHQ bu bilgisayardaki Windows hesabınıza kurulacak. Özel çalışma klasörünüzü uygulamayı açınca seçebilirsiniz.',
  ],
  DestinationLabel: ['Application folder', 'Uygulama klasörü'],
  Browse: ['Change…', 'Değiştir…'],
  BrowseTitle: [
    'Select where to put the OpenTeamHQ application folder.',
    'OpenTeamHQ uygulama klasörünün konumunu seçin.',
  ],
  PublicLabel: ['Team number sharing', 'Takım numarası paylaşımı'],
  Declined: [
    'No number will be sent. This device will remember your choice.',
    'Numara gönderilmeyecek. Tercihiniz bu cihazda saklanacak.',
  ],
  Blank: [
    'No number entered. You can decide later in the app.',
    'Numara girmediniz. Paylaşım kararını daha sonra uygulamada verebilirsiniz.',
  ],
  Publish: [
    'Only FRC Team {0} will be shared with Team 4191 and listed publicly on GitHub when the app first opens.',
    'Uygulama ilk açıldığında yalnızca {0} numarası 4191 numaralı takımla paylaşılacak ve GitHub’da herkese açık olarak listelenecek.',
  ],
  Skip: [
    'No new report for Team {0}. Review your previous choice in Settings.',
    '{0} numarası için yeni istek gönderilmeyecek. Önceki tercihinize Ayarlar’dan bakabilirsiniz.',
  ],
  Copying: [
    'Preparing the application files on this computer…',
    'Uygulama dosyaları bu bilgisayarda hazırlanıyor…',
  ],
  Installing: ['Setting up the application and its shortcuts…', 'Uygulama ve kısayolları kuruluyor…'],
  Ready: [
    'Open the app to set up your PR workspace or explore the example team. You can check team number sharing in Settings.',
    'PR çalışma alanınızı kurmak veya örnek takımı incelemek için uygulamayı açın. Numara paylaşımını Ayarlar’dan kontrol edebilirsiniz.',
  ],
  SaveProblem: [
    'The app was installed, but the setup choice could not be saved. Check your Windows profile before opening the app.',
    'Uygulama kuruldu, ancak tercihiniz kaydedilemedi. Uygulamayı açmadan önce Windows profilinizi kontrol edin.',
  ],
  PathProblem: [
    'Choose an empty OpenTeamHQ folder or the current installation. Keep team files separate.',
    'Boş bir OpenTeamHQ klasörü veya mevcut kurulum konumunu seçin. Takım dosyalarınızı ayrı bir klasörde tutun.',
  ],
  Failed: [
    'Installation could not finish. Close OpenTeamHQ, check disk space and folder access, then try again.',
    'Kurulum tamamlanamadı. OpenTeamHQ’yu kapatıp boş disk alanını ve klasör izinlerini kontrol edin. Ardından tekrar deneyin.',
  ],
  OpenProblem: ['Open the app from the Start menu.', 'Uygulamayı Başlat menüsünden açın.'],
  Close: ['Close', 'Kapat'],
  Quit: ['Cancel', 'İptal'],
  Back: ['Back', 'Geri'],
  Next0: ['Agree and continue', 'Kabul et ve devam et'],
  Next1: ['Continue', 'Devam et'],
  Next2: ['Install OpenTeamHQ', 'OpenTeamHQ’yu kur'],
  Next3: ['Installing…', 'Kuruluyor…'],
  Next4: ['Launch OpenTeamHQ', 'Uygulamayı aç'],
  Return: ['Back to setup', 'Kuruluma dön'],
  Later: ['Open later', 'Daha sonra aç'],
}
export default Object.fromEntries(
  ['en', 'tr'].map((lang, index) => [
    lang,
    {
      ...Object.fromEntries(Object.entries(strings).map(([name, values]) => [name, values[index]])),
      ...Object.fromEntries(
        Object.entries(reportMessages[lang]).map(([name, body]) => ['Receipt_' + name, body]),
      ),
    },
  ]),
)
