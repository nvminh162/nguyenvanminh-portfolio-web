import { SKILL_GROUPS } from "@/data/skills";
import SectionWrapper from "../ui/section-wrapper";
import SectionCard from "./section-card";
import { SectionHeader } from "./section-header";
import SkillUniverse from "./skill-universe";

export default function SkillsSection() {
  return (
    <SectionWrapper id="skills" className="flex min-h-dvh flex-col items-center justify-center py-20">
      <div className="mx-auto w-full max-w-4xl px-4 md:px-8">
        <SectionHeader id="skills" title="Skills" className="mb-6 md:mb-8" />
        <SkillUniverse />
        <div className="grid gap-8">
          {SKILL_GROUPS.map((group, index) => (
            <SectionCard
              key={group.id}
              item={group}
              index={index}
              className="transition-colors duration-300 hover:border-primary/20 hover:shadow-md"
            >
              <ul className="ml-4 list-outside list-disc space-y-2 text-base leading-relaxed text-muted-foreground md:text-lg">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <span className="font-semibold text-foreground">{item.label}:</span>{" "}
                    {item.value}
                  </li>
                ))}
              </ul>
            </SectionCard>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
