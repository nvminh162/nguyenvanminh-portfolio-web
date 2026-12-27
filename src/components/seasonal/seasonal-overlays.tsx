import { useMediaQuery } from "@/hooks/use-media-query";
import { portraitPath } from "@/data/assets";
import { config } from "@/data/config";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Season } from "./config";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import styles from "./celebration.module.css";
import { useSeasonalTheme } from "./use-seasonal-theme";

const RadialMenu = dynamic(() => import("../radial-menu"), { ssr: false });
const NewYear = dynamic(() => import("./new-year"), { ssr: false });
const Birthday = dynamic(() => import("./birthday"), { ssr: false });
const LunarNewYear = dynamic(() => import("./lunar-new-year"), { ssr: false });
const Valentine = dynamic(() => import("./valentine"), { ssr: false });
const WomensDay = dynamic(() => import("./womens-day"), { ssr: false });
const AprilFools = dynamic(() => import("./april-fools"), { ssr: false });
const HungKings = dynamic(() => import("./hung-kings"), { ssr: false });
const Vietnam = dynamic(() => import("./vietnam"), { ssr: false });
const MidAutumn = dynamic(() => import("./mid-autumn"), { ssr: false });
const Halloween = dynamic(() => import("./halloween"), { ssr: false });
const Christmas = dynamic(() => import("./christmas"), { ssr: false });

const newYearReactions = [
  { id: "fireworks", emoji: "🎆", label: "Fireworks", color: "#7c3aed" },
  { id: "sparkler", emoji: "🎇", label: "Sparkler", color: "#ea580c" },
  { id: "party", emoji: "🎉", label: "Celebrate", color: "#db2777" },
  { id: "cheers", emoji: "🥂", label: "Cheers", color: "#d97706" },
  { id: "champagne", emoji: "🍾", label: "Champagne", color: "#059669" },
  { id: "sparkles", emoji: "✨", label: "Sparkles", color: "#eab308" },
];

const birthdayReactions = [
  { id: "cake", emoji: "🎂", label: "Birthday cake", color: "#db2777" },
  { id: "party", emoji: "🥳", label: "Party", color: "#7c3aed" },
  { id: "balloon", emoji: "🎈", label: "Balloon", color: "#e11d48" },
  { id: "gift", emoji: "🎁", label: "Gift", color: "#0891b2" },
  { id: "celebrate", emoji: "🎉", label: "Celebrate", color: "#ea580c" },
  { id: "wish", emoji: "🌟", label: "Make a wish", color: "#ca8a04" },
];

const tetReactions = [
  { id: "envelope", emoji: "🧧", label: "Lucky money", color: "#dc2626" },
  { id: "blossom", emoji: "🌸", label: "Peach blossom", color: "#db2777" },
  { id: "tangerine", emoji: "🍊", label: "Tangerine", color: "#ea580c" },
  { id: "lantern", emoji: "🏮", label: "Lantern", color: "#be123c" },
  { id: "wealth", emoji: "💰", label: "Prosperity", color: "#d97706" },
  { id: "dragon", emoji: "🐉", label: "Dragon", color: "#059669" },
];

const valentineReactions = [
  { id: "love", emoji: "❤️", label: "Love", color: "#e11d48" },
  { id: "cupid", emoji: "💘", label: "Cupid", color: "#db2777" },
  { id: "rose", emoji: "🌹", label: "Rose", color: "#be123c" },
  { id: "letter", emoji: "💌", label: "Love letter", color: "#ec4899" },
  { id: "teddy", emoji: "🧸", label: "Teddy bear", color: "#b45309" },
  { id: "gift", emoji: "💝", label: "Gift", color: "#f43f5e" },
];

const womensDayReactions = [
  { id: "rose", emoji: "🌹", label: "Rose", color: "#e11d48" },
  { id: "tulip", emoji: "🌷", label: "Tulip", color: "#db2777" },
  { id: "blossom", emoji: "🌸", label: "Cherry blossom", color: "#ec4899" },
  { id: "bouquet", emoji: "💐", label: "Bouquet", color: "#9333ea" },
  { id: "sunflower", emoji: "🌻", label: "Sunflower", color: "#d97706" },
  { id: "heart", emoji: "💖", label: "Sparkling heart", color: "#c026d3" },
];

const aprilFoolsReactions = [
  { id: "fish", emoji: "🐟", label: "Fish", color: "#0284c7" },
  { id: "clown", emoji: "🤡", label: "Clown", color: "#e11d48" },
  { id: "laugh", emoji: "😂", label: "Laugh", color: "#d97706" },
  { id: "tropical-fish", emoji: "🐠", label: "Tropical fish", color: "#0891b2" },
  { id: "rolling-laugh", emoji: "🤣", label: "Rolling laugh", color: "#ea580c" },
  { id: "upside-down", emoji: "🙃", label: "Upside down", color: "#8b5cf6" },
];

