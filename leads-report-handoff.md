# תיעוד: לידים, אינטגרציות ודוח מנהלים (מותג GoTo / Colmobil Go - ישראל)

עודכן: 5.11.2026. נכתב כדי שמי שלוקח את הפעילות (אדם או Claude) יוכל להמשיך בלי להתחיל מאפס.
אין בקובץ סיסמאות, מפתחות או פרטי לקוחות. מה שמסומן **[השערה]** לא אומת.

---

## 1. המטרה

דוח מנהלים אוטומטי ו"לייב" על לידים מ-Dynamics 365 CRM:
- כמה לידים הגיעו, מכל קמפיין, כולל לידים בלי קמפיין.
- מדד האיכות: **Quote Sent** (שדה `gtg_quotesent`). Yes = ליד איכותי, No = לא הבין את המסר.
- בשלוש רמות, בנפרד: **קמפיין**, **Ad Set** (שדה Term), **מודעה** (שדה Content).
- חיתוך לפי זמן. בהמשך: חיבור Meta לניצול תקציב.
- המספרים בדוח חייבים להתאים למה שאנשי המכירות רואים בתצוגה ב-CRM.

---

## 2. מה נחשב "ליד של המותג" (התצוגה ב-CRM)

כל ליד נכנס ל-All Leads, ומשם מתחלק לתצוגות לפי פילטרים. התצוגה של המותג הזה (שוחזרה מצילומי מסך) היא AND של:

1. Created On (חיתוך זמן: "החודש" בתצוגה).
2. Campaign **לא מכיל** `WhatsApp Leasing`.
3. אחד מהבאים (OR):
   - Customer Type = Business **וגם** Business Unit = Israel **וגם** Continue reg link ריק.
   - Catalog Type קיים **וגם** Business Unit = Israel.
   - Lead Source שווה אחד מ: WhatsApp b2b, B2B Business, phone, Incoming call, Web Business Rent, Web Business Flex, Facebook, Web-Flex, MINISTIE-COLMOBIL-GO-NEW (ייתכן שהרשימה ארוכה יותר, היא נחתכה בצילום).
   - Lead Source = Registration form **וגם** Registration Source = Flex Lease web / Flex Lease mobile.
4. Owner שווה: Sales team(IL), # Autotel CRM Website, עדן ג. (= Eden Gomri), נדב ב., Uri Hais, Atid Golan, Noy Degani (**[השערה]** שרשימת הבעלים נחתכה אחרי Noy Degani).
5. Lead Source **לא שווה** Web Business Sharing, Web Private Rent, Web Private Sharing (ואולי עוד).
6. Status Reason **לא שווה** Duplicate Lead, Test/ Tech.
7. Email לא מכיל `gotoglobal`.

**בעלים מחלקה אחרת (מחוץ לדוח, לפי החלטת המשתמש):** Ofira Cohai, Inbar Hidana, Yehonatan Tzfira, Mark Mounayer.

### אימות
- 4.11: שחזור = 56 לידים, קובץ הייצוא של המשתמש = 57 (ההפרש: ליד אחד שסומן Duplicate אחרי הייצוא). כל 56 האחרים זהים ליד-מול-ליד.
- 5.11 (עד ~15:40): שחזור = 42, המשתמש ראה 42 ב-CRM.
- **ספירה:** "לידים" = שורות. "טלפונים שונים" = מספרי טלפון ייחודיים (אדם אחד שמילא כמה טפסים נספר פעם אחת). מדווחים גם וגם.

---

## 3. שדות חשובים ב-Lead (API: `https://goto.crm4.dynamics.com/api/data/v9.2/leads`)

| משמעות | שדה |
|---|---|
| שם קמפיין (מטא) / שם טופס | `gtg_campaign` |
| שם מודעה (Ad name) | `gtg_content` |
| Ad Set | `gtg_term` |
| מקור (טקסט) | `gtg_source` |
| Lead Source (בחירה) | `c2g_leadsourcename` |
| Customer Type | `c2g_membertypecode` (1 = Private, 2 = Business) |
| Business Unit | `_c2g_businessunit_value` (Israel = `eb8212a1-c820-ea11-a810-000d3a2d5883`) |
| Registration Source | `new_registrationsource` |
| קישור המשך הרשמה | `new_continuereglink` |
| Catalog Type | `gtg_catalogtype` |
| Quote Sent | `gtg_quotesent` (Yes/No) |
| תאריך הצעת מחיר | `gtg_quotedate` |
| סטטוס | `statuscode` / `statecode` |
| בעלים | `_ownerid_value` |
| נוצר על ידי | `_createdby_value` |
| ליד מקורי (קשר כפילויות) | `_c2g_originalleadid_value` |
| מספר ליד AMT | `cr58b_amtleadnumber` |

