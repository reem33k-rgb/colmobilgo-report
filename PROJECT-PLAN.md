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
| 4 | הודעת בוקר 08:00 | מייל יומי (וואטסאפ אחרי אישור תבנית ב-Meta) | בנוי, ממתין לחיבור Outlook ב-n8n |
| 5 | חיבור Meta | הוצאה לפי קמפיין / Ad Set / מודעה, עלות לליד ולהצעה | |
| 6 | תצוגת מודעות | תיקיית קריאייטיב + תצוגה מקדימה בלחיצה | |

## החלטות (5.11.2026)
1. גישה לנתונים: **n8n**.
2. אירוח: **Cloudflare Pages** (במקום Vercel).
3. "Lead Form - Leasing - 24/07": מותג אחר, לא נכנס אוטומטית. ליד שהועבר ידנית לבעלים של הצוות ונכנס לתצוגה - נספר, ומוצג בשם **"העברה מגוטוליס"**.
4. הודעת בוקר 08:00 במייל אל: reem.kl@gotoglobal.com, marketingteam@gotoglobal.com (יתווספו עוד בהמשך).
5. מטא: יתחבר כשה-MCP יאושר ע"י מנהל הארגון. לא חוסם את שאר השלבים.
6. רשימת בעלים ו-Lead Source: Claude ינסה לשלוף את הגדרת התצוגה (FetchXML) ישירות מה-CRM.
