# OpenTeamHQ Masaüstü

OpenTeamHQ, FRC takımlarının sponsor yazışmaları, Impact kanıtları ve taslak incelemeleri için geliştirilmiş bir çalışma alanıdır. Uygulama e-posta göndermez, sosyal medya paylaşımı yapmaz ve başvuru teslim etmez.

[Veri gizliliği](../PRIVACY.tr.md) · [Kullanıcı sözleşmesi](../USER_AGREEMENT.tr.md) · [English](README.md)

## Windows’ta kurulum

1. **OpenTeamHQ-Setup-0.2.1-x64.exe** dosyasını açın. Sağ üstten **Türkçe** seçeneğine geçin. Veri gizliliği ve kullanıcı sözleşmesi metinlerini çevrimdışı okuyabilirsiniz. Kabul ediyorsanız devam edin.
2. İsterseniz FRC takım numaranızı yazın. Uygulama takım adını cihazdaki dizinde arar. Daha sonra karar vermek isterseniz numarayı boş bırakın.
3. **Evet’i seçerseniz yalnızca FRC takım numaranız 4191 numaralı takımla paylaşılır ve GitHub’daki herkese açık OpenTeamHQ Adopters listesine eklenir. Varsayılan seçim Hayır’dır ve numaranız gizli kalır.** İki seçenekte de bütün özellikleri kullanabilirsiniz.
4. Uygulama klasörünü ve paylaşım tercihinizi kontrol edip **OpenTeamHQ’yu kur** düğmesine basın. Uygulamayı açtığınızda takım dosyaları için ayrı ve erişimi sınırlı bir klasör seçin. Daha önce oluşturduğunuz bir çalışma alanı varsa **Mevcut klasörü aç** ile `team-hq.yaml` dosyasının bulunduğu klasörü seçin.

Taşınabilir sürüm için ZIP dosyasının tamamını çıkarıp **OpenTeamHQ.exe** dosyasını açın. Kurulu uygulamayla aynı kullanıcı profilini kullanır. İlk açılışta gizlilik metinlerini okuyup takımınızı kurabilir veya **Örnek takımı incele** seçeneğiyle başlayabilirsiniz.

## macOS ve Linux

**macOS (Apple Silicon veya Intel):** `mac-arm64` ya da `mac-x64` ZIP dosyasını çıkarıp **OpenTeamHQ** uygulamasını Uygulamalar klasörüne taşıyın. Önizleme Apple onayından geçmediği için macOS ilk açılışı engeller. Uygulamayı bir kez açmayı deneyin, sonra **Sistem Ayarları → Gizlilik ve Güvenlik → Yine de Aç** seçeneğini kullanın. Bunu yalnızca SHA-256 değeri sürüm listesiyle aynıysa ve okulunuz izin veriyorsa yapın. Gatekeeper’ı kapatmayın.

**Linux x64:** `AppImage` dosyasına çalıştırma izni verip açın veya `tar.gz` arşivini çıkarıp `openteamhq-desktop` dosyasını çalıştırın. Bazı dağıtımlarda AppImage için FUSE 2 kitaplığı gerekir. Dağıtımınız Electron korumalı alanını engelliyorsa yöneticinizden uygulamaya izin vermesini isteyin. Uygulama `--no-sandbox` ile başlatılırsa açıklama gösterip kapanır.

Bu sistemlerde kurulum sihirbazı yoktur. Gizlilik metinleri ve paylaşım sorusu uygulamanın ilk ekranında görünür, **Hayır** seçili gelir. Gemini’yi uygulama içinden kurmak yalnızca Windows x64’te çalışır. Diğer sistemlerde **Yapay zekâ bağlantıları** Google’ın rehberini açar.

## Dosyayı doğrulama

Önizlemeler yayıncı imzası taşımıyor. Okulunuzun uygulama kurulum kurallarını kontrol edin. Sağlanan `SHA256SUMS.txt` dosyasından indirdiğiniz kopyanın bütünlüğünü denetleyebilirsiniz.

## Paylaşım nasıl çalışır?

- **Hayır** seçili gelir. Numara yalnızca **Evet** seçilirse gönderilir. Takım numarası dışında öğrenci, sponsor, hesap, konum veya taslak bilgisi kayıt isteğine eklenmez. Ağ altyapısı bağlantı bilgilerini görebilir.
- Kurulumda paylaşımı seçerseniz uygulama ilk açılışta bir kez kayıt isteği gönderir. Takımı uygulama içinde oluşturursanız kayıt isteği klasör oluşturulduktan sonra gönderilir. Numarayı yazmak, kurulumu iptal etmek, örnek takımı incelemek veya mevcut klasörü açmak yeni kayıt oluşturmaz.
- **Ayarlar → Takım numarası paylaşımı** bölümünde sonucu görebilirsiniz. Bağlantı sorunu yaşarsanız kendiliğinden tekrar denenmez. Yeniden denemeden önce [Adopters listesini](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/blob/main/ADOPTERS.md) kontrol edin.
- Daha önce yayımlanmış numarayı kaldırmak için **Kaldırma talebi** seçeneğini kullanın. GitHub formunda Adopters seçeneğini ve tüm sezonları işaretleyin. Talep herkese açıktır. Kişisel bilgi yazmayın. Eski kayıtlar Git geçmişinde kalabilir.

## İlk çalışmanız

**Takım özeti** bölümünde doğruladığınız bilgileri ve sponsor haklarını kaydedin. **Yeni taslak** ile yazmaya başlayın. Yerel kontroller için hesap gerekmez. **Yapay zekâ bağlantıları** bölümünden kendi ChatGPT, Codex veya Gemini erişiminizi seçebilirsiniz. Göndermeden önce istek metnini kontrol edin. Sağlayıcınızın kullanım sınırları ve ücretlendirmesi geçerlidir.

**Arayüz dilini** Ayarlar’dan değiştirebilirsiniz. **Taslak dili** ayrı bir seçimdir. Yeni takımda taslak dili Türkçe ise başlangıç notları Türkçe oluşturulur. Arayüz dilini değiştirmek mevcut taslakları ve kayıtları çevirmez.

Terminal veya yapay zekâ aracıyla kurulum için [Türkçe kurulum rehberini](../KURULUM.md) açın. Kaynak klasörünün kök dizininde `npm run setup:tr` komutuyla başlayabilirsiniz.
