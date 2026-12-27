import { useEffect, useRef } from "react";
import type VanillaTilt from "vanilla-tilt";
import Image from "next/image";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

const tiltOptions = {
  max: 5,
  speed: 400,
  glare: true,
  "max-glare": 0.2,
  gyroscope: false,
};

type ProjectCardProps = {
  project: Project;
  tiltEnabled: boolean;
};

export const ProjectCard = ({ project, tiltEnabled }: ProjectCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || !tiltEnabled) return;

    let tilt: VanillaTilt | undefined;
    let disposed = false;
    import("vanilla-tilt").then(({ default: Tilt }) => {
      if (!disposed) tilt = new Tilt(card, tiltOptions);
    });

    return () => {
      disposed = true;
      tilt?.destroy();
      card.querySelector(".js-tilt-glare")?.remove();
    };
  }, [tiltEnabled]);

  return (
    <article
      className="relative flex max-w-[calc(100vw-4rem)] md:max-w-[calc(100vw-2rem)] snap-start flex-col overflow-hidden rounded-3xl"
      style={{
        width: "min(90vw, 38rem)",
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
          sizes="(min-width: 768px) 608px, 90vw"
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
