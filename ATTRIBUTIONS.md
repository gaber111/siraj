# المصادر وحقوق النشر — سِراج

كل إجابة في «سِراج» بتيجي من مصدر مكتوب، والمستشار بيعرض اسم المصدر ورابطه مع كل رد. الملف ده بيوثّق كل مصدر داخل `kb/` وحقوقه بكلام واضح، وكمان الخطوط والأيقونات.

**الخلاصة:** كود الموقع مكتوب بالكامل لصاحب المشروع، لكن **قاعدة المعرفة** (`kb/`) فيها محتوى من مصادر مختلفة، بعضها بيسمح بإعادة النشر بشرط ذكر المصدر، وبعضها كل الحقوق محفوظة. مفيش ترخيص مفتوح بيغطي المشروع، ومفيش في المستودع أي ادعاء بغير كده.

## محتوى قاعدة المعرفة

| # | المصدر | الرابط | العدد | حقوقه بكلام واضح |
| --- | --- | --- | --- | --- |
| 1 | فتاوى الشيخ عبد العزيز بن باز | https://binbaz.org.sa | ١٧٧١٥ مستند | الموقع بيقول: «جميع الحقوق محفوظة والنقل متاح لكل مسلم بشرط ذكر المصدر» — يعني النقل مسموح بشرط ذكر المصدر، والمصدر مذكور في كل سجل وفي الواجهة. |
| 2 | التفسير الميسر (مجمع الملك فهد لطباعة المصحف الشريف)، والحزمة البرمجية من Quran-Data-JSON | https://github.com/meibassam/Quran-Data-JSON | ٦١٩٣ مستند + ١١٤ سورة (٦٢٣٦ آية) | المجمع بيوزّع منشوراته مجانًا لكنه بينشرش ترخيصًا مفتوحًا؛ الحزمة نفسها بترخيص MIT (`licenses/MIT-Quran-Data-JSON.txt`). |
| 3 | IslamicFaithQA — مركز قطر للحوسبة (QCRI) | https://huggingface.co/datasets/QCRI/IslamicFaithQA | ٣١٠١ مستند | رخصة Apache 2.0 — إعادة النشر مسموحة مع إبقاء الترخيص والإشعار (`licenses/Apache-2.0.txt` و`licenses/NOTICE.txt`). |
| 4 | Islamic Arabic Q&A — NightPrince | https://huggingface.co/datasets/NightPrince/islamic-arabic-qa | ٢٦٧٨ مستند | Apache 2.0 بحسب الناشر، لكن جزءًا من محتواه جاي من `majdelhaj/ar-qa-dataset` اللي **معلنش أي رخصة** — الجزء ده وضعه غير واضح. |
| 5 | فتاوى إسلام ويب | https://www.islamweb.net | ٩٤٤ مستند | «جميع الحقوق محفوظة © لشبكة إسلام ويب» — **مفيش تصريح بإعادة النشر**. |
| 6 | حصن المسلم (سعيد بن علي بن وهف القحطاني)، بصيغة JSON | https://github.com/rn0x/hisn_almuslim_json | ١٣٤ مستند | المستودع **مفيهوش ملف ترخيص**، يعني الوضع الافتراضي كل الحقوق محفوظة. الكتاب نفسه متاح مجانًا في نسخ مطبوعة وPDF. |
| 7 | إجابات مُحرَّرة يدويًا | — | ١٥٠ إجابة | أغلبها ملخّصات لمتون كلاسيكية (البخاري، مسلم، أبو داود، الترمذي، القرآن) وهي مادة متاحة. لكن ١٩ إجابة مصدرها دار الإفتاء المصرية (الموقع بيقول «© جميع الحقوق محفوظة»)، و٢٨ إجابة مصدرها «قاعدة أسئلة موقع زاد المسلم» اللي بترجع لكتاب منشور: «زاد المسلم الصغير: أسئلة وأجوبة» لـ د. عبد الشكور معلم. |
| 8 | `variants.json.gz` و`bank.json.gz` | — | — | مولّدة من أسئلة الطبقة المُحرَّرة (بند ٧)، فحكمها حكمه. |

## الخطوط والأيقونات

| العنصر | الرخصة | الملف |
| --- | --- | --- |
| Amiri، Amiri Quran، Aref Ruqaa، Noto Naskh Arabic، Reem Kufi، Scheherazade New | SIL Open Font License 1.1 (نص كل عائلة في `licenses/fonts/`) | `fonts/*.woff2` |
| Font Awesome Free — Fonticons, Inc. | الأيقونات CC BY 4.0، الخطوط SIL OFL 1.1، الكود MIT | `fonts/fa.css` + المجموعتين المقتطعتين |
| نص القرآن الكريم | مادة متاحة للجميع | `data.js` ونص المصحف |

