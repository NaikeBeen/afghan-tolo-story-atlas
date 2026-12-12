# Roadmap — client revision brief

Decisions: no Google Maps; one custom drawn zone map on Distribution Network (approved 12 Dec); first administrator is info@afghantolo.com.

## Done
- Database, staff roles, audit log, private file storage
- Pages: credentials, organization, partners (+ profiles), distribution network, supply chain, quality assurance, clients, scientific affairs, news, business cooperation, careers, privacy, terms
- Online forms: five cooperation forms, quality complaint, adverse reaction, feedback, job application with CV upload
- Management panel at /admin: dashboard, content sections, inboxes with status/notes/export, users & roles
- Grouped menu, footer legal links, homepage credibility cards and latest news

- Final client corrections (Dec 10): data and forms load without server secrets (Vercel), distribution figures split into planned structure vs current operations, central 34-province list, organizational chart fallback and status legend, loading/empty/error states, reference numbers, department routing, panel search
- Interactive zone map (Dec 12): 34 real province outlines, eight provisional zones, Kabul hub with animated connections, zone/province panels, zoom, legend; zone colour and centre editable in the panel

## Open
- Published images and document downloads still need the server part (works on Lovable hosting; on Vercel they need a server with the backend keys)
- Exact headquarters address, business hours, social links, extra phone/email/WhatsApp — company enters them under Contact & site settings
- Zone names and zone-to-province grouping are provisional (set from the map brief on Dec 12); company confirms or edits them in the panel. Office markers appear on the map once offices are entered
- Management panel not yet tested signed in (first administrator account must be created by the company)
- Products, categories, brands and manufacturers managed from the panel (catalog still lives in code); extra product fields (registration number, storage, indications) wait on verified data
- Downloadable PDF product catalog
- Language-specific URLs and hreflang (language is currently a saved preference); panel is English-only
- Sitemap and canonical URLs — waits on the official domain being connected
- Google Analytics 4 and Search Console — waits on the measurement ID and verification code, plus a consent banner
- Owner email notifications for form submissions — waits on a verified email domain
- Privacy policy and terms — wait on legal review
- Backups — depend on hosting plan; not configured by the site
- Real documents, staff, clients, news, events and vacancies — to be entered by the company in the panel
