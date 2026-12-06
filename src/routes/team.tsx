import { createFileRoute, redirect } from "@tanstack/react-router";

// This page moved; old links keep working.
export const Route = createFileRoute("/team")({
  beforeLoad: () => {
    throw redirect({ to: "/organization", statusCode: 301 });
  },
});
