# תוכנית פרויקט: דוח CRM אוטומטי - כלמוביל Go

עודכן: 5.11.2026. מסמך חי - מתעדכן בכל שלב. רקע טכני מלא: `leads-report-handoff.md`.

## קהלים
- **סמנכ"ל**: תקציר מנהלים - 4-6 מספרים, מגמה, השוואה לתקופה קודמת, 3 תובנות.
- **מנהל שיווק**: ביצועי קמפיינים לפי שם קריא (עמודה F באקסל), פילוח פלטפורמה / קהל / חדש-ישן / Lead Source.
- **PPC**: דריל דאון קמפיין -> Ad Set -> מודעה, עלות לליד ועלות להצעה (אחרי חיבור מטא), תצוגה מקדימה של המודעה.

## ארכיטקטורה
```
Dynamics CRM ──(n8n, כל 15 דק')──> JSON מוכן (n8n Data Table / webhook)
Meta Ads API ──(n8n, כל שעה)─────┘            │
                                                ▼
GitHub (ריפו פרטי) ──> Vercel: דף דוח + API route (PIN, cookie, rate limit)
n8n Schedule 08:00 ──> מייל (ובהמשך וואטסאפ) עם לידים של אתמול
```
- **MCP הוא כלי של Claude, לא של האתר.** האתר צריך גישה משלו לנתונים - דרך n8n (שכבר מחובר ל-CRM) או דרך App Registration ב-Azure (דורש IT).
- סודות (מפתחות CRM / מטא) נשמרים רק ב-n8n וב-Environment Variables של Vercel. אף פעם לא בקוד ולא בדפדפן.
- הנתונים לא נשמרים בתוך ה-HTML - הדפדפן מקבל אותם מה-API רק אחרי PIN.

## מה נבנה (5.11.2026)
- **n8n "Colmobil Go Report - Leads Data API"** (`umqm5JSgIpw78XeB`, פעיל): `GET https://gotoglobal.app.n8n.cloud/webhook/colmobilgo-report/leads?from=YYYY-MM-DD&to=YYYY-MM-DD`, כותרת `x-report-key` (המפתח ב-`.secrets/report-api-key.txt`, לא נכנס לגיט). בלי מפתח - תשובה ריקה.
  - הפילטר הועתק 1:1 מהתצוגה "לידים ליסינגמיש- דוח כללי" (`crm/view-filter.fetchxml`), רק התאריך מוחלף בטווח לפי שעון ישראל. שאילתה לכל חודש (עד 5000 לחודש).
  - שדות לכל ליד: id, t (נוצר, UTC), c קמפיין, s Term, a Content, src, ls Lead Source, q Quote Sent, qd, st סטטוס, ct סוג לקוח, p (קוד טלפון מגובב - בלי מספר אמיתי).
  - 13 חודשים = 14,077 לידים, 3.3MB, כ-5 שניות.
- **n8n "Colmobil Go Report - Morning Leads Email 08:00"** (`C6Slcge7QaDUvhs9`, לא פעיל עדיין): לידים של אתמול מול אותו יום בשבוע שעבר, לפי קמפיין (שם מעמודה F). חסר: חיבור Outlook ב-n8n ואז Publish.
- `config/campaign-map.json` - מיפוי שמות מהאקסל (כולל "העברה מגוטוליס").
- "טלפונים שונים": מנורמל (972 -> 0), לכן יכול להיות נמוך ב-1 מספירה גולמית ב-CRM.

