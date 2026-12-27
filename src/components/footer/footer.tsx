"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { config } from "@/data/config";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

const BlogAnimation = dynamic(() => import("./blog-animation"), { ssr: false });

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

      <Dialog>
        <DialogTrigger className="cursor-can-hover text-xs underline-offset-4 hover:underline">
          Blog
        </DialogTrigger>
        <DialogContent
          data-lenis-prevent
          className="max-h-[80dvh] w-[calc(100%-2rem)] justify-items-center gap-6 overflow-y-auto rounded-2xl bg-white p-6 text-center md:p-10 dark:bg-neutral-950"
        >
          <div aria-hidden="true" className="mt-[-4rem] -mb-4 aspect-square w-44 md:w-52">
            <BlogAnimation />
          </div>
          <div className="space-y-2">
            <DialogTitle className="text-xl">Heads up! Fun stuff loading…</DialogTitle>
            <DialogDescription>We&apos;re brewing the next drop—grab a coffee and stick around.</DialogDescription>
          </div>
          <DialogClose asChild>
            <Button>Got it</Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </footer>
  );
}

export default Footer;
