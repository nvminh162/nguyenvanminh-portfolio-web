import { useEffect, useState } from "react";

const timeZone = "Asia/Ho_Chi_Minh";
export const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone });
export const date = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone });

export function useMinute() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    function update() {
      clearTimeout(timer);
      if (document.hidden) return;
      setNow(new Date());
      timer = window.setTimeout(update, 60000 - Date.now() % 60000);
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return now;
}