**ערכי Lead Source (`c2g_leadsourcename`):** Facebook 100000005, Registration form 600920005, phone 600920004, Colmobil 962940006, WhatsApp b2b 962940007, WhatsApp b2c 962940008, B2B Business 600920013, Partnership 100000010, MINISTIE-COLMOBIL-GO-NEW 0.

**סטטוסים (`statuscode`) שנראו:** New 1, Contacted 100000000, Qualified 3, Unresponsive 5, **Duplicate Lead 100000017**, Service No Longer Required 600920033, Pricing 600920036, Vehicle type 962940005, Want Buy a Car 962940008, New Driver 600920030.

**אזור זמן:** ה-API מחזיר UTC. ישראל כרגע UTC+2 (אחרי 25.10.2026), ובקיץ UTC+3. יום 4.11 לפי ישראל = `2026-11-03T22:00:00Z` עד `2026-11-04T22:00:00Z`.

---

## 4. איך לידים מגיעים ל-CRM

### מקורות ומי יוצר אותם ("נוצר על ידי")
| יוצר | מה זה |
|---|---|
| **Marketing Team #** | n8n (לידי פייסבוק Lead Ads) |
| **Ziv Menahemof** | Zapier (לידי פייסבוק Lead Ads, ועוד: WhatsApp, B2B Business) |
| # API User 1 / 2 | אפליקציה / טופס הרשמה (Registration form, phone, Colmobil) |
| # Autotel CRM Website | דפי נחיתה (MINISTIE-COLMOBIL-GO-NEW, קמפיינים LP) |
| # Bizaid | תהליך אוטומטי שמסמן כפילויות (ראה למטה) |

### Zapier (פייסבוק Lead Ads -> CRM)
- יוצר ליד עם **שם הטופס** כשם קמפיין (למשל `ColmobilGo_B2C_LeadForm_Launch`, `Lead Form - Leasing - 24/07`), **בלי Content ובלי Term**.
- בכמה Zaps יש **דיילי** (3 דקות, שונה ל-4 דקות בקמפיין ColmobilGo) כדי ש-n8n יגיע ראשון.
- אין לי גישה לעריכת הזאפים עצמם דרך ה-MCP (רשימת ה-Workflows שחזרה ריקה). חיבורי Facebook Lead Ads בזאפייר: 4 חשבונות + חשבון Business אחד.

### n8n (פייסבוק Lead Ads -> CRM)
- Workflow: **"Facebook Leads -> Dynamics CRM"**, מזהה `NMCyWWru6YZcbpXK`, פעיל. כתובת ה-Webhook: `https://gotoglobal.app.n8n.cloud/webhook/gotodigital_facebook_leads`.
- זרימה: Webhook -> Fetch Lead Data (Graph API) -> Switch1 (לפי `campaign_name`) -> Edit Fields -> Create Lead in Dynamics CRM.
- **מיפוי ב-Edit Fields:** `gtg_campaign = campaign_name` (שם ארוך של מטא), `gtg_content = ad_name`, `gtg_term = adset_name`, `gtg_source = facebook`, `c2g_leadsourcename = 100000005`, Business Unit = Israel, בעלים = צוות (team ID `1f10f64a-7099-e811-8125-5065f38ba241`).
- יש גם Workflow "Webhook Validation From Meta" (`Qsg4b4DNtjCZ3Kxb`).
- **שים לב:** לשמות קמפיין של מטא יש **תו מוסתר (LRM, `‎`)** בתחילת השם. התנאים ב-Switch משתמשים ב-"contains".

### Switch1 - ניתוב לפי קמפיין
| יציאה | תנאי | מצב |
|---|---|---|
| 1 | contains `KLG_GoTo_Conversions_Lead-ads_Leasing-FL-B2B_GO05E09E07B03A` | מחובר |
| 2 | contains `KLG_GoTo_Conversion_Lead-ads_All_Leasing-FL-B2C_GO05D09E07B03A` | מחובר |
| 3 | contains `KLG_ColmobilGo_NEW_26_Conversions_Lead-ads_Leasing_B2C_GO05D09E07B03A` | **חוברה ב-5.11** (קודם לא הייתה מחוברת, לידים נעצרו) |
| 4 | campaign_name ריק | **חוברה ב-5.11** |
| Fallback ("Uncatched Lead", שונה ידנית לשם `KLG_ColmobilGo_NEW_26_Traffic`) | כל השאר | **חוברה ב-5.11** (המשתמש אישר שהכול אותו מותג) |

שינויים שפורסמו ב-5.11: גרסאות `69c92355-03aa-441d-8510-ce2a26fe6796`, `ad958456-f46c-4550-b5a7-c1fae2907479`. לא נוסף כלל ל-`GO02B09E07B03A` (הוא עובר כעת דרך ה-Fallback).

