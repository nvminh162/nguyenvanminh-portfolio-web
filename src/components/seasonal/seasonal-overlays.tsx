import dynamic from "next/dynamic";
import RadialMenu from "../radial-menu";
import { useSeasonalTheme } from "./use-seasonal-theme";

const NewYear = dynamic(() => import("./new-year"), { ssr: false });

const newYearReactions = [
  { id: "fireworks", emoji: "🎆", label: "Fireworks", color: "#7c3aed" },
  { id: "sparkler", emoji: "🎇", label: "Sparkler", color: "#ea580c" },
  { id: "party", emoji: "🎉", label: "Celebrate", color: "#db2777" },
  { id: "cheers", emoji: "🥂", label: "Cheers", color: "#d97706" },
  { id: "champagne", emoji: "🍾", label: "Champagne", color: "#059669" },
  { id: "sparkles", emoji: "✨", label: "Sparkles", color: "#eab308" },
];

export default function SeasonalOverlays() {
  const { active, midnight } = useSeasonalTheme();
  const newYear = active === "new-year";
  return (
    <>
      <RadialMenu items={newYear ? newYearReactions : undefined} />
      {newYear && <NewYear midnight={midnight} />}
    </>
  );
}
