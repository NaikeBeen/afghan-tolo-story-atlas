import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentManager } from "@/components/admin/ContentManager";
import { InboxManager } from "@/components/admin/InboxManager";
import { useAdmin } from "@/lib/admin-auth";
import { canView, sectionById } from "@/lib/admin-config";

export const Route = createFileRoute("/admin/$module")({ component: ModulePage });

function ModulePage() {
  const { module } = Route.useParams();
  const { roles } = useAdmin();
  const section = sectionById(module);
  if (!section || !canView(roles, section.module)) {
    return (
      <div>
        <h1 className="text-3xl font-semibold">Not available</h1>
        <p className="mt-3 text-muted-foreground">This section does not exist or your role does not include it.</p>
        <Link to="/admin" className="btn btn-outline mt-6">Back to dashboard</Link>
      </div>
    );
  }
  return section.kind === "inbox" ? <InboxManager key={section.id} section={section} /> : <ContentManager key={section.id} section={section} />;
}
