"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { footer } from "./config";
import { Button } from "@/components/ui/button";
import { config } from "@/data/config";
import comingSoonAnim from "../../../public/assets/lottie/developer.json";
import { Modal, ModalTrigger } from "../ui/animated-modal";
import CustomModal from "../custom-modal";

function Footer() {
  // The prerendered page may have been built in the previous year.
  const [year, setYear] = useState<number>();
  useEffect(() => {
    function updateYear() {
      const now = new Date();
      setYear(now.getFullYear());
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(updateYear, tomorrow.getTime() - now.getTime());
    }
    let timer = window.setTimeout(updateYear, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <footer className="flex w-full shrink-0 flex-col items-center gap-2 border-t border-border px-4 py-6 sm:flex-row md:px-6 sm:justify-between">
      <div></div>
      
      <p className="text-xs text-gray-500 dark:text-gray-400">
        © {year} {config.author}. All rights reserved.
      </p>

      <nav className="flex gap-4 sm:gap-6 z-10">
        {footer.map((link, index) => {
          const { title, href } = link;
          const isComingSoon = title.toLowerCase() === "blog"

          if (isComingSoon) {
            return (
              <Modal key={`modal_${index}`}>
                <ModalTrigger className="bg-transparent p-0 text-xs underline-offset-4 hover:underline">
                  <span className="p-0 h-auto text-xs">{title}</span>
                </ModalTrigger>
                <CustomModal animationData={comingSoonAnim} />
              </Modal>
            );
          }

          return (
            <Link className="text-xs underline-offset-4 hover:underline" href={href} key={`l_${index}`}>
              <Button variant={"link"} className="p-0 h-auto text-xs">
                {title}
              </Button>
            </Link>
          );
        })}
      </nav>
    </footer>
  );
}

export default Footer;
