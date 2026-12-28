import { appleLogoPath, logoPath } from "@/data/assets";
import type { Season } from "@/components/seasonal/config";
import { clock } from "./use-minute";
import type { Condition } from "./weather";

export type Decoration = Season["id"] | "default";

const accents = {
  default: ["#4079eb", "✦"],
  "new-year": ["#e8ac27", "✴"],
  birthday: ["#e95088", "★"],
  "lunar-new-year": ["#cf2b31", "✿"],
  valentine: ["#ef4568", "♥"],
  "womens-day": ["#b25699", "✿"],
  "april-fools": ["#1298ba", "?"],
  "hung-kings": ["#aa5c2e", "✺"],
  vietnam: ["#da292f", "★"],
  "mid-autumn": ["#b5462c", "☾"],
  halloween: ["#c45517", "☠"],
  christmas: ["#197855", "❄"],
};

export type Artwork =
  | "window"
  | "calendar"
  | "art"
  | "monitor"
  | "laptop"
  | "keycaps"
  | "apple"
  | "book"
  | "logo"
  | "phone"
  | "keyboard"
  | "clock"
  | "wood";

export function artwork(
  kind: Artwork,
  dark: boolean,
  season: Decoration,
  date: number,
  seconds = 0,
  canvas = document.createElement("canvas"),
  key?: string,
  weather?: Condition,
) {
  if (canvas.width !== 384) {
    canvas.width = 384;
    canvas.height = 256;
  }
  const c = canvas.getContext("2d")!;
  c.setTransform(0.5, 0, 0, 0.5, 0, 0);
  const [accent, symbol] = accents[season];
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const text = (value: string, x: number, y: number, size: number, color: string) => {
    c.fillStyle = color;
    c.font = "bold " + size + "px Arial, sans-serif";
    c.textAlign = "center";
    c.fillText(value, x, y);
  };
  const gradient = c.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, dark ? "#27246d" : "#59bdea");
  gradient.addColorStop(0.56, dark ? "#b559b2" : "#ffdfb8");
  gradient.addColorStop(1, "#ff9954");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 768, 512);

  if (kind === "phone") {
    rect(0, 0, 768, 512, "#120d392e");
    c.scale(2.3, 1);
    text(clock.format(new Date()), 167, 149, 78, "#f8f8ff");
    text(symbol, 167, 313, 94, "#fff2c6");
    rect(113, 477, 108, 6, "#ffffffce");
  } else if (kind === "window") {
    const hour = (new Date().getUTCHours() + 7) % 24;
    const day = hour >= 6 && hour < 18;
    const phase = ((hour + 6) % 12) / 12;
    if (day === dark) {
      rect(0, 0, 768, 512, day ? "#ffb47035" : "#161f5977");
    }
    const storm = weather === "Thunderstorm";
    const wet = storm || weather === "Rain";
    const overcast = wet || weather === "Cloudy" || weather === "Fog";
    if (overcast) {
      rect(0, 0, 768, 512, wet ? "#26375dbc" : "#778aa581");
    } else {
      c.fillStyle = "#fff7cf";
      c.beginPath();
      c.arc(100 + phase * 560, 176 - 96 * Math.sin(phase * Math.PI), 49, 0, 2 * Math.PI);
      c.fill();
    }
    if (dark && !overcast)
      for (let i = 0; i < 55; i++) {
        const size = 4 + 2 * Math.sin(seconds * 2 + i);
        rect((i * 73) % 768, (i * i * 31) % 220, size, size, "#fff4d8");
      }
    const clouds = weather === "Clear" ? 0 : overcast ? 10 : 4;
    for (let i = 0; i < clouds; i++) {
      const x = ((i * 269 + 60 + seconds * (10 + 3 * i)) % 1060) - 140;
      const y = overcast ? 42 + (i * 43) % 136 : 74 + i * 43;
      c.fillStyle = wet ? "#91a4c374" : dark ? "#ffd4ef2e" : "#ffffffa0";
      c.beginPath();
      c.ellipse(x, y, 116, overcast ? 24 : 9, 0, 0, Math.PI * 2);
      c.ellipse(x + 32, y - 7, 44, overcast ? 42 : 18, 0, 0, Math.PI * 2);
      c.fill();
    }
    if (storm) {
      // A steady bolt distinguishes thunderstorms without flashing the scene.
      c.fillStyle = "#fff6cd";
      c.fill(new Path2D("M566 54 L491 155 L538 144 L477 255 L585 116 L535 128 Z"));
    }
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 16; i++) {
        const x = i * 52 - row * 18,
          y = 212 + ((i * 127) % 150) + row * 90;
        const color = dark ? ["#584282", "#24255b"][row] : ["#8aaac2", "#5776a2"][row];
        rect(x, y, 49, 300, color);
        if (i % 4 === 0) rect(x + 25, y - 53, 4, 60, color);
        for (let j = 0; j < 45; j++) {
          if ((i * 19 + j * 7) % 11 < 5)
            rect(x + 6 + (j % 3) * 14, y + 10 + Math.floor(j / 3) * 17, 8, 9, dark ? "#ffcc87" : "#cae9fc");
        }
      }
    }
    if (weather === "Fog") rect(0, 0, 768, 512, "#daebf7a8");
    if (wet || (!weather && dark)) {
      c.strokeStyle = wet ? "#d8f4ffae" : "#ccedff70";
      c.lineWidth = wet ? 4 : 2;
      c.beginPath();
      for (let i = 0; i < (storm ? 106 : 62); i++) {
        const y = ((i * i * 197 + seconds * (420 + i * 4)) % 560) - 48;
        const x = ((i * 337 + 80) % 848) - y * 0.14;
        c.moveTo(x, y);
        c.lineTo(x - 5, y + 34);
      }
      c.stroke();
      for (let i = 0; i < 29; i++) {
        const x = i * 263 % 768, y = (i * 113 + seconds * (6 + i % 5)) % 520;
        c.fillStyle = "#b7dfff55";
        c.beginPath();
        c.ellipse(x, y, 3.2, 5.6, .1, 0, Math.PI * 2);
        c.fill();
        rect(x - 1, y - 3, 2, 2, "#fff9");
      }
    }
  } else if (kind === "wood") {
    rect(0, 0, 768, 512, dark ? "#a45c43" : "#d8975f");
    for (let i = 0; i < 140; i++) {
      const y = i * 3.8;
      c.strokeStyle = i % 3 ? "#5c28131a" : "#ffdfad42";
      c.lineWidth = 1 + (i % 3);
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(303, y + 19 * Math.sin(i * 0.2), 567, y - 21 * Math.sin(i * 0.1), 768, y);
      c.stroke();
    }
  } else if (kind === "clock") {
    rect(0, 0, 768, 512, "#0c1120");
    c.scale(1, 2.2);
    text(clock.format(new Date()), 384, 181, 204, "#ffb669");
  } else if (kind === "calendar") {
    const vn = new Date(date);
    rect(0, 0, 768, 512, "#fff8e7");
    rect(0, 0, 768, 145, accent);
    text(vn.toLocaleString("en", { month: "short", timeZone: "Asia/Ho_Chi_Minh" }).toUpperCase(), 385, 113, 120, "white");
    text(vn.toLocaleString("en", { day: "numeric", timeZone: "Asia/Ho_Chi_Minh" }), 385, 445, 326, "#162038");
  } else if (kind === "art") {
    rect(0, 0, 768, 512, accent);
    text(symbol, 384, 382, 355, "#ffe691");
  } else if (kind === "monitor") {
    rect(0, 0, 768, 512, "#11192f");
    rect(0, 0, 768, 46, "#364261");
    ["#ff6c64", "#ffce6d", "#66e39b"].forEach((color, i) => rect(20 + i * 26, 15, 14, 15, color));
    rect(0, 46, 144, 466, "#202944");
    for (let i = 0; i < 14; i++) {
      const y = 77 + 30 * i;
      rect(14, y, 12, 12, "#6a8ed3");
      rect(38, y, 60 + ((i * 27) % 36), 9, "#657696");
      const x = 176 + (i % 5) * 18;
      const progress = ((seconds * 2.3 + 8) % 17) - i;
      if (progress < 0) continue;
      c.save();
      c.beginPath();
      c.rect(x, y, Math.min(1, progress) * 400, 18);
      c.clip();
      rect(x, y, 100 + ((i * 49) % 151), 12, ["#ef83ca", "#6fe5e3", "#aff583", "#a28dfb"][i % 4]);
      rect(x + 115 + ((i * 49) % 151), y, 68 + ((i * 23) % 112), 12, "#ffd487");
      c.restore();
      if (progress < 1) rect(x + progress * 380, y, 7, 17, "white");
    }
    rect(605, 46, 163, 466, "#17233e");
    for (let i = 0; i < 28; i++) rect(624, 74 + i * 14, (i * 41) % 114, 6, "#598bcc");
  } else if (kind === "keyboard" || kind === "keycaps") {
    rect(0, 0, 768, 512, kind === "keycaps" ? "#737880" : "#38435b");
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 12; k++) {
        if (row === 3 && k > 3 && k < 8) continue;
        rect(
          k * 64 + 4,
          row * 128 + 8,
          row === 3 && k === 3 ? 312 : 56,
          112,
          kind === "keycaps" ? "#14151a" :
            key && ["qwertyuiop", "asdfghjkl", "zxcvbnm", ""][row][k] === key ? "#fff" :
            "hsl(" + ((192 + k * 10 + row * 8 + seconds * 52) % 360) + " 96% " + (dark ? "71%" : "79%") + ")",
        );
      }
    }
  } else if (kind === "laptop") {
    rect(0, 0, 768, 512, "#111827");
    rect(0, 0, 768, 46, "#485068");
    rect(321, 0, 126, 37, "#08080b");
    c.save();
    c.translate(18, 5);
    c.scale(1.4, 1.4);
    c.fillStyle = "white";
    c.fill(new Path2D(appleLogoPath));
    c.restore();
    text("Terminal", 145, 34, 31, "white");
    const lines = ["> npm run dev", "  compiling...", "  ready", "> git status", "  clean"];
    for (let i = 0; i < lines.length; i++) {
      const count = ((seconds * 12 + 32) % 80) - i * 14;
      if (count >= 0) {
        c.font = "bold 65px monospace";
        c.textAlign = "left";
        c.fillStyle = i % 3 ? "#b7c7ef" : "#61ebd5";
        c.fillText(lines[i].slice(0, count) + (count < 14 ? "_" : ""), 42, 128 + i * 82);
      }
    }
  } else if (kind === "apple") {
    c.clearRect(0, 0, 768, 512);
    c.scale(32, 512 / 24);
    c.fillStyle = "#141418";
    c.fill(new Path2D(appleLogoPath));
  } else if (kind === "book") {
    rect(0, 0, 768, 512, "#e06339");
    text("CV", 394, 348, 285, "#fff6d0");
  } else if (kind === "logo") {
    c.clearRect(0, 0, 768, 512);
    c.scale(3.5, 5);
    c.fillStyle = dark ? "#abfaff" : "#174572";
    c.fill(new Path2D(logoPath));
  }
  return canvas;
}
