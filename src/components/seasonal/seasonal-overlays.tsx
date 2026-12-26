import dynamic from "next/dynamic";
import RadialMenu from "../radial-menu";
import { useSeasonalTheme } from "./use-seasonal-theme";

const NewYear = dynamic(() => import("./new-year"), { ssr: false });
const LunarNewYear = dynamic(() => import("./lunar-new-year"), { ssr: false });

const newYearReactions = [
  { id: "fireworks", emoji: "🎆", label: "Fireworks", color: "#7c3aed" },
  { id: "sparkler", emoji: "🎇", label: "Sparkler", color: "#ea580c" },
  { id: "party", emoji: "🎉", label: "Celebrate", color: "#db2777" },
  { id: "cheers", emoji: "🥂", label: "Cheers", color: "#d97706" },
  { id: "champagne", emoji: "🍾", label: "Champagne", color: "#059669" },
  { id: "sparkles", emoji: "✨", label: "Sparkles", color: "#eab308" },
];

const tetReactions = [
  { id: "envelope", emoji: "🧧", label: "Lucky money", color: "#dc2626" },
  { id: "blossom", emoji: "🌸", label: "Peach blossom", color: "#db2777" },
  { id: "tangerine", emoji: "🍊", label: "Tangerine", color: "#ea580c" },
  { id: "lantern", emoji: "🏮", label: "Lantern", color: "#be123c" },
  { id: "wealth", emoji: "💰", label: "Prosperity", color: "#d97706" },
  { id: "dragon", emoji: "🐉", label: "Dragon", color: "#059669" },
];

export default function SeasonalOverlays() {
  const { active, midnight } = useSeasonalTheme();
  const newYear = active === "new-year";
  const tet = active === "lunar-new-year";
  return (
    <>
      <RadialMenu items={newYear ? newYearReactions : tet ? tetReactions : undefined} />
      {newYear && <NewYear midnight={midnight} />}
      {tet && <LunarNewYear midnight={midnight} />}
    </>
  );
}