## اللي محتاج قرار

- **إسلام ويب (٩٤٤ مستند)** و**حصن المسلم (١٣٤ مستند)**: مفيش تصريح بإعادة النشر.
- **١٩ إجابة** مصدرها دار الإفتاء المصرية، و**٢٨ إجابة** مصدرها كتاب «زاد المسلم الصغير».
- **الجزء الجاي من `majdelhaj/ar-qa-dataset`** داخل حزمة NightPrince: رخصته غير معلنة.
- **كود المشروع نفسه**: مفيش ملف LICENSE، والقرار قرار صاحب المشروع.

المحتوى ده بيتخدّم على الموقع الحيّ من قبل ما المستودع ده يتعمل؛ المستودع بس بيخلّيه أسهل في النسخ وإعادة التوزيع.

---

# Sources and attribution — Siraj

Every answer in Siraj carries a named source, and the advisor shows that source and its link with each reply. This file documents every source inside `kb/` with its terms in plain words, plus the fonts and icons.

**Summary:** the site's code is entirely the owner's own work, but the **knowledge base** (`kb/`) mixes content from sources that allow redistribution with attribution, sources that reserve all rights, and one dataset whose upstream terms are unstated. There is no open-source licence covering the project, and nothing in this repository claims otherwise.

| # | Source | URL | Records | Terms in plain words |
| --- | --- | --- | --- | --- |
| 1 | Fatwas of Shaykh Abd al-Aziz ibn Baz | https://binbaz.org.sa | 17,715 | The site states «جميع الحقوق محفوظة والنقل متاح لكل مسلم بشرط ذكر المصدر» — redistribution permitted on condition of citing the source, which every record and the UI do. |
| 2 | Al-Tafsir Al-Muyassar (King Fahd Complex), packaged by Quran-Data-JSON | https://github.com/meibassam/Quran-Data-JSON | 6,193 docs + 114 surahs | The Complex distributes its publications free of charge but publishes no open licence; the packaging repository is MIT (`licenses/MIT-Quran-Data-JSON.txt`). |
| 3 | IslamicFaithQA — Qatar Computing Research Institute | https://huggingface.co/datasets/QCRI/IslamicFaithQA | 3,101 | Apache 2.0 — redistribution allowed with the licence and notice kept (`licenses/Apache-2.0.txt`, `licenses/NOTICE.txt`). |
| 4 | Islamic Arabic Q&A — NightPrince | https://huggingface.co/datasets/NightPrince/islamic-arabic-qa | 2,678 | Apache 2.0 as published, but part of it derives from `majdelhaj/ar-qa-dataset`, which declares **no licence** — that portion's status is unclear. |
| 5 | IslamWeb fatwas | https://www.islamweb.net | 944 | «جميع الحقوق محفوظة © لشبكة إسلام ويب» — **no permission to republish**. |
| 6 | Hisn al-Muslim (Sa'id al-Qahtani), JSON edition | https://github.com/rn0x/hisn_almuslim_json | 134 | The repository has **no LICENSE file**, so the default is all rights reserved. The book itself circulates freely in print and PDF. |
| 7 | Hand-curated answers | — | 150 | Mostly short summaries of classical texts (Bukhari, Muslim, Abu Dawud, Tirmidhi, Qur'an), which are free to use. But 19 answers cite Dar al-Ifta al-Misriyyah (their site: «© جميع الحقوق محفوظة»), and 28 cite «قاعدة أسئلة موقع زاد المسلم», which traces to the published book «زاد المسلم الصغير» by Dr. Abd al-Shakur Mu'allim. |
| 8 | `variants.json.gz`, `bank.json.gz` | — | — | Generated from the curated questions (item 7), so they inherit its status. |

## Fonts and icons

| Item | Licence | Files |
| --- | --- | --- |
| Amiri, Amiri Quran, Aref Ruqaa, Noto Naskh Arabic, Reem Kufi, Scheherazade New | SIL Open Font License 1.1 (full text per family in `licenses/fonts/`) | `fonts/*.woff2` |
| Font Awesome Free — Fonticons, Inc. | Icons CC BY 4.0, fonts SIL OFL 1.1, code MIT | `fonts/fa.css` + the two subsets |
| Qur'an text | public domain | `data.js`, mushaf text |

## Open questions

- **IslamWeb (944) and Hisn al-Muslim (134)**: no permission to redistribute.
- **19 Dar al-Ifta-derived** and **28 book-derived** curated answers.
- **The `majdelhaj/ar-qa-dataset` portion** inside the NightPrince set: no declared licence.
- **The project's own code**: no LICENSE file yet; that is the owner's decision.

All of this content has been served by the live site since before this repository existed; the repository only makes it easier to copy and redistribute.
