import { createFileRoute, redirect } from "@tanstack/react-router";

// This page moved; old links keep working.
export const Route = createFileRoute("/manufacturers")({
  beforeLoad: () => {
    throw redirect({ to: "/partners", statusCode: 301 });
  },
});
