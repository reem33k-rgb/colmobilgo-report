# Colmobil Go - CRM leads report

Private report for Colmobil Go leads from Dynamics CRM. Plan, decisions and status: `PROJECT-PLAN.md`. CRM background: `leads-report-handoff.md`.

- `public/` - the page (Cloudflare Pages static files)
- `functions/api/` - PIN login and the data proxy to n8n
- `crm/view-filter.fetchxml` - the CRM view filter the numbers are based on
- `config/campaign-map.json` - display names from the campaigns Excel (column F)

Local run: `npm install`, create `.dev.vars` (REPORT_PIN, SESSION_SECRET, N8N_URL, N8N_KEY), then `npm run dev` (http://localhost:8788).
