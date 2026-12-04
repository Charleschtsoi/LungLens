"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { provenanceBadgeClassName, type ImpactRow } from "@/lib/provenance-ui";
import type { TranslateFn } from "@/lib/results-view-model";

interface ProvenanceImpactCardProps {
  rows: ImpactRow[];
  t: TranslateFn;
}

export function ProvenanceImpactCard({ rows, t }: ProvenanceImpactCardProps) {
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-base">{t("results.impact.title")}</CardTitle>
        <CardDescription className="text-sm">{t("results.impact.subtitle")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="hidden gap-1 border-b pb-2 font-medium text-muted-foreground md:grid md:grid-cols-3">
          <span>{t("results.impact.colSection")}</span>
          <span>{t("results.impact.colSource")}</span>
          <span className="text-right md:text-left">{t("results.impact.colRun")}</span>
        </div>
        {rows.map((row) => (
          <div
            key={row.section}
            className="grid grid-cols-1 gap-1 border-b pb-2 last:border-b-0 md:grid-cols-3"
          >
            <p className="font-medium text-foreground">{row.section}</p>
            <p>
              {row.sourceKind != null ? (
                <span className={provenanceBadgeClassName(row.sourceKind)}>{row.source}</span>
              ) : (
                <span className="text-muted-foreground">{row.source}</span>
              )}
            </p>
            <p className="text-muted-foreground md:text-left">{row.status}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
