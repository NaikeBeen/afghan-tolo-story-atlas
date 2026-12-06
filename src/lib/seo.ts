/** Standard page metadata: title, description and their social-preview twins. */
export const seo = (title: string, description: string, extra: Record<string, string>[] = []) => ({
  meta: [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    ...extra,
  ],
});
