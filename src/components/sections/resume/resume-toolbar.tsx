import { motion } from "motion/react";
import { Download, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cvAssets } from "@/data/assets";
import { cn } from "@/lib/utils";

type ToolbarProps = {
  numPages: number | null;
  scale: number;
  onZoom: (scale: number) => void;
};

export default function ResumeToolbar({ numPages, scale, onZoom }: ToolbarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      viewport={{ once: true }}
      className={cn(
        "flex items-center justify-between gap-3 mb-4 px-4 py-3 rounded-xl",
        "bg-card border border-border shadow-sm flex-wrap"
      )}
    >
      <div className="flex items-center gap-2">
        <span role="status" className="text-sm text-muted-foreground tabular-nums min-w-[80px]">
          {numPages === null ? "Preview unavailable" : numPages === 0 ? "Loading..." : numPages === 1 ? "1 page" : `${numPages} pages`}
        </span>
      </div>

      {/* Zoom + Download */}
      <div className="flex max-w-full flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Zoom out"
          onClick={() => onZoom(+(scale - 0.2).toFixed(1))}
          disabled={!numPages || scale <= 0.6}
          className="h-8 w-8"
        >
          <ZoomOut size={16} />
        </Button>
        <span className="text-xs text-muted-foreground w-12 text-center tabular-nums">
          {Math.round(scale * 100)}%
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label="Zoom in"
          onClick={() => onZoom(+(scale + 0.2).toFixed(1))}
          disabled={!numPages || scale >= 2}
          className="h-8 w-8"
        >
          <ZoomIn size={16} />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        <Button asChild className="gap-2 h-8 px-4 text-sm">
          <a href={cvAssets.path} download={cvAssets.fileName}>
            <Download size={15} />
            Download CV
          </a>
        </Button>
      </div>
    </motion.div>
  );
}
