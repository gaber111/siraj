# المصادر وحقوق النشر — سِراج

كل إجابة في «سِراج» بتيجي من مصدر مكتوب، والمستشار بيعرض اسم المصدر ورابطه مع كل رد. الملف ده بيوثّق كل مصدر داخل `kb/` وحقوقه بكلام واضح، وكمان الخطوط والأيقونات. وفي الموقع نفسه صفحة `/sources` بتعرض نفس التوثيق للزائر.

**الخلاصة:** كود الموقع مكتوب بالكامل لصاحب المشروع، لكن **قاعدة المعرفة** (`kb/`) فيها محتوى من مصادر مختلفة، بعضها بيسمح بإعادة النشر بشرط ذكر المصدر، وبعضها كل الحقوق محفوظة. مفيش ترخيص مفتوح بيغطي المشروع، ومفيش في المستودع أي ادعاء بغير كده.

## محتوى قاعدة المعرفة (الإصدار 2026-12-23.1)

| # | المصدر | الرابط | العدد | حقوقه بكلام واضح |
| --- | --- | --- | --- | --- |
| 1 | فتاوى الشيخ عبد العزيز بن باز | https://binbaz.org.sa | ١٧٧١٥ مستند | الموقع بيقول: «جميع الحقوق محفوظة والنقل متاح لكل مسلم بشرط ذكر المصدر» — يعني النقل مسموح بشرط ذكر المصدر، والمصدر مذكور في كل سجل وفي الواجهة. |
| 2 | التفسير الميسر (مجمع الملك فهد لطباعة المصحف الشريف)، والحزمة البرمجية من Quran-Data-JSON | https://github.com/meibassam/Quran-Data-JSON | ٦١٩٣ مستند + ١١٤ سورة | المجمع بيوزّع منشوراته مجانًا لكنه بينشرش ترخيصًا مفتوحًا؛ الحزمة نفسها بترخيص MIT (`licenses/MIT-Quran-Data-JSON.txt`). |
| 3 | IslamicFaithQA — مركز قطر للحوسبة (QCRI) | https://huggingface.co/datasets/QCRI/IslamicFaithQA | ٣١٠١ مستند | رخصة Apache 2.0 — إعادة النشر مسموحة مع إبقاء الترخيص والإشعار (`licenses/Apache-2.0.txt` و`licenses/NOTICE.txt`). |
| 4 | Islamic Arabic Q&A — NightPrince | https://huggingface.co/datasets/NightPrince/islamic-arabic-qa | ٢٦٧٨ مستند | Apache 2.0 بحسب الناشر، لكن جزءًا من محتواه جاي من `majdelhaj/ar-qa-dataset` اللي **معلنش أي رخصة** — الجزء ده وضعه غير واضح. |
| 5 | موسوعة الأحاديث النبوية — HadeethEnc.com | https://hadeethenc.com/ar | ٣٥٨٢ حديثًا | النص منشور كما هو. مطلوب ذكر HadeethEnc.com مع رابط الحديث، وعدم تغيير النص، والاحتفاظ برقم الإصدار (`hadeethenc-ar/2`) وتحديثه لما ينزل إصدار جديد، وعدم عرض إعلانات غير لائقة بجانب المحتوى. مسموح التنزيل والتخزين أوفلاين والاستخدام التجاري بشرط بقاء النص مجانيًا. |
| 6 | IslamHouse.com — جمعية خدمة المحتوى الإسلامي باللغات | https://islamhouse.com/ar | ٢٩٢٩ مدخلًا | مسموح التنزيل والنشر والطباعة والدمج في التطبيقات مع الحفاظ على النص وذكر المصدر. النصوص هنا فتاوى ومقالات وأبواب أذكار، وكل مدخل مربوط بصفحته الأصلية. |
| 7 | QuranEnc.com — النص العثماني وخط حفص v20 | https://quranenc.com/ar | ٦٢٣٦ آية | الخط والنص من مجمع الملك فهد لطباعة المصحف الشريف، موزّعين عبر QuranEnc. النص منشور كما هو، والخط (Hafs_20) بيُستخدم مع النص المطابق له فقط. |
| 8 | إجابات مُحرَّرة يدويًا | — | ١٥٠ إجابة | أغلبها ملخّصات لمتون كلاسيكية (البخاري، مسلم، أبو داود، الترمذي، القرآن) وهي مادة متاحة. لكن ١٩ إجابة مصدرها دار الإفتاء المصرية (الموقع بيقول «© جميع الحقوق محفوظة»)، و٢٨ إجابة مصدرها «قاعدة أسئلة موقع زاد المسلم» اللي بترجع لكتاب منشور: «زاد المسلم الصغير: أسئلة وأجوبة» لـ د. عبد الشكور معلم. |
| 9 | `variants.json.gz` و`bank.json.gz` | — | — | مولّدة من أسئلة الطبقة المُحرَّرة (بند ٨)، فحكمها حكمه. |

