# سِـــــراج — رفيق المسلم

موقع عربي (RTL) بيرافقك في يومك: مواقيت الصلاة، وإمساكية رمضان، وورد القرآن مع التفسير، والأذكار والسبحة، ومستشار إسلامي بيجيب الإجابة بمصدرها.

**الموقع:** https://siraj-muslim.pages.dev

<p align="center">
  <img src="docs/screenshots/home-phone.png" alt="الصفحة الرئيسية على الموبايل" width="320">
</p>

---

## بالعربية

### الفكرة

سِـــــراج بيتصرف لوحده حسب اليوم: في الأيام العادية بيبقى رفيق صلاة عادي — مواقيت اليوم الحقيقي لمدينة القاهرة، وعدّاد تنازلي للمغرب أو الصلاة الجاية، وكل صلاة ليها عدّادها. أول ما يدخل رمضان بيتحول لوضع رمضان كامل: إمساكية الشهر، الإمساك والإفطار، دعاء الإفطار، وعدّاد رمضان، وبانر العيد — من غير ما حد يظبط أي إعداد، وكل حاجة بترجع تتخفي بعد رمضان.

### المميزات

- **مواقيت الصلاة:** مواقيت اليوم من تقويم الشهر (طريقة الهيئة المصرية العامة للمساحة) مع عدّاد تنازلي لكل صلاة، وحساب محلي احتياطي بيشتغل لو الشبكة وقعت، وتخزين على الجهاز.
- **وضع رمضان تلقائي:** إمساكية الشهر كامل (٢٩/٣٠ يوم) بأرقام عربية، مع تصدير PDF/طباعة، ومشاركة كصورة، وإضافة للتقويم (ICS)، وتنبيه الإمساك والإفطار.
- **قرآني:** آية اليوم بتفسيرها الميسر، وورد يومي، وملاحظات بتتحفظ على جهازك.
- **المصحف:** ١١٤ سورة نص عثماني، فهرس بحث، قرّاء متعددون، وتفسير لكل آية.
- **أذكاري:** أذكار الصباح والمساء والنوم، سبحة إلكترونية بهدف يومي، ومساحة ذكر ودعاء للمتوفى.
- **المستشار الإسلامي:** بحث محلي على قاعدة من **٣٠٧٦٥** مستند (فتاوى ابن باز وإسلام ويب والتفسير الميسر وحصن المسلم وقواعد فتاوى) + **١٥٠** إجابة مُحرَّرة يدويًا، بيرجع الإجابة ومعاها المصدر ورابطه، وبيفهم العامية المصرية وبيتحمّل الأخطاء الإملائية.
- **تجربة استخدام:** واجهة عربية RTL، خطوط عربية مستضافة محليًا (٦ عائلات)، ٣ مظاهر (ليلي/نهاري/قراءة)، PWA بيعمل تثبيت، وإشعارات Web Push لمواقيت الصلاة.

### التقنيات

| الطبقة | المستخدم |
| --- | --- |
| الواجهة | HTML + CSS + JavaScript خالص، بدون أي framework |
| الاستضافة | Cloudflare Pages (direct upload) |
| الخادم | `_worker.js` — Pages worker بوضع advanced: `/api/ask` و `/api/health` وتمرير الأصول |
| المستشار | محرك بحث محلي (تطبيع عربي + جذور + مرادفات + تصحيح إملائي) على قاعدة مضغوطة |
| المواقيت | واجهة Aladhan (طريقة الهيئة المصرية) + حساب شمسي محلي احتياطي + `Intl` لتقويم أم القرى |
| التخزين | `localStorage` للورد والملاحظات والسبحة والإعدادات |

### هيكل المشروع

```
.
├── index.html               # كل الشاشات في صفحة واحدة (SPA بدون router خارجي)
├── app.js                   # منطق الموقع: المواقيت، الوضع (يوم عادي/رمضان)، القرآن، الأذكار
├── data.js                  # البيانات الثابتة: المدن، القرّاء، الأدعية، الأذكار، محتوى رمضان
├── styles.css               # التصميم الكامل (٣ مظاهر + RTL)
├── advisor.js               # واجهة الشات (بترسم ردود /api/ask)
├── _worker.js               # Pages worker: /api/ask، /api/health، الأصول
├── sw.js                    # Service worker لإشعارات Web Push
├── push-client.js           # تسجيل الإشعارات
├── push-prompt.js           # كارت تفعيل الإشعارات
├── salawat-notifier.js      # تذكير الصلاة على النبي ﷺ
├── manifest.webmanifest     # بيانات تطبيق الويب (PWA)
├── fonts/                   # الخطوط العربية والأيقونات مستضافة محليًا (woff2)
├── kb/                      # قاعدة معرفة المستشار (مضغوطة كما تُخدَم)
│   ├── docs/                #   ٣٠٧٦٥ مستند: [سؤال، جواب، مصدر، رابط]
│   ├── idx/                 #   فهرس البحث (٢٥٦ شارد)
│   ├── tafsir/              #   تفسير ١١٤ سورة
│   ├── curated.json.gz      #   ١٥٠ إجابة مُحرَّرة
│   ├── variants.json.gz     #   صيغ بديلة للأسئلة
│   ├── bank.json.gz         #   بنك أسئلة بالعامية المصرية
│   └── meta.json.gz         #   إحصاءات الفهرس
├── docs/screenshots/        # صور حقيقية من الموقع
├── licenses/                # نصوص تراخيص المصادر والخطوط + إشعارات الإسناد
├── ATTRIBUTIONS.md          # كل مصدر في kb/ وحقوقه بكلام واضح
└── README.md
```

### التشغيل محليًا

الموقع كله ملفات ثابتة، لكن `/api/ask` محتاج الـ worker. أسهل طريقة تشغيل كامل:

