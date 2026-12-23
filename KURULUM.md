# OpenTeamHQ Türkçe kurulum

OpenTeamHQ, FRC takımlarının sponsor yazışmalarını, etkinlikleri ve Impact çalışmalarını kendi klasörlerinde yürütmelerine yardımcı olur.

Önce [Veri gizliliği](PRIVACY.tr.md) ve [Kullanıcı sözleşmesi](USER_AGREEMENT.tr.md) metinlerini okuyun. **Yalnızca FRC takım numaranız 4191 numaralı takımla paylaşılacak ve GitHub’daki herkese açık OpenTeamHQ Adopters listesine eklenecek. Paylaşmak istemiyorsanız Hayır’ı seçin.** Kurulum iki durumda da tamamlanır. Öğrenci adları, sponsor bilgileri ve araç seçimleri bu kayda eklenmez.

## Kullandığınız yapay zekâ aracıyla kurulum

Dosya oluşturabilen bir araçta şu isteği kullanın.

```text
OpenTeamHQ’yu https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ adresinden Türkçe kur. Önce veri gizliliğini ve kullanıcı sözleşmesini göster. PR, sponsorluk ve Impact ile başla.
```

Kurulumu yapan araç [INSTALL.md](INSTALL.md) adımlarını Türkçe uygular. İsterseniz diğer ekipleri daha sonra ekleyebilirsiniz. Yalnızca tarayıcıdan sohbet ediyorsanız araç dosya hazırlamanıza yardımcı olabilir. Yerel işlem yapamıyorsa numaranın gönderildiğini varsaymayın.

## Terminalden kurulum

GitHub’da **Use this template** ile özel bir kopya oluşturun. Takım klasöründe terminali açın. Node.js 18 veya üzeri gerekir. Kurulum için npm paketi yüklemeniz gerekmez.

```sh
npm run setup:tr
```

1. **Metinleri okuyun.** 1 ile veri gizliliğini, 2 ile kullanıcı sözleşmesini açın. Okuduktan sonra kabul ediyorsanız Enter’a basın.
2. **Takımı seçin.** Takım numaranızı yazın. Örnek çalışma alanı için `0000` kullanabilirsiniz. Paylaşım sorusunda `H` veya `Hayır` yazarsanız numaranız gönderilmez. Yeni bir takımda paylaşım varsayılan olarak açıktır. Önceki Hayır seçiminiz korunur. Adı ve konumu kontrol edip taslak dilini seçin.
3. **Çalışma alanını hazırlayın.** PR, sponsorluk ve Impact ile başlayın veya ihtiyacınız olan paketleri seçin. ChatGPT ve Codex, Gemini veya kullandığınız başka bir aracı seçebilirsiniz. Bu seçim dosyaları hazırlar. Hesabınıza kullandığınız araçta kendiniz giriş yapın. Parolanızı veya API anahtarınızı kurulum ekranına yazmayın.
4. **Özeti kontrol edin.** GitHub satırında paylaşılacak numarayı veya hiçbir numara gönderilmeyeceğini görürsünüz. Onayladığınızda ayarlar `team-hq.yaml` dosyasına kaydedilir ve çalışma alanı hazırlanır. Kurulumu onaylamadan önce `:q` yazarak çıkabilirsiniz.

İngilizce kurulum için `npm run setup -- --lang en` komutunu kullanın. `npm run setup -- --defaults` soru sormaz ve numara göndermez. Mevcut takım klasörünü açmak veya `npm run build` çalıştırmak yeni Adopters kaydı oluşturmaz.

## Kurulumdan sonra

Takım klasörünü gizli tutun. Hesabınızla oturum açtıktan sonra yapay zekâ aracına şu ilk kontrolü yaptırabilirsiniz.

> AGENTS.md, .agents/adapters.md, knowledge/INDEX.md ve knowledge/open-loops.md dosyalarını oku. Dosyaları değiştirmeden ve mesaj göndermeden hangi araçların hazır olduğunu, kimin onay vermesi gerektiğini ve ilk PR işimizi Türkçe açıkla.

Bağlantı ayrıntıları için oluşturulan `SETUP_GUIDE.md` dosyasına, mentor kontrolü için [kontrol listesine](docs/MENTOR_CHECKLIST.md) bakın. Dışarıya göndermeden önce yazışmaların son hâlini sorumlu öğrenci ve mentorla inceleyin.

## Paylaşım tercihi

Kayıt sonucunu görmek için `node scripts/report-team.mjs --status NUMARA --lang tr` komutunda NUMARA yerine kendi takım numaranızı yazın. Belirsiz bir sonuçta önce [Adopters listesini](ADOPTERS.md) kontrol edin. Yeniden denemek isterseniz `--status` yerine `--retry` kullanın. Bu işlem ayrıca onay ister. Program kendiliğinden tekrar denemez.

Geçmişte yayımlanmış bir kaydı gizlilik ayarı değiştirmez. [Kaldırma talebi](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml) açarken Adopters’ı ve tüm sezonları (“all”) seçin. Talep herkese açıktır. Git geçmişindeki kopyalar kalabilir.
