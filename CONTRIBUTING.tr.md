# OpenTeamHQ'ya katkı

[English](CONTRIBUTING.md)

## Hızlı başlangıç

Bu repoyu fork'layın, sonra:

```sh
git clone https://github.com/<hesabınız>/OpenTeamHQ.git
cd OpenTeamHQ/desktop
npm ci
npm start
```

Node.js 24 LTS ve npm 11 kullanın. Değişikliğinizi gerçek takım verisiyle değil, **Örnek takımı incele** ile açılan uydurma takımda deneyin. Ayrıntılar [masaüstü kurulum rehberinde](desktop/KURULUM.md).

## Repo haritası

| Yol | İçerik |
| --- | --- |
| `desktop/` | Masaüstü uygulaması |
| `packs/` | Becerilerin kaynağı |
| `registry/` | Takım numarası kayıt servisi |
| `knowledge/` | Takım hafızası şablonu |

Üretilen dosyaları elle düzenlemeyin: `.agents/skills/`, `.github/skills/`, `dist/`, `AGENTS.md`, `SETUP_GUIDE.md`, `.agents/adapters.md`. Kaynağı `packs/` veya `scripts/` içinde değiştirin, ardından kök dizinde `npm run build` çalıştırın.

## Dal ve PR düzeni

- Dalınızı `preview/desktop-0.2.0` üzerinden açın, PR'ı da [oonacitarhan/OpenTeamHQ](https://github.com/oonacitarhan/OpenTeamHQ) reposunda aynı dala gönderin.
- Her PR tek konu olsun. Büyük bir özellik için önce issue açın.
- Ne değiştiğini ve nasıl denediğinizi yazın. Arayüz değiştiyse ekran görüntüsü ekleyin.

PR açmadan önce kök dizinde:

```sh
npm test
git status   # build'in değiştirdiği üretilmiş dosyaları commit edin
```

Uygulamayı değiştirdiyseniz `desktop/` içinde de:

```sh
npm run check
npx prettier --check .
```

`npm run check`, arayüz testleri sırasında uygulamayı açar. Aynı kontroller her PR'da GitHub Actions üzerinde de çalışır ([test.yml](.github/workflows/test.yml)).

## Kurallar

- Kişisel bilgi, gerçek sponsor kaydı veya anahtar commit etmeyin. Testlerde uydurma veri kullanın.
- Uygulama kendiliğinden e-posta göndermemeli, hiçbir şey yayımlamamalı.
- Yeni arayüz metni, `desktop/src/ui/tr.json` içindeki Türkçe çevirisiyle gelmeli.
- Kodu yapay zekâ yazdıysa da PR açmadan önce siz okuyup denemiş olun.

## Güvenlik ve ilk katkı

Güvenlik açığını [SECURITY.md](SECURITY.md) dosyasında anlatıldığı gibi özel yoldan bildirin. Yeni misiniz? [good first issue](https://github.com/oonacitarhan/OpenTeamHQ/labels/good%20first%20issue) etiketli işlere bakın.
