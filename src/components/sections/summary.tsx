import { SUMMARY_CARDS } from "@/data/summary";
import SectionWrapper from "../ui/section-wrapper";
import SectionCard from "./section-card";
import { SectionHeader } from "./section-header";

export default function SummarySection() {
  return (
    <SectionWrapper id="summary" className="flex min-h-dvh flex-col items-center justify-center py-20">
      <div className="mx-auto w-full max-w-4xl px-4 md:px-8">
        <SectionHeader id="summary" title="Summary" className="mb-12 md:mb-16" />
        <div className="grid gap-8">
          {SUMMARY_CARDS.map((summary, index) => (
            <SectionCard key={summary.id} item={summary} index={index}>
              <div className="space-y-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                {summary.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {summary.funFact && (
                  <div className="space-y-4 pt-2">
                    <h4 className="font-bold text-card-foreground">Fun Fact</h4>
                    {summary.funFact.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                )}
              </div>
            </SectionCard>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
