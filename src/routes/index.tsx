import { createFileRoute } from "@tanstack/react-router";
import { CreativeHub } from "@/components/creative-hub";

export const Route = createFileRoute("/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { error?: string; error_description?: string } => ({
    ...(typeof search["error"] === "string" ? { error: search["error"] } : {}),
    ...(typeof search["error_description"] === "string"
      ? { error_description: search["error_description"] }
      : {}),
  }),
  head: () => ({
    meta: [
      { title: "Dashboard · AI Creative Hub" },
      {
        name: "description",
        content:
          "Discover AI tools, create powerful prompts and meet GOVIND, your intelligent creative partner.",
      },
      { property: "og:title", content: "AI Creative Hub" },
      {
        property: "og:description",
        content: "Your ideas. Your tools. A world of creative possibility.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Index() {
  const search = Route.useSearch();
  return (
    <CreativeHub
      authError={search.error ? (search.error_description ?? "Please try signing in again.") : ""}
    />
  );
}