```bash
npx wrangler pages dev . --port 8788
```

أو للواجهة فقط (من غير المستشار):

```bash
python3 -m http.server 8080
```

### متغيرات البيئة

الموقع مفيش له أي متغيرات وقت التشغيل — كل الإعدادات جوه الملفات. للنشر من الـ CLI بس:

| المتغير | الوصف | مثال |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | توكن بحساب عنده صلاحية النشر على Pages | `your-cloudflare-api-token` |
| `CLOUDFLARE_ACCOUNT_ID` | معرّف حساب Cloudflare | `your-account-id` |
| `CLOUDFLARE_PAGES_PROJECT` | اسم مشروع Pages | `siraj-muslim` |

### النشر

1. ارفع محتويات المجلد كما هي (رفع مباشر) — `_worker.js` لازم يكون في جذر الرفع.
2. ملفات `kb/**` تفضل مضغوطة وبأسماء `.gz` زي ما هي، و`/kb/` لازم يترد عليها كـ `application/gzip`.
3. بعد النشر اتأكد من `GET /api/health` إنه راجع `n = 30765` و `shards = 256`، وابعت سؤال لـ `POST /api/ask` وشوف إن الرد فيه `src` (المصدر).

### المصادر وحقوق النشر

محتوى قاعدة المعرفة (`kb/`) متجمّع من مصادر مختلفة، وكل مصدر مذكور بحقوقه بكلام واضح في [ATTRIBUTIONS.md](ATTRIBUTIONS.md). نصوص التراخيص اللي لازم ترفق مع إعادة التوزيع موجودة في `licenses/` (Apache 2.0 + ملف الإشعار، MIT لحزمة التفسير، ونص OFL لكل عائلة خطوط). **المشروع نفسه مش منشور تحت ترخيص مفتوح.**

---

## English

**سِـــــراج (Siraj)** is an Arabic-first (RTL) web app that acts as a daily Muslim companion: real prayer times for Cairo with a live countdown per prayer, a full Ramadan imsakiya, Qur'an reading with tafsir, adhkar and a digital tasbih, a memorial dhikr page, and an Islamic advisor that answers with a cited source.

**Live:** https://siraj-muslim.pages.dev

<p align="center">
  <img src="docs/screenshots/home-desktop.png" alt="Home screen on desktop">
</p>

### How it behaves

The site decides its own mode from the date. On an ordinary day it is a plain prayer companion: today's real times, a ring countdown to the next prayer, and a countdown on every prayer tile. When Ramadan begins it switches by itself to the full Ramadan experience — month imsakiya, imsak/iftar, iftar dua, Ramadan countdown and the Eid banner — and hides all of it again afterwards. Nothing has to be toggled, and the Ramadan window is refreshed from the calendar each Hijri year.

### Features

- **Prayer times** — today's times from the month calendar (Egyptian General Authority method), a countdown per prayer, a local solar fallback if the network fails, and on-device caching.
- **Automatic Ramadan mode** — full month imsakiya with PDF/print export, image sharing, ICS export, imsak and iftar alerts.
- **Qur'an** — verse of the day with tafsir, daily wird, per-surah reader with multiple reciters, and on-device notes.
- **Adhkar & tasbih** — morning/evening/sleep adhkar, a daily tasbih goal, and a memorial dhikr page.
- **Islamic advisor** — local retrieval over **30,765** documents (Ibn Baz, IslamWeb, Al-Tafsir Al-Muyassar, Hisn al-Muslim, fatwa corpora) plus **150** hand-curated answers. Every answer carries its source and link. Understands Egyptian dialect and tolerates typos.
- **Craft** — RTL UI, six self-hosted Arabic font families, three themes, installable PWA, Web Push notifications for prayer times.

### Stack

Plain HTML/CSS/JS with no framework, hosted on Cloudflare Pages with an advanced-mode `_worker.js` that serves `/api/ask`, `/api/health` and the static assets. Prayer times come from the Aladhan API (Egyptian method) with a local solar calculation as fallback; the advisor is a custom local search engine (Arabic normalisation, stemming, synonyms, edit-distance expansion) over a gzipped corpus shipped with the site.

### Run locally

```bash
npx wrangler pages dev . --port 8788   # full app, including /api/ask
python3 -m http.server 8080            # static UI only
```

### Environment variables

None are required at runtime. Only CI/CLI deployment uses:

| Variable | Purpose | Example |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Token allowed to deploy Pages | `your-cloudflare-api-token` |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account id | `your-account-id` |
| `CLOUDFLARE_PAGES_PROJECT` | Pages project name | `siraj-muslim` |

### Deployment notes

Upload the folder contents directly (no build step). `_worker.js` must sit at the root of the upload, `kb/**` must stay gzipped with its `.gz` names and be served as `application/gzip`. After deploying, check `GET /api/health` returns `n = 30765` and `shards = 256`, and that `POST /api/ask` answers with a `src` part.

### Sources and licensing

The knowledge base in `kb/` is assembled from several sources, each listed with its terms in plain words in [ATTRIBUTIONS.md](ATTRIBUTIONS.md). The licence texts that must travel with any redistribution are in `licenses/` (Apache 2.0 plus the NOTICE file, MIT for the tafsir packaging, and the OFL text for every font family). **The project itself is not published under an open-source licence.**

---

## Author

**Ahmed Gaber** — Computer Science student at Mansoura University, founder of **Nexora**.

- GitHub: [github.com/gaber111](https://github.com/gaber111)
- Email: [ahmed.kh.gaber111@gmail.com](mailto:ahmed.kh.gaber111@gmail.com)

---

<sub>Developed by Ahmed Gaber — Gaber Group Agency</sub>