### اللي اتشال في إصدار 2026-12-23

- **٩٤٤ فتوى من إسلام ويب** — الموقع بيقول «جميع الحقوق محفوظة © لشبكة إسلام ويب» ومفيش تصريح بإعادة النشر، فاتشالت من القاعدة، ومكانها بقى مغطّى بفتاوى ابن باز ومقالات IslamHouse.
- **١٣٤ ذكرًا من نسخة JSON لحصن المسلم** (`rn0x/hisn_almuslim_json`) — المستودع مفيهوش ملف ترخيص، فاتشالت، ومكانها بقى مغطّى بأحاديث الأذكار من HadeethEnc ومواد الأذكار من IslamHouse.

### ملاحظات على طريقة التخزين

- كل سجل من HadeethEnc وIslamHouse فيه حقل إصدار (العنصر الخامس في السجل)، وبيتعرض مع اسم المصدر في كل إجابة، وبيظهر في `/api/sources`.
- سجل IslamHouse فيه كمان اسم صاحب النص أو معدّه (العنصر السادس) زي ما المصدر مسجّله، وعلامة «مقتطف» (العنصر السابع) للمقالات الطويلة، وبيتعرضوا في سطر المصدر مع الإجابة.
- المقالات الطويلة من IslamHouse محفوظة كمقاطع متتابعة من نفس المقال (من غير أي تغيير في الكلمات)، وكل مقطع مربوط بنفس صفحة المصدر.
- قائمة الأذكار في صفحة «أذكاري» (`data.js`) تجميع مستقل لنصوص قرآنية وأحاديث مذكورة بأرقامها، ومش جزء من `kb/`.

## الخطوط والأيقونات

| العنصر | الرخصة | الملف |
| --- | --- | --- |
| Amiri، Amiri Quran، Aref Ruqaa، Noto Naskh Arabic، Reem Kufi، Scheherazade New | SIL Open Font License 1.1 (نص كل عائلة في `licenses/fonts/`) | `fonts/*.woff2` |
| خط حفص العثماني v20 (KFGQPC) | موزّع مع النص العثماني المطابق له، ويُستخدم معه فقط | `fonts/hafs-20.woff2` + `quran/surah/*.json` و`quran/Quran_text.csv` |
| Font Awesome Free — Fonticons, Inc. | الأيقونات CC BY 4.0، الخطوط SIL OFL 1.1، الكود MIT | `fonts/fa.css` + المجموعتين المقتطعتين |
| نص القرآن الكريم | المادة متاحة للجميع؛ النسخة المستخدمة هي نص حفص العثماني من مجمع الملك فهد | `quran/` و`data.js` |

## اللي محتاج قرار

**مهم:** إضافة HadeethEnc وIslamHouse وQuranEnc في إصدار 2026-12-23 **مش بتحلّ** وضع المحتوى القديم اللي حقوقه غير واضحة، ومابتغيّرش حكمه. البنود دي لسه واقفة لوحدها:

- **١٩ إجابة** مصدرها دار الإفتاء المصرية (الموقع بيقول «© جميع الحقوق محفوظة»)، و**٢٨ إجابة** مصدرها كتاب «زاد المسلم الصغير» لـ د. عبد الشكور معلم.
- **الجزء الجاي من `majdelhaj/ar-qa-dataset`** داخل حزمة NightPrince (٢٦٧٨ مدخلًا): رخصته غير معلنة.
- **قائمة الأذكار في `data.js`** (صفحة «أذكاري»): تجميع مستقل، محتاج مراجعة حقوق منفصلة.
- **كود المشروع نفسه**: مفيش ملف LICENSE، والقرار قرار صاحب المشروع.

---

# Sources and attribution — Siraj

Every answer in Siraj carries a named source, and the advisor shows that source and its link with each reply. This file documents every source inside `kb/` with its terms in plain words, plus the fonts and icons. The site serves the same documentation at `/sources`.

**Summary:** the site's code is entirely the owner's own work, but the **knowledge base** (`kb/`) mixes content from sources that allow redistribution with attribution, sources that reserve all rights, and one dataset whose upstream terms are unstated. There is no open-source licence covering the project, and nothing in this repository claims otherwise.

