import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact.schema";

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    // Bots fill the hidden field; pretend success and store nothing.
    if (data.website) return { ok: true as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_submissions").insert({
      full_name: data.fullName,
      email: data.email,
      phone: data.phone || null,
      organization: data.organization || null,
      inquiry_type: data.inquiryType,
      subject: data.subject,
      message: data.message,
      product_slug: data.productSlug || null,
      locale: data.locale,
    });
    if (error) {
      console.error("contact_submissions insert failed", error.message);
      return { ok: false as const };
    }
    return { ok: true as const };
  });