### הדוח (שלב 2)
- מבנה Cloudflare Pages: `public/` (index.html, app.js, styles.css, campaign-map.json, _headers), `functions/api/` (login, logout, session, leads), `functions/_lib/auth.js`.
- משתני סביבה: `REPORT_PIN`, `SESSION_SECRET`, `N8N_URL`, `N8N_KEY`, וחיבור KV בשם `RL` לנעילת ניסיונות. מקומית - `.dev.vars` (לא בגיט).
- PIN מקומי ב-`.secrets/report-pin.txt`. עוגייה חתומה ל-30 יום. 5 טעויות = נעילה ל-15 דק'.
- תכולה: טווחים (היום/אתמול/7/30/90/החודש/חודש קודם/השנה/מותאם), השוואה לתקופה קודמת או לשנה שעברה ("היום" מושווה לאתמול עד אותה שעה), סינון פלטפורמה/קהל/חדש-ישן/Lead Source, KPI, 3-4 תובנות אוטומטיות, גרף לפי שעה/יום/שבוע, פילוח פלטפורמה, טבלת קמפיין -> Ad Set -> מודעה עם מיון, Lead Source, איכות נתונים.
- התאמת שמות: מדויק -> "מכיל" בלי רווחים/קווים -> קוד קמפיין ייחודי (GO..).
- נתונים נשמרים במטמון Cloudflare ל-10 דק'; כפתור "רענון" מושך טרי. רענון אוטומטי כל 15 דק' כשהטווח כולל את היום.
- שמות שלא ממופים כרגע (להוסיף לאקסל): `GoTo_ColmobilGo_NEW_26_OA_Display_Interstitial_DV360`, `(not set)`.

### באוויר (שלב 3)
- כתובת: https://colmobilgo-report.pages.dev (פרויקט Cloudflare Pages `colmobilgo-report`, בחשבון Cloudflare של Reem33k@gmail.com).
- קוד הכניסה באוויר: `reem` (לפי בקשת המשתמש, 5.11; לא תלוי באותיות גדולות/קטנות). הקוד יכול להכיל אותיות, 4-32 תווים.
- מייל הבוקר קורא את שמות הקמפיינים מ-`https://colmobilgo-report.pages.dev/campaign-map.json` - שינוי שם נעשה רק ב-`config/campaign-map.json` + `public/campaign-map.json` ופריסה. החלפת קוד: `npx wrangler pages secret put REPORT_PIN --project-name colmobilgo-report` ואז פריסה מחדש.
- סודות באוויר: REPORT_PIN, SESSION_SECRET, N8N_KEY. `N8N_URL` ב-wrangler.toml. KV לנעילה: `RL` (`10c1e480cb194326bd432f6454b36ac1`).
- פריסה: `npm run deploy` (או `npx wrangler pages deploy public --project-name colmobilgo-report --branch main`).
- נבדק באוויר 5.11: בלי קוד 401, קוד שגוי נספר, קוד נכון עובד, 4.11 = 56, נעילה אחרי 5 טעויות עובדת, noindex פעיל.
- החלטת המשתמש 5.11: מציגים רק "לידים" (כמו ב-CRM), בלי "טלפונים שונים".

