"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useInView } from "motion/react";
import { Loader2 } from "lucide-react";
import { SectionHeader } from "../section-header";
import SectionWrapper from "@/components/ui/section-wrapper";
import ResumeToolbar from "./resume-toolbar";
import { cvAssets } from "@/data/assets";

const ResumePdfViewer = dynamic(() => import("./resume-pdf-viewer"), { ssr: false });

const ResumeSection = () => {
  const viewerRef = useRef<HTMLDivElement>(null);
  const nearResume = useInView(viewerRef, { once: true, margin: "600px 0px" });
  // Zero means pending. A failed preview must leave the download link available.
  const [numPages, setNumPages] = useState<number | null>(0);
  const [scale, setScale] = useState(1);

  return (
    <SectionWrapper
      id="resume"
      className="flex flex-col items-center justify-center py-20 min-h-screen"
    >
      <div className="w-full max-w-5xl px-4 md:px-8 mx-auto">
        <SectionHeader
          id="resume"
          title="Resume"
          desc="My curriculum vitae — feel free to download a copy."
          className="mb-12 md:mb-16 mt-0"
        />

        <ResumeToolbar numPages={numPages} scale={scale} onZoom={setScale} />

        {/* Reserve the viewer height so deferred PDF loading does not shift later anchors. */}
        <motion.div
          ref={viewerRef}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          viewport={{ once: true }}
          className="relative h-[82dvh] rounded-2xl bg-card text-card-foreground border border-border shadow-md"
        >
          {numPages === null ? (
            <p className="grid h-full place-items-center px-4 text-center">
              Could not display the CV. Try downloading it instead.
            </p>
          ) : (
            <>
              {numPages === 0 && (
                <div className="absolute inset-0 grid place-items-center">
                  <Loader2 className="animate-spin text-muted-foreground" size={32} />
                </div>
              )}
              {nearResume && (
                <ResumePdfViewer file={cvAssets.path} scale={scale} numPages={numPages} onLoad={setNumPages} />
              )}
            </>
          )}
        </motion.div>
      </div>
    </SectionWrapper>
  );
};

export default ResumeSection;
