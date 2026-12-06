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