### תקציב מטא (שלב 5, 8.11.2026) ✅
- n8n "Colmobil Go Report - Meta Spend API" (`yhm6DUwPcMzIoQqZ`, פעיל): `GET .../webhook/colmobilgo-report/spend?from=&to=` עם `x-report-key`. משתמש בחיבור n8n "Facebook Graph account".
- מושך מחשבון המודעות CAR2GO (`act_757353824338300`) סכום הוצאה לכל מודעה בטווח (`time_increment=all_days`), רק קמפיינים שבשמם "Leasing". שנה שלמה = כ-3 שניות.
- באתר: `functions/api/spend.js` (מטמון 30 דק'). עלות לליד/להצעה = הוצאת מטא חלקי לידים שהפלטפורמה שלהם "מטא" (כולל לידי דפי נחיתה של קמפייני מטא). הקישור בין מטא ל-CRM: שם קמפיין (דרך המיפוי), Ad Set = gtg_term, מודעה = gtg_content.
- נבדק 8.11: 1-8.11 = ₪11,921 הוצאה, 240 לידים ממטא, ₪50 לליד - תואם לסכום הקמפיינים במטא.

### שליחת אירועים מה-CRM למטא (Conversions API) - התחלה 8.11.2026
- n8n "Colmobil Go - CRM quotes and leads to Meta (CAPI)" (`8uzoL1KvVxdXOjL5`, לא פעיל): כל 15 דק' שולף מהתצוגה לידים שקיבלו הצעת מחיר (`QuoteSent`) ולידים חדשים מהאתר/קטלוג/טופס עסקי (`Lead`), ושולח לפיקסל CAR2GO_NEW-PIXEL (`1321406434716866`). מייל/טלפון/שם מוצפנים SHA-256 בתוך n8n. `event_id` מונע כפילויות.
- 11.11: טוקן CAPI (עם Dataset Quality API, רק לפיקסל NEW) שמור ב-n8n כ-"Header Auth account" (Authorization: Bearer). ריצת ניסיון 8703: מטא קיבלה 39 אירועים (18 QuoteSent, 21 CRM_Lead ב-24 שעות). קוד בדיקה TEST84061 (ערוץ Offline) לא תואם ל-action_source system_generated, ולכן האירועים לא הוצגו ב-Test events.
- מצב נוכחי: ה-workflow לא פעיל (לא מפורסם), אבל בקוד `SEND = true`, `TEST_EVENT_CODE = 'TEST84061'`, `WINDOW_MIN = 1440`. לפני הפעלה: להחזיר WINDOW_MIN ל-45, לרוקן את קוד הבדיקה, ולעדכן את גרסת ה-API (v23 מסומנת כישנה).
- 11.11 (המשך): קמפיין הניסיון שנבחר: `KLG_GoTo_Conversion_LP_All_Leasing-FL-B2C_GO05D09B07B03A` (המרות לאתר, Ad Sets פעילים RMKT + LAL 2% NEW, פיקסל NEW, אופטימיזציה היום ל-B2C-Submit_lead_form: 211 החודש לפי מטא). האירועים שונו ל-`action_source: website` + `event_source_url: https://www.colmobilgo.co.il/`. ריצה 8710 עם קוד Website ‏TEST37626: מטא קיבלה 40 אירועים בלי אזהרות. (קמפיין ה-Lead-ads נבדק ונפסל לניסיון: 39 לידים במטא = 39 בתצוגה; ה-CRM לא שומר leadgen_id; כל ליד מטפסי פייסבוק נוצר פעמיים ב-CRM, אחד מסומן Duplicate Lead.)
- ✅ 11.11 14:19: **באוויר.** ה-workflow מפורסם ורץ כל 15 דק' (חלון 45 דק', בלי קוד בדיקה, אירועי אתר). ריצה 8711: מטא קיבלה 3 אירועים חיים. נוספה התראת תקלה ב-Gmail. גרסת API עדיין v23 (מטא מסמנת כישנה, עובד) - לעדכן בהמשך.
- 12.11 בדיקה: 80 ריצות מאז 11.11 14:19, כולן הצליחו, אין שגיאות ממטא. במטא (שרת, מאז 11.11): CRM_Lead ‏58, QuoteSent ‏42. EMQ: ‏CRM_Lead 6.6, ‏QuoteSent 6.5 (מייל/טלפון/external_id ~100%, שם משפחה 58-69%). בדיקה הבאה 15.11.
- 16.11 בדיקה: 461/461 ריצות הצליחו (אין חסרות). במטא (שרת, מאז 11.11): CRM_Lead ‏377 (~80 ביום), QuoteSent ‏144 (רק בימי עבודה). EMQ ירד ל-6.3 בשניהם (שם משפחה 31-50%). עדיין אין Custom Conversions ל-2 האירועים. ממתין לאישור המשתמש ליצירתם.
- 18.11: נוצרו Custom Conversions: "CRM - ליד אמיתי" (`1628170762323227`, LEAD, CRM_Lead + event_source contains crm, כבר נורה) ו-"CRM - הצעת מחיר" (`1688580322797599`, SUBMIT_APPLICATION, QuoteSent). נתוני 1-17.11 ל-LP_All: ₪6,539, מטא 295 לידים (₪22), CRM 41 (₪159), 9 הצעות (₪727). טסט מתוכנן: LP_All עובר לאופטימיזציה ל-CRM_Lead, בדיקה 26.11, סיכום 30.11. ממתין לאישור סמנכ"לית שיווק ומנהלת קמפיינים (מייל נשלח ידנית). אחר כך: Lead-ads B2C הישן ל-QuoteSent (צריך שדה Facebook Lead ID ב-CRM). B2B לא נוגעים (יציב).
- ⚠️ 18.11: ב-Lead-ads All B2C הישן נוספו Ad Sets ‏ADV-NEW / INTERSET-NEW / RMKT-NEW עם Conversion leads על CRM_Lead מהפיקסל. אבל CRM_Lead לא נשלח ללידים מטפסי פייסבוק, ולכן ה-Ad Sets האלה לא מקבלים אות. לעדכן את מנהלת הקמפיינים.
- הבא (בעוד 3-5 ימים): ליצור Custom Conversions ל-CRM_Lead ול-QuoteSent, להוסיף אותם כעמודות ב-Ads Manager, לבדוק Event Match Quality ב-Overview, ולבחור אילו קמפיינים לאתר יעברו ליעד החדש. השליחה היא לכל הפיקסל, אז כל קמפייני האתר "אוספים" בבת אחת.
- החלטת המשתמש: מתחילים בקמפיין אחד בלבד, אופטימיזציה ל-CRM_Lead ואחר כך ל-QuoteSent. שלב הבא: לבחור את הקמפיין, ולפי הסוג שלו (טופס פייסבוק או אתר) לקבוע action_source ו-lead_id.
- ממצאים 8.11: אירוע הקטלוג B2C-Submit_lead_form נספר פי 4-5 מהלידים; NEW המרות לאתר מבצע אופטימיזציה ל-Combined (90% מהקטלוג); האירוע של colmobilgo.co.il תקין. 40% מלידי הקטלוג מגיעים בלי קמפיין (UTM לא נשמר).