### תהליך כפילויות ב-CRM (Bizaid) [השערה]
כשנוצרים שני לידים עם אותו טלפון, ה-CRM מסמן את **המוקדם** (n8n) כ-**Duplicate Lead** שניות אחרי שהשני (Zapier) נוצר, ונראה שהוא **מעתיק קמפיין, Content ו-Term** מהליד המקורי אל הליד הפעיל. עדות: ליד בדיקה שנשלח ל-CRM עם Content וקמפיין חזר בלי Content, עם קמפיין אחר, וקשור לליד ישן (`originalleadid`). לכן ליד שנוצר רק בזאפייר, בלי תאום מ-n8n, נשאר בלי Content ו-Term.

---

## 5. מה לא נפתר

- **בדיקת הטופס `ColmobilGo_B2C_LeadForm_Launch`:** לפי הקמפיינרים הוא מחובר רק לקמפיין `KLG_ColmobilGo_NEW_26_Conversions...`. ליד אמיתי אחד (5.11, 14:51) עבר דרך n8n ויצא עם Content ו-Term. לא נראו עדיין לידים נוספים אחרי השינוי.
- **הטופס "Lead Form - Leasing - 24/07"** שייך לדברי המשתמש לפעילות/מותג אחר, והוחרג בינתיים מהדוח. צריך החלטה סופית.
- **לא ברור:** למה בבדיקה מוקדמת לא נראו ריצות n8n בזמן שני לידים של זאפייר (05:52 ו-07:23 ב-5.11).
- **לידים בלי קמפיין** (Registration form, phone, Colmobil, WhatsApp): נראה שזה צפוי, אבל צריך להחליט איך מציגים אותם.
- **ליד בדיקה שנשאר ב-CRM:** `TEST CLAUDE - למחיקה`, מספר AMT-0000048814, מזהה `c90a1382-17d9-f111-84e7-7c1e5225edac`. צריך למחוק או לשנות סטטוס.
- ריצות n8n 8218, 8220, 8221 הן בדיקות ידניות (מדומות).

---

## 6. דרישות הדוח

1. **ספירה:** לידים וגם טלפונים שונים, לפי הפילטרים בסעיף 2 (כולל Duplicate Lead מוחרג).
2. **שלוש רמות, כל אחת בנפרד:** קמפיין (`gtg_campaign`), Ad Set (`gtg_term`), מודעה (`gtg_content`).
3. **לכל שורה:** לידים, טלפונים שונים, Quote Sent = Yes, אחוז Yes מתוך הלידים.
4. **שורת "ללא קמפיין"** ו**שורה "ללא Term"/"ללא Content"** כדי שיהיה ברור כמה נתונים חסרים.
5. **עמודה Lead Source** (חשוב למשתמש).
6. **חיתוך זמן:** יום, שבוע, חודש, טווח מותאם (שעון ישראל).
7. **התאמה לתצוגה ב-CRM:** המספר בדוח = המספר שרואים אנשי המכירות באותו טווח.
8. **בהמשך:** חיבור Meta (MCP) לניצול תקציב, עלות ליד, עלות להצעת מחיר.

---

## 7. גישה טכנית

- **Zapier MCP:** פעולה "Make API GET Request" של Dynamics (קריאה). מאפשרת `$filter`, `$select`, `$apply` (aggregation: `groupby`, `aggregate($count)`, `countdistinct`), ו-`Prefer: odata.include-annotations="OData.Community.Display.V1.FormattedValue"` להצגת שמות במקום קודים.
- **מגבלה:** תגובה גדולה (מעל כ-100KB) נשמרת בקובץ במקום להחזיר ישירות. עדיף aggregation בצד ה-CRM, או `$top` + קובץ.
- **n8n MCP:** חיפוש Workflows, ריצות, עריכה ופרסום. אין להוסיף כללי Switch דרך `setNodeParameter`, רק חיבורים.
- **כתיבה ל-CRM:** כל כתיבה דורשת אישור מפורש של המשתמש. לא מוחקים נתונים אוטומטית.

---

## 8. הצעת ארכיטקטורה לדוח (לא נבנה עדיין)

1. **שכבת נתונים:** שאילתת aggregation ל-CRM לפי הפילטרים (או workflow ב-n8n שמחזיר JSON מוכן, ושומר מטמון).
2. **דף דוח:** HTML אינטראקטיבי (טבלאות, מסנן זמן, שלוש רמות, אחוזי הצעות מחיר).
3. **רענון:** לייב לפי פתיחה, או מתוזמן.
4. **שלב 2:** חיבור Meta לתקציב, עלות ליד ועלות להצעת מחיר.

המלצה: לפני הבנייה לוודא את החלטות סעיף 5 (בעיקר רשימת הבעלים המלאה ורשימת Lead Source המלאה בתצוגה).
