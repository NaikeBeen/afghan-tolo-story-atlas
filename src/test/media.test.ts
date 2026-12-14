import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { publishedMediaUrl } from "@/lib/media.server";

function clients(visible = false, readError = false) {
  const limit = vi.fn().mockResolvedValue({ data: visible ? [{ id: "visible" }] : [], error: readError ? new Error("denied") : null });
  const eq = vi.fn().mockReturnThis();
  const from = vi.fn(() => ({ select: () => ({ eq, limit, contains: () => ({ eq, limit }) }) }));
  // eq chains keep the same query object, just like the storage client.
  eq.mockImplementation(() => ({ eq, limit }));
  const sign = vi.fn().mockResolvedValue({ data: { signedUrl: "https://example.test/temporary" }, error: null });
  return {
    publicDb: { from } as unknown as SupabaseClient,
    storageDb: { storage: { from: () => ({ createSignedUrl: sign }) } } as unknown as SupabaseClient,
    from, eq, sign,
  };
}

describe("private storage image release", () => {
  it("never signs visitor attachments or traversal paths", async () => {
    const db = clients(true);
    for (const path of ["careers/uploads/cv.pdf", "quality/uploads/report.png", "media/../careers/cv.pdf"])
      expect(await publishedMediaUrl(db.publicDb, db.storageDb, path)).toBeNull();
    expect(db.sign).not.toHaveBeenCalled();
    expect(db.from).not.toHaveBeenCalled();
  });
  it("does not release drafts, scheduled or unreferenced images hidden by public policies", async () => {
    const db = clients();
    expect(await publishedMediaUrl(db.publicDb, db.storageDb, "media/draft.png")).toBeNull();
    expect(db.sign).not.toHaveBeenCalled();
  });
  it("fails closed when public visibility cannot be confirmed", async () => {
    const db = clients(true, true);
    expect(await publishedMediaUrl(db.publicDb, db.storageDb, "media/photo.png")).toBeNull();
    expect(db.sign).not.toHaveBeenCalled();
  });
  it("releases a visitor-visible image for five minutes only", async () => {
    const db = clients(true);
    expect(await publishedMediaUrl(db.publicDb, db.storageDb, "media/photo.png")).toBe("https://example.test/temporary");
    expect(db.eq).toHaveBeenCalledWith("image_path", "media/photo.png");
    expect(db.eq).toHaveBeenCalledWith("published", true);
    expect(db.sign).toHaveBeenCalledWith("media/photo.png", 300);
  });
});