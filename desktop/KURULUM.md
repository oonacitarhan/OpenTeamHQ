# OpenTeamHQ Masaüstü

OpenTeamHQ, FRC takımlarının sponsor yazışmaları, Impact kanıtları ve taslak incelemeleri için geliştirilmiş bir çalışma alanıdır. Uygulama e-posta göndermez, sosyal medya paylaşımı yapmaz ve başvuru teslim etmez.

[Veri gizliliği](../PRIVACY.tr.md) · [Kullanıcı sözleşmesi](../USER_AGREEMENT.tr.md) · [English](README.md)

## Windows’ta kurulum

1. **OpenTeamHQ-Setup-0.2.1-x64.exe** dosyasını açın. Sağ üstten **Türkçe** seçeneğine geçin. Veri gizliliği ve kullanıcı sözleşmesi metinlerini çevrimdışı okuyabilirsiniz. Kabul ediyorsanız devam edin.
2. İsterseniz FRC takım numaranızı yazın. Uygulama takım adını cihazdaki dizinde arar. Daha sonra karar vermek isterseniz numarayı boş bırakın.
3. **Yalnızca FRC takım numaranız 4191 numaralı takımla paylaşılacak ve GitHub’daki herkese açık OpenTeamHQ Adopters listesine eklenecek. Paylaşmak istemiyorsanız Hayır’ı seçin.** İki seçenekte de bütün özellikleri kullanabilirsiniz.
4. Uygulama klasörünü ve paylaşım tercihinizi kontrol edip **OpenTeamHQ’yu kur** düğmesine basın. Uygulamayı açtığınızda takım dosyaları için ayrı ve erişimi sınırlı bir klasör seçin. Daha önce oluşturduğunuz bir çalışma alanı varsa **Mevcut klasörü aç** ile `team-hq.yaml` dosyasının bulunduğu klasörü seçin.

Taşınabilir sürüm için ZIP dosyasının tamamını çıkarıp **OpenTeamHQ.exe** dosyasını açın. Kurulu uygulamayla aynı kullanıcı profilini kullanır. İlk açılışta gizlilik metinlerini okuyup takımınızı kurabilir veya **Örnek takımı incele** seçeneğiyle başlayabilirsiniz.

Bu Windows x64 önizlemesi dijital imza taşımıyor. Okulunuzun uygulama kurulum kurallarını kontrol edin. Sağlanan `SHA256SUMS.txt` dosyasından indirdiğiniz kopyanın bütünlüğünü denetleyebilirsiniz.

## Paylaşım nasıl çalışır?

- İlk kez kurulan bir takımda **Evet** seçilidir. Önceden **Hayır** seçtiyseniz tercih bu cihazda korunur. Takım numarası dışında öğrenci, sponsor, hesap, konum veya taslak bilgisi kayıt isteğine eklenmez. Ağ altyapısı bağlantı bilgilerini görebilir.
- Kurulumda paylaşımı seçerseniz uygulama ilk açılışta bir kez kayıt isteği gönderir. Takımı uygulama içinde oluşturursanız kayıt isteği klasör oluşturulduktan sonra gönderilir. Numarayı yazmak, kurulumu iptal etmek, örnek takımı incelemek veya mevcut klasörü açmak yeni kayıt oluşturmaz.
- **Ayarlar → Takım numarası paylaşımı** bölümünde sonucu görebilirsiniz. Bağlantı sorunu yaşarsanız kendiliğinden tekrar denenmez. Yeniden denemeden önce [Adopters listesini](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/blob/main/ADOPTERS.md) kontrol edin.
- Daha önce yayımlanmış numarayı kaldırmak için **Kaldırma talebi** seçeneğini kullanın. GitHub formunda Adopters seçeneğini ve tüm sezonları işaretleyin. Talep herkese açıktır. Kişisel bilgi yazmayın. Eski kayıtlar Git geçmişinde kalabilir.

## İlk çalışmanız

**Takım özeti** bölümünde doğruladığınız bilgileri ve sponsor haklarını kaydedin. **Yeni taslak** ile yazmaya başlayın. Yerel kontroller için hesap gerekmez. **Yapay zekâ bağlantıları** bölümünden kendi ChatGPT, Codex veya Gemini erişiminizi seçebilirsiniz. Göndermeden önce istek metnini kontrol edin. Sağlayıcınızın kullanım sınırları ve ücretlendirmesi geçerlidir.

**Arayüz dilini** Ayarlar’dan değiştirebilirsiniz. **Taslak dili** ayrı bir seçimdir. Yeni takımda taslak dili Türkçe ise başlangıç notları Türkçe oluşturulur. Arayüz dilini değiştirmek mevcut taslakları ve kayıtları çevirmez.

Terminal veya yapay zekâ aracıyla kurulum için [Türkçe kurulum rehberini](../KURULUM.md) açın. Kaynak klasörünün kök dizininde `npm run setup:tr` komutuyla başlayabilirsiniz.
