"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import NyanCat from "./nyan-cat";

const DeveloperMode = dynamic(() => import("./developer-mode"), { ssr: false });

const EasterEggs = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) return;
    let prefix = "";
    let taps = 0;
    let last = 0;
    function unlock(event: KeyboardEvent | MouseEvent) {
      const target = event.target;
      const blocked = event.ctrlKey || event.altKey || event.metaKey || location.pathname !== "/" ||
        document.querySelector('[role="dialog"],[role="menu"]');
      if (blocked || event.timeStamp - last > 1000) {
        taps = 0;
        prefix = "";
      }
      if (blocked) return;
      if (event instanceof KeyboardEvent) {
        taps = 0;
        if (event.isComposing || event.repeat || event.defaultPrevented ||
            (target instanceof Element && target.closest("input,textarea,select,[contenteditable],[role=textbox]"))) {
          prefix = "";
          return;
        }
        const key = event.key.toLowerCase();
        // The existing single-key cat shortcut also uses N.
        if (prefix === "mi" && key === "n") event.preventDefault();
        prefix = key === "m" ? "m" : key === "minh"[prefix.length] ? prefix + key : "";
        if (prefix === "minh") setOpen(true);
      } else {
        prefix = "";
        taps = target instanceof Element && target.closest("#nvm-logo") ? taps + 1 : 0;
        if (taps === 5) setOpen(true);
      }
      last = event.timeStamp;
    }
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("click", unlock);
    return () => {
      window.removeEventListener("keydown", unlock, true);
      window.removeEventListener("click", unlock);
    };
  }, [open]);

  useEffect(() => {
    if (Object.getOwnPropertyDescriptor(window, "faiq")) return;
    console.log(
      "%cPortfolio easter egg ✨ Type faiq and hit Enter.",
      "color: #FFD700; font-size: 16px; font-weight: bold; background-color: black; padding: 10px; border-radius: 10px;"
    );

    for (const name of ["faiq", "Faiq", "FAIQ"]) {
      if (Object.getOwnPropertyDescriptor(window, name)) continue;
      Object.defineProperty(window, name, {
        get() {
          console.log(
            "%c✨ Abra Kadabra! Click back into the page and press N to summon Nyan Cat. 🐱",
            "color: #FF69B4; font-size: 16px; font-weight: bold; background-color: black; padding: 10px; border-radius: 10px;"
          );
          return "";
        },
      });
    }
  }, []);

  return open ? <DeveloperMode onClose={() => setOpen(false)} /> : <NyanCat />;
};

export default EasterEggs;
