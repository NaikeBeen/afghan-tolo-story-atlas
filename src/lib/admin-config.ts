// Describes every section of the management panel. The database enforces access;
// canManage / canView here only decide which controls to show.

export const ROLES = ["super_admin", "executive", "content_manager", "product_manager", "hr_manager", "distribution_manager", "qa_manager", "customer_service", "reviewer"] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Administrator", executive: "Executive Management", content_manager: "Content Manager",
  product_manager: "Product Manager", hr_manager: "HR Manager", distribution_manager: "Distribution Manager",
  qa_manager: "Quality Assurance Manager", customer_service: "Customer Service", reviewer: "Read-only Reviewer",
};

const MANAGERS: Record<string, Role[]> = {
  content: ["content_manager"],
  organization: ["content_manager", "hr_manager"],
  distribution: ["distribution_manager"],
  quality: ["qa_manager"],
  cooperation: ["customer_service", "distribution_manager"],
  careers: ["hr_manager"],
  users: [],
};
const REVIEWER_MODULES = ["content", "organization", "distribution"];

export const canManage = (roles: Role[], module: string) =>
  roles.includes("super_admin") || (MANAGERS[module] ?? []).some((r) => roles.includes(r));
export const canView = (roles: Role[], module: string) =>
  canManage(roles, module) || roles.includes("executive") || (roles.includes("reviewer") && REVIEWER_MODULES.includes(module));

export type FieldKind = "l" | "lt" | "text" | "long" | "date" | "datetime" | "bool" | "number" | "select" | "file" | "image" | "images" | "ref";
export interface Field {
  name: string;
  label: string;
  kind: FieldKind;
  options?: string[];
  /** For "ref": the table to choose from and the column that names its rows. */
  ref?: { table: string; label: string };
  help?: string;
}
export interface ContentSection {
  kind: "content"; id: string; title: string; group: string; module: string; table: string;
  pk: string; order: string; fields: Field[]; list: string[];
  /** Rows are a fixed set: they can be edited but not added or removed. */
  fixed?: boolean;
  help?: string;
}
export interface InboxSection {
  kind: "inbox"; id: string; title: string; group: string; module: string; table: string; statuses: string[];
}
export type Section = ContentSection | InboxSection;

const l = (name: string, label: string): Field => ({ name, label, kind: "l" });
const lt = (name: string, label: string): Field => ({ name, label, kind: "lt" });
const text = (name: string, label: string, help?: string): Field => ({ name, label, kind: "text", ...(help ? { help } : {}) });
const select = (name: string, label: string, options: string[]): Field => ({ name, label, kind: "select", options });
const published: Field = { name: "published", label: "Published on the website", kind: "bool" };
const sort: Field = { name: "sort_order", label: "Order (lower shows first)", kind: "number" };
const content = (s: Omit<ContentSection, "kind" | "pk" | "order"> & { pk?: string; order?: string }): ContentSection =>
  ({ kind: "content", pk: "id", order: "sort_order", ...s });
const inbox = (id: string, title: string, module: string, table: string, statuses = ["new", "in_review", "contacted", "approved", "declined", "closed"]): InboxSection =>
  ({ kind: "inbox", id, title, group: "Inbox", module, table, statuses });

/** Every form the website can send; contact messages are routed by their inquiry type. */
export const FORM_KEYS = ["contact:general", "contact:product", "contact:wholesale", "contact:distribution", "contact:manufacturer", "contact:equipment", "contact:other", "representation", "wholesale", "healthcare", "manufacturer", "scientific", "complaint", "adverse", "feedback", "application"];
/** Contact details the company can publish from the panel; unset ones stay hidden on the website. */
export const SETTING_KEYS = ["address", "business_hours", "phone_2", "email_2", "whatsapp", "facebook", "instagram", "tiktok", "youtube", "linkedin", "map_url", "slogan"];

