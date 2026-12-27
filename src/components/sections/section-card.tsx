import type { ReactNode } from "react";
import * as motion from "motion/react-client";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

type SectionCardProps = {
  item: { title: string; subtitle: string; tag: string };
  index: number;
  children: ReactNode;
  className?: string;
};

export default function SectionCard({ item, index, children, className }: SectionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1, ease: "easeOut" }}
      viewport={{ once: true, margin: "-50px" }}
    >
      <Card className={className}>
        <CardHeader className="pb-3">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
            <div className="space-y-1">
              <CardTitle className="text-xl font-bold tracking-tight">{item.title}</CardTitle>
              <div className="text-base font-medium text-muted-foreground">{item.subtitle}</div>
            </div>
            <Badge variant="secondary" className="w-fit font-mono text-xs font-normal">
              {item.tag}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </motion.div>
  );
}