## אבטחה
- PIN בן 4 ספרות, נבדק בצד השרת, cookie חתום httpOnly ל-30 יום.
- נעילה אחרי 5 ניסיונות שגויים (אחרת 4 ספרות נפרצות בדקות).
- `noindex`, ריפו פרטי, אין נתוני לקוח מזהים בדוח (רק ספירות).
- שדרוג אפשרי בהמשך: Cloudflare Access עם קוד למייל הארגוני.

## מיפוי שמות קמפיינים
- מקור: `שמות קמפיינים ושמות מודעות עם קבצים.xlsx`, גיליון CAMPAING. עמודה A = שם ב-CRM, F = שם בדוח, C/D/E = חדש-ישן / קהל / פלטפורמה.
- התאמה "מכיל" אחרי ניקוי תו LRM. שם שלא נמצא -> מוצג כמו שהוא עם תגית "לא ממופה".
- לבדוק באקסל: `KLG_ColmobilGo_GoTo_Search_Brand...` מסומן "מטא" אבל זה גוגל חיפוש. שורה "תש" ריקה. גיליון המודעות עוד לא מולא.

## שלבים
| # | שלב | תוצר | סטטוס |
|---|---|---|---|
| 0 | החלטות פתוחות (למטה) | רשימה סגורה | ✅ 5.11 |
| 1 | שכבת נתונים ב-n8n | Workflow שמחזיר JSON של לידים מסוננים, תואם למספר ב-CRM | ✅ 5.11 - אומת: 4.11 = 56 |
| 2 | דף דוח מקומי | HTML עם 3 חלקים, חיתוך זמן והשוואות, על נתונים אמיתיים | ✅ 5.11 - רץ מקומית (`npm run dev`, פורט 8788) |
| 3 | GitHub + Cloudflare Pages + PIN | כתובת פרטית עובדת, רענון אוטומטי | ✅ Cloudflare 5.11 - https://colmobilgo-report.pages.dev · GitHub ממתין |
| 4 | הודעת בוקר 08:00 | מייל יומי (וואטסאפ אחרי אישור תבנית ב-Meta) | 8.11: פעיל, אבל מיילים מ-Gmail נחסמים ב-M365 - ממתין לאישור אדמין ל-Outlook (ראה למטה) |
| 2.1 | תיקונים 5.11 | הוסרו: פלטפורמה, Lead Source, איכות נתונים, פילטר Lead Source. נוסף: "ביצועי מודעות" (כל מודעה בשורה), והתראה אדומה על לידי מטא בלי שם מודעה מ-5.11 17:00 והלאה | ✅ באוויר |
| 5 | חיבור Meta | הוצאה לפי קמפיין / Ad Set / מודעה, עלות לליד ולהצעה | |
| 6 | תצוגת מודעות | תיקיית קריאייטיב + תצוגה מקדימה בלחיצה | |

