"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { SectionHeader } from "./section-header";
import { cn } from "@/lib/utils";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { PROJECTS, Project } from "@/data/projects";

const tiltOptions = {
  max: 5,
  speed: 400,
  glare: true,
  "max-glare": 0.2,
  gyroscope: false,
};

const ProjectsSection = () => {
  const [isDesktop, setIsDesktop] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent | MediaQueryList) =>
      setIsDesktop(
        e instanceof MediaQueryListEvent ? e.matches : media.matches
      );
    handler(media);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, []);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const setup = () => {
        const section = sectionRef.current;
        const track = trackRef.current;
        if (!section || !track) return;

        const distance = track.scrollWidth - section.clientWidth;
        ScrollTrigger.getById("projects-horizontal")?.kill();
        gsap.set(track, { x: 0 });
        if (distance <= 0) return;

        gsap.to(track, {
          x: -distance,
          ease: "none",
          scrollTrigger: {
            id: "projects-horizontal",
            trigger: section,
            start: "top 30%",
            end: () => `+=${distance + window.innerHeight}`,
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      };

      setup();
      ScrollTrigger.addEventListener("refreshInit", setup);

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", setup);
        ScrollTrigger.getById("projects-horizontal")?.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="projects"
      className="relative py-16 md:py-24"
    >
      <SectionHeader
        id="projects"
        title="Projects"
        desc="Selected web, mobile, and desktop projects."
        className="mx-auto max-w-7xl px-4 md:px-8"
      />
      <div
        ref={sectionRef}
        className="mt-10 w-full overflow-x-hidden"
      >
        <div
          ref={trackRef}
          className="mx-auto flex w-max snap-x snap-mandatory gap-8 overflow-visible pb-6"
        >
          {PROJECTS.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isDesktop={isDesktop}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

type ProjectCardProps = {
  project: Project;
  isDesktop: boolean;
};

const ProjectCard = ({ project, isDesktop }: ProjectCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    import("vanilla-tilt").then(({ default: VanillaTilt }) => {
      VanillaTilt.init(card, tiltOptions);
    });
  }, []);

  return (
    <article
      className="relative flex snap-start flex-col overflow-hidden rounded-3xl"
      style={{
        width: "min(90vw, 38rem)",
        maxWidth: isDesktop ? "calc(100vw - 2rem)" : "calc(100vw - 4rem)",
        minWidth: "260px",
        flex: "1 0 auto",
        WebkitMaskImage: "-webkit-radial-gradient(white, black)",
      }}
    >
      <div
        ref={cardRef}
        className={cn(
          "relative flex min-h-[22rem] flex-1 flex-col gap-4 rounded-3xl p-6 md:min-h-[26rem]",
          "shadow-lg transition-transform duration-300 hover:-translate-y-2",
          "[transform-style:preserve-3d] [transform:perspective(1000px)] overflow-hidden"
        )}
        style={{
          background: `linear-gradient(90deg, ${project.gradient[0]} 0%, ${project.gradient[1]} 100%)`,
        }}
      >
        <Image
          src="/assets/project-bg.svg"
          alt=""
          className="absolute top-0 left-0 w-full h-full opacity-20 rounded-3xl object-cover pointer-events-none"
          fill
          loading="eager"
        />
        <a
          href={project.url}
          target="_blank"
          rel="noreferrer"
          aria-label={project.name}
          className="absolute inset-0 z-20 rounded-3xl link focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        />
        <h3
          className="pointer-events-none z-10 text-xl font-medium text-white sm:text-2xl"
          style={{ transform: "translateZ(3rem)" }}
        >
          {project.name}
        </h3>
        <div className="pointer-events-none relative mx-1 min-h-28 flex-1 sm:mx-3">
          <Image
            src={`/assets/projects/${project.imageFile}?v=2`}
            alt=""
            className="object-contain object-center"
            sizes="(min-width: 768px) 536px, calc(100vw - 7.5rem)"
            fill
          />
        </div>
        <p
          className="pointer-events-none z-10 text-sm text-white"
          style={{ transform: "translateZ(0.8rem)" }}
        >
          <span className="hidden sm:inline">{project.description}</span>
          <span className="sm:hidden">{project.shortDescription}</span>
        </p>
      </div>
    </article>
  );
};

export default ProjectsSection;
