// Tables whose published rows visitors may read. Shared by server functions and pages.
export const PUBLIC_TABLES = [
  "company_documents", "departments", "staff_members", "commercial_zones", "provinces", "distribution_locations",
  "clients", "testimonials", "events", "news_articles", "job_vacancies", "content_blocks", "site_settings",
] as const;
export type PublicTable = (typeof PUBLIC_TABLES)[number];

/** Column and direction each table is listed by. */
export const TABLE_ORDER: Partial<Record<PublicTable, { column: string; ascending: boolean }>> = {
  news_articles: { column: "published_at", ascending: false },
  events: { column: "event_date", ascending: false },
  site_settings: { column: "key", ascending: true },
};

/** Flags that must all be true before a row is shown to visitors. */
export const VISIBLE_WHEN: Partial<Record<PublicTable, string[]>> = {
  // Documents also need "verified" or "sample"; readPublic adds that condition.
  company_documents: ["published"],
  staff_members: ["published"], commercial_zones: ["published"], distribution_locations: ["published"],
  clients: ["published"], testimonials: ["published", "permission_granted"], events: ["published"],
  news_articles: ["published"], job_vacancies: ["published"], content_blocks: ["published"],
};