| # | Source | URL | Records | Terms in plain words |
| --- | --- | --- | --- | --- |
| 1 | Fatwas of Shaykh Abd al-Aziz ibn Baz | https://binbaz.org.sa | 17,715 | The site states «جميع الحقوق محفوظة والنقل متاح لكل مسلم بشرط ذكر المصدر» — redistribution permitted on condition of citing the source, which every record and the UI do. |
| 2 | Al-Tafsir Al-Muyassar (King Fahd Complex), packaged by Quran-Data-JSON | https://github.com/meibassam/Quran-Data-JSON | 6,193 docs + 114 surahs | The Complex distributes its publications free of charge but publishes no open licence; the packaging repository is MIT (`licenses/MIT-Quran-Data-JSON.txt`). |
| 3 | IslamicFaithQA — Qatar Computing Research Institute | https://huggingface.co/datasets/QCRI/IslamicFaithQA | 3,101 | Apache 2.0 — redistribution allowed with the licence and notice kept (`licenses/Apache-2.0.txt`, `licenses/NOTICE.txt`). |
| 4 | Islamic Arabic Q&A — NightPrince | https://huggingface.co/datasets/NightPrince/islamic-arabic-qa | 2,678 | Apache 2.0 as published, but part of it derives from `majdelhaj/ar-qa-dataset`, which declares **no licence** — that portion's status is unclear. |
| 5 | HadeethEnc.com — Encyclopedia of Translated Prophetic Hadiths | https://hadeethenc.com/ar | 3,582 hadiths | Text published unaltered. Required: credit HadeethEnc.com with a link to the hadith page, keep the text unchanged, retain and update the version number (`hadeethenc-ar/2`), and show no inappropriate ads alongside. Offline storage and commercial use allowed while the content stays free. |
| 6 | IslamHouse.com — the association for Islamic content service in multiple languages | https://islamhouse.com/ar | 2,929 | Downloading, publishing, printing and integrating into apps is allowed while preserving the text and citing the source. Records are fatwas, articles and adhkar chapters, each linked to its original page. |
| 7 | QuranEnc.com — Uthmanic text and Hafs v20 font | https://quranenc.com/ar | 6,236 ayat | Font and text come from the King Fahd Glorious Quran Printing Complex, distributed via QuranEnc. Text published unaltered; the Hafs_20 font is used only with the text it matches. |
| 8 | Hand-curated answers | — | 150 | Mostly short summaries of classical texts (Bukhari, Muslim, Abu Dawud, Tirmidhi, Qur'an), which are free to use. But 19 answers cite Dar al-Ifta al-Misriyyah («© جميع الحقوق محفوظة»), and 28 cite «قاعدة أسئلة موقع زاد المسلم», which traces to the published book «زاد المسلم الصغير» by Dr. Abd al-Shakur Mu'allim. |
| 9 | `variants.json.gz`, `bank.json.gz` | — | — | Generated from the curated questions (item 8), so they inherit its status. |

### Removed in build 2026-12-23

- **944 IslamWeb fatwas** — the site reserves all rights with no permission to republish, so they were removed; the ground they covered is now served by ibn Baz fatwas and IslamHouse articles.
- **134 Hisn al-Muslim entries** from the `rn0x/hisn_almuslim_json` JSON — that repository has no licence file, so they were removed; dhikr coverage now comes from HadeethEnc hadiths and IslamHouse adhkar material.

### Storage notes

- Every HadeethEnc and IslamHouse record carries a version field (fifth element of the record). It is shown with the source name in each answer and exposed by `/api/sources`.
- Long IslamHouse articles are stored as consecutive excerpts of the same article, with no change to the wording, each linked to the same source page.
- The adhkar list on the «أذكاري» page (`data.js`) is a separate compilation of Qur'anic verses and hadiths cited by number; it is not part of `kb/`.

## Fonts and icons

| Item | Licence | Files |
| --- | --- | --- |
| Amiri, Amiri Quran, Aref Ruqaa, Noto Naskh Arabic, Reem Kufi, Scheherazade New | SIL Open Font License 1.1 (full text per family in `licenses/fonts/`) | `fonts/*.woff2` |
| Hafs v20 Uthmanic font (KFGQPC) | distributed with the matching Uthmanic text and used only with it | `fonts/hafs-20.woff2` + `quran/surah/*.json`, `quran/Quran_text.csv` |
| Font Awesome Free — Fonticons, Inc. | Icons CC BY 4.0, fonts SIL OFL 1.1, code MIT | `fonts/fa.css` + the two subsets |
| Qur'an text | the material is free to use; the shipped copy is the Hafs Uthmanic text from the King Fahd Complex | `quran/` and `data.js` |

## Open questions

**Important:** adding HadeethEnc, IslamHouse and QuranEnc in build 2026-12-23 does **not** settle the older content whose terms are unclear, and does not change its status. These items stand on their own:

- **19 Dar al-Ifta-derived** and **28 book-derived** curated answers.
- **The `majdelhaj/ar-qa-dataset` portion** inside the NightPrince set (2,678 records): no declared licence.
- **The adhkar list in `data.js`** (the «أذكاري» page): a separate compilation that needs its own rights review.
- **The project's own code**: no LICENSE file yet; that is the owner's decision.
