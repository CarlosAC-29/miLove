import { createFileRoute } from "@tanstack/react-router";
import { RecapsPage } from "@/pages/Recaps/RecapsPage";

export const Route = createFileRoute("/recaps")({
  head: () => ({
    meta: [
      { title: "Recaps — MiLove" },
      {
        name: "description",
        content: "Los mejores momentos de cada año en MiLove, la app para parejas."
      },
      { property: "og:title", content: "Recaps — MiLove" },
      {
        property: "og:description",
        content: "Los mejores momentos de cada año en MiLove, la app para parejas."
      }
    ]
  }),
  component: RecapsPage
});
