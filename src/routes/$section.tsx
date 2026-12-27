import { createFileRoute, notFound } from "@tanstack/react-router";
import { CreativeHub } from "@/components/creative-hub";
const sections = [
  "tools",
  "prompt-writer",
  "templates",
  "library",
  "documents",
  "jobs",
  "favourites",
  "compare",
  "settings",
];
export const Route = createFileRoute("/$section")({
  beforeLoad: ({ params }) => {
    if (!sections.includes(params.section)) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      { title: `${params.section.replaceAll("-", " ")} · AI Creative Hub` },
      {
        name: "description",
        content:
          "Explore your creative workspace with GOVIND. Find tools, create prompts and save your ideas.",
      },
      { property: "og:title", content: "AI Creative Hub · Your creative workspace" },
      {
        property: "og:description",
        content: "Explore, create and save your next big idea with GOVIND.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Section,
});
function Section() {
  const { section } = Route.useParams();
  return <CreativeHub section={section} />;
}
