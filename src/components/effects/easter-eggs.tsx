"use client";
import { useEffect } from "react";
import NyanCat from "./nyan-cat";

const EasterEggs = () => {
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

  return <NyanCat />;
};

export default EasterEggs;
