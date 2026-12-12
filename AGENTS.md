<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Site content lives in `src/data/*` as typed objects with `en`/`fa`/`ps` text (`L` type); components read it through `useI18n().tr()`. Why: three languages and a future Laravel API need content out of components.
- Pages read catalog data through `src/lib/api.ts`. Why: one place to switch from local data to the REST API.
- Language is client state saved in localStorage (`at-lang`), not in the URL; use logical Tailwind classes (`ms-`, `ps-`, `start-`) and `rtl:` variants. Why: Dari and Pashto render right-to-left.
- Contact form submissions are inserted by `submitContact` (server function) with the admin client; the table has no public policies. Why: visitors must never read submissions.
- Icons for categories, dosage forms and country marks live in `src/components/site/catalogIcons.tsx`. Why: the catalog tiles, product chips and detail page must show the same icon for the same thing.
- Keep the shared ProductCard summary compact; retain full specifications in quick view and product detail. Why: catalog, homepage and related products need consistent, scannable cards.
- Keep homepage photo entrance transforms on outer wrappers and hover transforms on inner surfaces; honor reduced motion. Why: staggered reveals and depth interactions must not override one another.

- Import the logo and product photos from local image files in `src/assets/`, not CDN pointer URLs. Why: images must ship with standalone Vercel deployments.
- Render the transparent logo without tiles or shadows; use the local white-T variant in dark mode and for onInk. Why: improve dark-surface contrast while preserving the rest of the original artwork.

- Prepare new catalog photos with `scripts/prepare-product-photo.py` and the shared local matte studio backdrop; keep source photos unchanged and use soft cast shadows, not reflections. Why: original package labels stay intact and photos ship on Vercel without runtime generation.

- Use the shared `LeaderPortrait` presentation for missing leadership photos. Why: Home, About and Team must show the same neutral person illustration.

- Keep the homepage medicine showcase in `MedicineShowcase`, read products through the catalog API, and keep category/selected product in URL state. Why: browsing is shareable and independent of presentation.
- Key showcase cards by product slug and animate their CSS perspective positions, respecting reduced motion. Why: actual cards slide between positions rather than swapping content in fixed slots.

- Company-managed content (documents, staff, zones, provinces, clients, news, events, vacancies, page sections, settings) lives in Lovable Cloud tables with `en`/`fa`/`ps` JSON text; pages read it in the browser with `useContent` / `readPublic` from `src/lib/cms.ts` (publishable key, RLS plus the `VISIBLE_WHEN` filters) and show skeleton, error-with-retry and empty states, never invented rows. Why: staff update it in `/admin` without a developer, and reads must work on hosts that have no server secrets (Vercel).
- Public forms are defined once in `src/lib/forms.ts` and validated in the browser with that definition; `submitPublicForm` (`src/lib/submit.ts`) calls the `submit_public_form` database function, which re-checks the answers, assigns the department from `form_routing`, dedupes by client token and returns the `AT-` reference. Attachments upload straight to `private/<folder>/uploads/<uuid>.<ext>` (insert-only policy). Submission tables have no visitor policies. Why: forms must work without a server-side service key, visitors can never read submissions, and success is shown only after the row is stored.
- The 34 provinces are listed once in `src/data/provinces.ts` (ids match the `provinces` table); form selectors and validation use that list, while the table holds zone, status and representative. Why: the selector must never depend on a network read.
- Only private-file links (`getPublishedMediaUrl`, `getDocumentUrl`) stay server functions. Why: signing needs the service key; everything else must run browser-only.
- Access rules live in the database functions `can_manage(module)` / `can_view(module)`; `src/lib/admin-config.ts` mirrors them only to hide controls. Why: the panel must never be the only protection.
- All files go in the `private` storage bucket; the first folder is the module (`careers`, `cooperation`, `quality`, `content`) and `media/` holds published images read through signed links. Why: the workspace blocks public buckets and CVs must stay private.
- Public image links are issued server-side only after an anonymous content query confirms a published reference; storage reads require a caller-bound staff role and `can_view(module)`. Why: a media folder alone must never make drafts or unattached uploads public.
- The only map is the drawn zone map (`ZoneMapSection` → lazy `ZoneMap`) on Distribution Network; no Google Maps or other street-map embeds. Why: the user approved this one custom map and nothing else.
- Zone map geometry, counting and zoom maths live in `src/lib/zone-map.ts`; boundaries are `src/data/afghanistan-provinces.geo.json` (feature id = province id); zones, colours, centres, statuses and offices come from the Cloud tables. Zoom, pan, tooltip position and continuous motion are written to the DOM/CSS/SVG, not React state. Why: staff change the map from the panel, and it must stay smooth on phones.
- Visitors read `site_settings` rows only for keys on the allowlist in its visitor read policy; a new public key in `SETTING_KEYS` needs a migration adding it there. Why: a setting is private to staff unless it was deliberately made public.
- Form attachment inserts are split by role: signed-in callers must own the file (`owner_id = auth.uid()`), visitors may add only unowned files; both only at `<module>/uploads/<uuid>.<ext>`. Why: nobody may add a file under another person's name.
