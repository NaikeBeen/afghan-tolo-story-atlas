import { createFileRoute, redirect } from "@tanstack/react-router";

// This page moved; old links keep working.
export const Route = createFileRoute("/network")({
  beforeLoad: () => {
    throw redirect({ to: "/distribution-network", statusCode: 301 });
  },
});
