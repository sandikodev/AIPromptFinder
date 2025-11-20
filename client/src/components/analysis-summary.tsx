import { Card } from "@/components/ui/card";
import { Brain } from "lucide-react";
import type { Language } from "@/components/language-toggle";
import { useTranslation } from "@/lib/translations";

interface AnalysisSummaryProps {
  summary: string;
  language: Language;
}

export function AnalysisSummary({ summary, language }: AnalysisSummaryProps) {
  const t = useTranslation(language);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Brain className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-semibold">{t.summary}</h2>
      </div>
      <Card className="p-6">
        <p className="text-base leading-relaxed" data-testid="text-summary">
          {summary}
        </p>
      </Card>
    </div>
  );
}