## מייל הבוקר - מצב 8.11.2026
- תוכן (לפי בקשת המשתמש): רק "בוקר טוב" + מספר לידים של אתמול, ביום ראשון שישי+שבת (סה"כ + שני ריבועים). בלי השוואות, בלי קמפיינים, בלי לינק. עיצוב בצבעי המותג.
- כותרת בעברית בלבד כדי שלא תתהפך: `כלמוביל גו · N לידים אתמול` / `... בסוף השבוע`. (Go לועזי ליד מספר הפך את הכותרת.)
- Gmail (car2go.2018@gmail.com) מחובר ושולח, אבל M365 של החברה חוסם/מסגר את המיילים (הראשונים הגיעו לזבל, האחרון לא הגיע בכלל).
- בטיוטה (לא מפורסם): נוסף "Send Email (Outlook)" ו-Gmail כובה. חסר: אישור אדמין ב-Microsoft לאפליקציית n8n -> חיבור marketingteam@gotoglobal.com -> Publish -> ניסיון.
- הגרסה המפורסמת עדיין שולחת מ-Gmail (תיחסם כנראה) עד שיפורסם.

- עדכון 8.11 (ערב): Outlook עדיין ללא הרשאה, לכן המייל נשלח מ-Gmail (Gmail פעיל, Outlook כבוי בגרסה המפורסמת). המיילים נוחתים בזבל - צריך לסמן "לא זבל" ב-Outlook. נמענים קבועים: reem.kl@, marketingteam@, dana.r@gotoglobal.com. נשלח טסט (סופ"ש: 97 לידים) גם לדנה. **שעת השליחה שונתה ל-10:30 (שעון ישראל), כל יום** - ה-Workflow נקרא כעת "Morning Leads Email 10:30".

- עדכון 10.11: ב-10:30 הדוח נכשל בגלל כשל התחברות זמני ל-CRM. נוספו ניסיונות חוזרים (5) ב-Workflow של המייל וב-Leads Data API. נוצר Workflow "Failure Alert" (`ciDITgO9cCrgMtaH`, ידני) ומשימה מתוזמנת של Claude "colmobilgo-report-watchdog" שרצה כל יום סביב 11:00: בודקת, מתקנת, ורק אם לא הצליחה שולחת התראה ל-reem.kl@ ול-marketingteam@. רצה רק כשאפליקציית Claude פתוחה.

## פתוח
1. אישור אדמין ל-n8n ב-Microsoft + חיבור Outlook (ראה למעלה).
2. מיפוי קמפיינים לא ממופים: KLG_GoTo_HR_GO03A09E07B03A, KLG_GoTo_Lead-ads_GoToLeas_GO07E09E07B03A, KLG GoTo Conversion Lead-ads All Leasing-FL-B2C t1039GO02B09E07B03A, GoTo_ColmobilGo_NEW_26_IDX_Preroll_NETWORK.
3. שיפורים בדוח (המשתמש רוצה לעבוד עליו).
4. תיקיית קבצי מודעות (שם קובץ = שם המודעה במטא) -> תצוגה מקדימה במעבר עכבר / לחיצה בטבלת "ביצועי מודעות".
- GitHub: https://github.com/reem33k-rgb/colmobilgo-report (פרטי).

## החלטות (5.11.2026)
1. גישה לנתונים: **n8n**.
2. אירוח: **Cloudflare Pages** (במקום Vercel).
3. "Lead Form - Leasing - 24/07": מותג אחר, לא נכנס אוטומטית. ליד שהועבר ידנית לבעלים של הצוות ונכנס לתצוגה - נספר, ומוצג בשם **"העברה מגוטוליס"**.
4. הודעת בוקר 08:00 במייל אל: reem.kl@gotoglobal.com, marketingteam@gotoglobal.com (יתווספו עוד בהמשך).
5. מטא: יתחבר כשה-MCP יאושר ע"י מנהל הארגון. לא חוסם את שאר השלבים.
6. רשימת בעלים ו-Lead Source: Claude ינסה לשלוף את הגדרת התצוגה (FetchXML) ישירות מה-CRM.
