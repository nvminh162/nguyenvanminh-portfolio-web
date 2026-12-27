"use client";

import { useLayoutEffect, useRef } from "react";
import { useInView } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { useMediaQuery } from "@/hooks/use-media-query";
import { PROJECTS } from "@/data/projects";
import { SectionHeader } from "../section-header";
import { ProjectCard } from "./project-card";

export default function ProjectsSection() {
  const canTilt = useMediaQuery("(pointer: fine) and (prefers-reduced-motion: no-preference)");
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const nearProjects = useInView(sectionRef, { once: true, margin: "600px 0px" });

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    gsap.registerPlugin(ScrollTrigger);
    const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);
    const ctx = gsap.context(() => {
      // Recalculate the distance on refresh without rebuilding the pin.
      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          id: "projects-horizontal",
          trigger: section,
          start: "top 30%",
          end: () => `+=${distance() ? distance() + window.innerHeight : 0}`,
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    }, section);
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
              tiltEnabled={canTilt && nearProjects}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
