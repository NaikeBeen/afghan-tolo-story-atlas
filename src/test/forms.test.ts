import { describe, expect, it } from "vitest";
import { canManage, canView } from "@/lib/admin-config";
import { expiryState } from "@/lib/cms";
import { PROVINCES } from "@/data/provinces";
import { contactSchema } from "@/lib/contact.schema";
import { formDef, formSchema } from "@/lib/forms";

describe("public forms", () => {
  const application = { full_name: "Ahmad Karimi", email: "ahmad@example.com", phone: "+93 700 000 000", position: "Sales officer", education: "Bachelor of Pharmacy", experience: "Three years in pharmacy sales", message: "", files: ["careers/uploads/cv.pdf"] };

  it("accepts a complete job application", () => {
    expect(formSchema(formDef("application")).safeParse(application).success).toBe(true);
  });
  it("rejects a job application without a CV", () => {
    expect(formSchema(formDef("application")).safeParse({ ...application, files: [] }).success).toBe(false);
  });
  it("rejects an invalid email and an unknown choice", () => {
    expect(formSchema(formDef("application")).safeParse({ ...application, email: "not-an-email" }).success).toBe(false);
    const feedback = { category: "praise", full_name: "Ahmad Karimi", phone: "+93 700 000 000", email: "", message: "Thank you for the service." };
    expect(formSchema(formDef("feedback")).safeParse(feedback).success).toBe(false);
    expect(formSchema(formDef("feedback")).safeParse({ ...feedback, category: "suggestion" }).success).toBe(true);
  });
});

describe("provinces and phone numbers", () => {
  const representation = { full_name: "Ahmad Karimi", organization: "", province: "herat", address: "Herat city, main bazaar", representation_type: "provincial", registration: "", email: "ahmad@example.com", phone: "+93 700 000 000", experience: "Ten years of pharmacy wholesale", message: "", files: [] };

  it("lists the 34 provinces once each, named in three languages", () => {
    expect(PROVINCES).toHaveLength(34);
    expect(new Set(PROVINCES.map((p) => p.id)).size).toBe(34);
    expect(PROVINCES.every((p) => p.name.en && p.name.fa && p.name.ps)).toBe(true);
  });
  it("requires a real province on the representation form", () => {
    const schema = formSchema(formDef("representation"));
    expect(schema.safeParse(representation).success).toBe(true);
    expect(schema.safeParse({ ...representation, province: "" }).success).toBe(false);
    expect(schema.safeParse({ ...representation, province: "atlantis" }).success).toBe(false);
  });
  it("rejects a phone number with letters and accepts Dari digits", () => {
    const schema = formSchema(formDef("representation"));
    expect(schema.safeParse({ ...representation, phone: "call me" }).success).toBe(false);
    const dari = schema.safeParse({ ...representation, phone: "۰۷۷۷ ۲۸۱ ۵۶۷" });
    expect(dari.success && dari.data["phone"]).toBe("0777 281 567");
  });
  it("checks the optional phone on the contact form only when filled", () => {
    const message = { fullName: "Ahmad Karimi", email: "ahmad@example.com", phone: "", organization: "", inquiryType: "general", subject: "Product question", message: "Please send your product list.", productSlug: "", locale: "en", website: "" };
    expect(contactSchema.safeParse(message).success).toBe(true);
    expect(contactSchema.safeParse({ ...message, phone: "abc" }).success).toBe(false);
  });
});

describe("staff roles", () => {
  it("lets each role manage only its own sections", () => {
    expect(canManage(["hr_manager"], "careers")).toBe(true);
    expect(canManage(["hr_manager"], "quality")).toBe(false);
    expect(canManage(["super_admin"], "users")).toBe(true);
  });
  it("keeps private reports from read-only reviewers", () => {
    expect(canView(["reviewer"], "content")).toBe(true);
    expect(canView(["reviewer"], "careers")).toBe(false);
    expect(canManage(["executive"], "content")).toBe(false);
  });
});

describe("document expiry", () => {
  const today = new Date("2026-12-06");
  it("flags documents by expiry date", () => {
    expect(expiryState(null, today)).toBe("none");
    expect(expiryState("2026-11-01", today)).toBe("expired");
    expect(expiryState("2027-01-15", today)).toBe("expiring");
    expect(expiryState("2028-01-01", today)).toBe("valid");
  });
});
