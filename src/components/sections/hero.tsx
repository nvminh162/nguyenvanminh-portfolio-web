import Image from "next/image";
import Link from "next/link";
import { File } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { config } from "@/data/config";
import { buttonVariants } from "../ui/button";
import ScrollDownIcon from "../scroll-down-icon";
import SectionWrapper from "../ui/section-wrapper";

const HeroSection = () => (
  <SectionWrapper id="hero">
    <div className="flex min-h-svh flex-col gap-7 px-5 pt-24 pb-6 sm:px-8 md:gap-10 md:pt-28 md:pb-8">
      <div className="mx-auto grid w-full max-w-5xl flex-1 content-center items-center justify-items-center gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:gap-10">
        <div id="portrait-frame" className="relative aspect-square w-[clamp(9rem,42vw,13rem)] rounded-full border border-slate-300/70 bg-white/70 p-1.5 shadow-[0_16px_48px_-16px_rgba(15,23,42,0.35)] md:col-start-2 md:row-start-1 md:w-[clamp(13rem,26vw,21rem)] md:p-2.5 dark:border-white/15 dark:bg-white/10 dark:shadow-[0_0_72px_-20px_rgba(96,165,250,0.35)]">
          <div className="relative size-full overflow-hidden rounded-full">
            <Image
              src="https://avatars.githubusercontent.com/u/121565657?v=4"
              alt="Nguyen Van Minh portrait"
              fill
              sizes="(min-width: 1280px) 21rem, (min-width: 768px) 26vw, (min-width: 500px) 13rem, 42vw"
              className="object-cover"
              preload
            />
          </div>
        </div>

        <div className="w-full min-w-0 text-center md:col-start-1 md:row-start-1 md:text-left">
          <p className="font-sans text-sm font-semibold text-slate-600 sm:text-base dark:text-slate-300">
            Hi, I am
          </p>
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <h1 className="mt-2 font-display text-[clamp(2.5rem,12vw,5.5rem)] leading-none tracking-[-0.055em] text-foreground md:text-[clamp(3.25rem,6.75vw,6rem)]">
                {config.author}
              </h1>
            </TooltipTrigger>
            <TooltipContent side="top" className="dark:bg-white dark:text-black">
              theres something waiting for you in devtools
            </TooltipContent>
          </Tooltip>
          <p className="mt-3 font-sans text-base text-slate-600 sm:text-lg dark:text-slate-300">
            {config.role}
          </p>

          <div className="mx-auto mt-6 grid max-w-xs grid-cols-2 gap-2.5 font-sans sm:flex sm:max-w-none sm:flex-wrap sm:justify-center md:justify-start">
            <Link
              href="#resume"
              className={buttonVariants({ className: "col-span-2 h-11 gap-2 hover:bg-primary/90" })}
            >
              <File size={18} aria-hidden="true" />
              Resume
            </Link>
            <Tooltip delayDuration={300}>
              <TooltipTrigger asChild>
                <Link
                  href="#collaborate"
                  className={buttonVariants({ variant: "outline", className: "h-11 hover:bg-accent" })}
                >
                  Hire Me
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Collaborate with me for any projects or ideas.
              </TooltipContent>
            </Tooltip>
            <Tooltip delayDuration={300}>
              <TooltipTrigger asChild>
                <Link
                  href="#contact"
                  className={buttonVariants({ variant: "outline", className: "h-11 hover:bg-accent" })}
                >
                  Contact Me
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Contact me for any questions or collaborations.
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="min-h-[50px] self-center [@media(max-height:36rem)]:hidden">
        <ScrollDownIcon />
      </div>
    </div>
  </SectionWrapper>
);

export default HeroSection;
