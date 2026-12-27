"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface ResumePdfViewerProps {
  file: string;
  scale: number;
  numPages: number;
  onLoad: (pages: number | null) => void;
}

export default function ResumePdfViewer({ file, scale, numPages, onLoad }: ResumePdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(0, Math.min(entry.contentRect.width - 32, 900)));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const fail = () => onLoad(null);

  function labelLinks() {
    // PDF.js appends annotation links asynchronously after React-PDF reports success.
    requestAnimationFrame(() => {
      const links = containerRef.current?.querySelectorAll<HTMLAnchorElement>(
        'a[href]:empty:not([aria-label], [aria-labelledby], [title])',
      );
      links?.forEach((link) => {
        link.setAttribute("aria-label", link.href.replace(/^https?:\/\//, ""));
      });
    });
  }

  return (
    <div
      ref={containerRef}
      data-lenis-prevent
      role="region"
      aria-label="CV preview"
      tabIndex={0}
      className="h-full overflow-auto py-6 scroll-smooth"
    >
      <Document
        file={file}
        onLoadSuccess={({ numPages }) => onLoad(numPages)}
        onSourceError={fail}
        onLoadError={fail}
        loading={null}
        className="mx-auto flex w-max flex-col items-center gap-6"
      >
        {width > 0 && Array.from({ length: numPages }, (_, index) => (
          <Page
            key={index}
            pageNumber={index + 1}
            width={width * scale}
            onRenderError={fail}
            onLoadError={fail}
            onRenderAnnotationLayerSuccess={labelLinks}
            className="shadow-lg"
          />
        ))}
      </Document>
    </div>
  );
}
