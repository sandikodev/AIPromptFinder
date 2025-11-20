import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";
import type { Language } from "@/components/language-toggle";
import { useTranslation } from "@/lib/translations";

interface AnalysisLoadingProps {
  fileName: string;
  language: Language;
}

export function AnalysisLoading({ fileName, language }: AnalysisLoadingProps) {
  const t = useTranslation(language);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-lg" data-testid="text-analyzing">
              {t.analyzing}...
            </h3>
            <p className="text-sm text-muted-foreground truncate">{fileName}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Card className="p-6">
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </Card>
      </div>

      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
        <Card className="p-6">
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </Card>
      </div>
    </div>
  );
}