const vietnamReactions = [
  { id: "vietnam", emoji: "🇻🇳", label: "Vietnam", color: "#dc2626" },
  { id: "star", emoji: "⭐", label: "Star", color: "#ca8a04" },
  { id: "love", emoji: "❤️", label: "Love", color: "#be123c" },
  { id: "lotus", emoji: "🪷", label: "Lotus", color: "#db2777" },
  { id: "peace", emoji: "🕊️", label: "Peace", color: "#0284c7" },
  { id: "rice", emoji: "🌾", label: "Rice", color: "#a16207" },
];

const midAutumnReactions = [
  { id: "full-moon", emoji: "🌕", label: "Full moon", color: "#d97706" },
  { id: "rabbit", emoji: "🐇", label: "Rabbit", color: "#0d9488" },
  { id: "mooncake", emoji: "🥮", label: "Mooncake", color: "#a16207" },
  { id: "star", emoji: "⭐", label: "Star", color: "#ca8a04" },
  { id: "lantern", emoji: "🏮", label: "Lantern", color: "#dc2626" },
  { id: "tea", emoji: "🍵", label: "Tea", color: "#15803d" },
];

const halloweenReactions = [
  { id: "pumpkin", emoji: "🎃", label: "Pumpkin", color: "#ea580c" },
  { id: "ghost", emoji: "👻", label: "Ghost", color: "#7c3aed" },
  { id: "bat", emoji: "🦇", label: "Bat", color: "#6d28d9" },
  { id: "skull", emoji: "💀", label: "Skull", color: "#64748b" },
  { id: "spider", emoji: "🕷️", label: "Spider", color: "#4f46e5" },
  { id: "candy", emoji: "🍬", label: "Candy", color: "#db2777" },
];

const christmasReactions = [
  { id: "christmas-tree", emoji: "🎄", label: "Christmas tree", color: "#047857" },
  { id: "santa", emoji: "🎅", label: "Santa", color: "#dc2626" },
  { id: "snowflake", emoji: "❄️", label: "Snowflake", color: "#0284c7" },
  { id: "gift", emoji: "🎁", label: "Gift", color: "#d97706" },
  { id: "snowman", emoji: "⛄", label: "Snowman", color: "#0891b2" },
  { id: "reindeer", emoji: "🦌", label: "Reindeer", color: "#a16207" },
];

const themes = {
  "new-year": { Effect: NewYear, reactions: newYearReactions, logoTint: "#f5b632" },
  "birthday": { Effect: Birthday, reactions: birthdayReactions, logoTint: "#ad76fa" },
  "lunar-new-year": { Effect: LunarNewYear, reactions: tetReactions, logoTint: "#ff9226" },
  "valentine": { Effect: Valentine, reactions: valentineReactions, logoTint: "#f35176" },
  "womens-day": { Effect: WomensDay, reactions: womensDayReactions, logoTint: "#d57ddd" },
  "april-fools": { Effect: AprilFools, reactions: aprilFoolsReactions, logoTint: "#16bfd5" },
  "hung-kings": { Effect: HungKings, reactions: undefined, logoTint: "#be844c" },
  "vietnam": { Effect: Vietnam, reactions: vietnamReactions, logoTint: "#f0482e" },
  "mid-autumn": { Effect: MidAutumn, reactions: midAutumnReactions, logoTint: "#22b8a0" },
  "halloween": { Effect: Halloween, reactions: halloweenReactions, logoTint: "#fa6929" },
  "christmas": { Effect: Christmas, reactions: christmasReactions, logoTint: "#54cafa" },
} satisfies Record<Season["id"], unknown>;

function Portrait({ season }: { season: Season["id"] | "default" }) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      src={portraitPath(failed ? "default" : season)}
      alt={config.fullName + " portrait"}
      fill
      unoptimized
      fetchPriority="high"
      loading="eager"
      onError={() => setFailed(true)}
    />
  );
}

export default function SeasonalOverlays() {
  const hasMouse = useMediaQuery("(any-pointer: fine)");
  const { active, midnight } = useSeasonalTheme();
  const theme = active === "default" ? undefined : themes[active];
  useEffect(() => {
    if (!theme) return;
    const logo = document.getElementById("nvm-logo");
    logo?.style.setProperty("--logo-tint", theme.logoTint);
    return () => { logo?.style.removeProperty("--logo-tint"); };
  }, [theme]);

  // Resolve the calendar and preview before requesting a single portrait.
  const image = midnight ? document.getElementById("portrait-image") : null;
  const portrait = image?.parentElement;
  return (
    <>
      {hasMouse && <RadialMenu items={theme?.reactions} />}
      {image && createPortal(<Portrait key={active} season={active} />, image)}
      {portrait && !theme && createPortal(
        <p className={`${styles.wish} ${styles.availability}`}>#OpenToWork</p>,
        portrait
      )}
      {theme && <theme.Effect midnight={midnight} />}
    </>
  );
}