export const SECTIONS: Section[] = [
  inbox("contact", "Contact messages", "cooperation", "contact_submissions"),
  inbox("cooperation", "Cooperation requests", "cooperation", "cooperation_requests"),
  inbox("feedback", "Customer feedback", "cooperation", "feedback_submissions"),
  inbox("quality-reports", "Quality & adverse reaction reports", "quality", "quality_reports"),
  inbox("applications", "Job applications", "careers", "job_applications", ["received", "under_review", "shortlisted", "interview", "rejected", "accepted"]),
  content({
    id: "routing", title: "Form routing", group: "Inbox", module: "users", table: "form_routing", pk: "form", order: "form", fixed: true, list: ["form", "department", "recipient_email"],
    help: "Each form on the website is assigned to the department named here. The notification email is used once email sending is set up; until then submissions are only saved in the inboxes.",
    fields: [select("form", "Form", FORM_KEYS), text("department", "Responsible department"), text("recipient_email", "Notification email", "Leave empty until the company confirms an address.")],
  }),
  content({
    id: "news", title: "News articles", group: "Content", module: "content", table: "news_articles", order: "published_at", list: ["title", "category", "published_at", "published"],
    fields: [l("title", "Title"), text("slug", "Web address name", "Lowercase letters, numbers and dashes, for example new-partnership-2026"), select("category", "Category", ["company", "achievement", "partnership", "product", "event", "gallery"]), lt("excerpt", "Summary"), lt("body", "Article text"), text("author", "Author"), { name: "image_path", label: "Featured image", kind: "image" }, { name: "gallery_paths", label: "Additional photographs", kind: "images" }, { name: "featured", label: "Featured (shown first)", kind: "bool" }, { name: "published_at", label: "Publish from (future dates are scheduled)", kind: "datetime" }, published],
  }),
  content({
    id: "documents", title: "Company documents", group: "Content", module: "content", table: "company_documents", list: ["title", "category", "expiry_date", "verified", "published"],
    help: "A document appears on the website when it is published and either verified or marked as a sample. To replace the sample with the original: upload the file, tick Verified and untick Sample document.",
    fields: [l("title", "Title"), select("category", "Category", ["registration", "license", "quality_certificate", "product_registration", "authorization_letter", "representation", "other"]), l("issuing_authority", "Issuing authority"), { name: "issue_date", label: "Issue date", kind: "date" }, { name: "expiry_date", label: "Expiry date", kind: "date" }, lt("description", "Description"), select("language", "Document language", ["fa", "ps", "en"]), { name: "file_path", label: "Document file (PDF or image)", kind: "file" }, { name: "verified", label: "Verified and approved for release", kind: "bool" }, { name: "is_sample", label: "Sample document (shown with a SAMPLE watermark, never as official)", kind: "bool" }, published, sort],
  }),
  content({
    id: "events", title: "Scientific events", group: "Content", module: "content", table: "events", order: "event_date", list: ["title", "category", "event_date", "published"],
    fields: [l("title", "Title"), select("category", "Category", ["meeting", "seminar", "cooperation", "activity", "conference", "education", "product_session"]), { name: "event_date", label: "Date", kind: "date" }, l("location", "Location"), lt("description", "Description"), lt("registration_info", "Registration information"), { name: "image_path", label: "Main image", kind: "image" }, { name: "gallery_paths", label: "Additional photographs", kind: "images" }, published],
  }),
  content({
    id: "clients", title: "Clients & partners", group: "Content", module: "content", table: "clients", list: ["name", "category", "published"],
    help: "Publish a profile only with the organization's permission. Demonstration entries are labelled as samples on the website; delete them or untick the box once a real partner replaces them.",
    fields: [l("name", "Organization name"), select("category", "Category", ["manufacturer", "supplier", "domestic_partner", "hospital", "clinic", "pharmacy", "other", "healthcare", "medical_center", "commercial", "distribution"]), text("country", "Country"), text("partnership_type", "Partnership type"), lt("description", "Short description"), text("website", "Website address (only if verified)"), { name: "is_sample", label: "Demonstration entry (labelled as a sample on the website)", kind: "bool" }, { name: "logo_path", label: "Approved logo", kind: "image" }, published, sort],
  }),
  content({
    id: "testimonials", title: "Testimonials", group: "Content", module: "content", table: "testimonials", list: ["author", "organization", "permission_granted", "published"],
    help: "A testimonial appears only when permission is recorded and it is published.",
    fields: [text("author", "Author"), l("position", "Position"), text("organization", "Organization"), lt("quote", "Testimonial"), { name: "photo_path", label: "Approved photo", kind: "image" }, { name: "permission_granted", label: "Publication permission received", kind: "bool" }, published, sort],
  }),
  content({
    id: "blocks", title: "Page sections", group: "Content", module: "content", table: "content_blocks", list: ["page", "title", "published"],
    help: "Quality sections appear on the Quality Assurance page under Procedures and records; add confirmed procedures there. Supply chain stages replace the built-in stages of that part once at least one is published.",
    fields: [select("page", "Page", ["quality", "supply_chain_import", "supply_chain_domestic"]), l("title", "Title"), lt("body", "Text"), published, sort],
  }),
  content({
    id: "settings", title: "Contact & site settings", group: "Content", module: "content", table: "site_settings", pk: "key", order: "key", list: ["key", "value"],
    help: "Values entered here appear on the Contact page and in the footer. Leave a setting out to hide it. Social links must start with https://. WhatsApp is a phone number with country code. Map url is the Google Maps share link of the office and adds a Get directions button. Slogan is shown in the footer once management approves the wording.",
    fields: [select("key", "Setting", SETTING_KEYS), { name: "value", label: "Value", kind: "long" }],
  }),
  content({
    id: "staff", title: "Staff & positions", group: "Organization", module: "organization", table: "staff_members", list: ["name", "job_title", "status", "published"],
    help: "Planned and vacant positions are labelled as such on the website and never shown as current staff.",
    fields: [l("name", "Full name (leave empty for a vacant position)"), l("job_title", "Job title"), select("level", "Level", ["chairman", "vice_chairman", "executive", "department_manager", "officer", "zone_manager", "regional_manager", "provincial_rep"]), select("status", "Status", ["active", "listed", "planned", "vacant"]), { name: "department_id", label: "Department", kind: "ref", ref: { table: "departments", label: "name" } }, { name: "parent_id", label: "Reports to", kind: "ref", ref: { table: "staff_members", label: "name" } }, lt("responsibilities", "Responsibilities"), lt("bio", "Short biography"), text("email", "Email (only if approved for publication)"), text("phone", "Phone (only if approved for publication)"), { name: "photo_path", label: "Official portrait", kind: "image" }, published, sort],
  }),
  content({ id: "departments", title: "Departments", group: "Organization", module: "organization", table: "departments", list: ["name"], fields: [l("name", "Department name"), sort] }),
  content({
    id: "zones", title: "Commercial zones", group: "Distribution", module: "distribution", table: "commercial_zones", list: ["name", "status", "manager_name", "published"],
    fields: [l("name", "Zone name"), lt("description", "Description"), select("status", "Status", ["planned", "active"]), text("manager_name", "Zone manager"), text("contact", "Contact"), text("color", "Map colour", "Six-digit colour code such as #F58220. Leave empty for the default."), { name: "center_province_id", label: "Zone centre on the map (empty = middle of the zone)", kind: "ref", ref: { table: "provinces", label: "name" } }, published, sort],
  }),
  content({
    id: "provinces", title: "Provinces", group: "Distribution", module: "distribution", table: "provinces", fixed: true, list: ["name", "status", "representative"],
    fields: [l("name", "Province name"), { name: "zone_id", label: "Commercial zone", kind: "ref", ref: { table: "commercial_zones", label: "name" } }, select("status", "Status", ["hq", "active", "covered", "planned", "open"]), text("representative", "Active representative"), text("contact", "Contact"), lt("coverage", "Coverage information")],
  }),
  content({
    id: "locations", title: "Offices & representatives", group: "Distribution", module: "distribution", table: "distribution_locations", list: ["city", "office_type", "status", "published"],
    fields: [{ name: "province_id", label: "Province", kind: "ref", ref: { table: "provinces", label: "name" } }, l("city", "City"), l("address", "Address"), select("office_type", "Type", ["office", "warehouse", "representative"]), select("status", "Status", ["planned", "active"]), text("representative", "Representative"), text("manager", "Manager"), text("contact", "Contact"), published, sort],
  }),
  content({
    id: "vacancies", title: "Job vacancies", group: "Careers", module: "careers", table: "job_vacancies", list: ["title", "employment_type", "deadline", "published"],
    fields: [l("title", "Position title"), l("department", "Department"), l("location", "Location"), select("employment_type", "Employment type", ["full_time", "part_time", "contract", "internship"]), lt("description", "Job description"), lt("requirements", "Requirements"), { name: "deadline", label: "Application deadline", kind: "date" }, published, sort],
  }),
];

export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id);
export const humanize = (value: string) => value.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
