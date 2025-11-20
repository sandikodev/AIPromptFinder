import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { History, Trash2, FileImage, FileVideo, FileText, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Language } from "@/components/language-toggle";
import { useTranslation } from "@/lib/translations";
import type { Analysis } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { id as idLocale, enUS } from "date-fns/locale";

interface HistorySidebarProps {
  analyses: Analysis[];
  onSelectAnalysis: (analysis: Analysis) => void;
  onDeleteAnalysis: (id: string) => void;
  onClearHistory: () => void;
  language: Language;
  className?: string;
}

export function HistorySidebar({
  analyses,
  onSelectAnalysis,
  onDeleteAnalysis,
  onClearHistory,
  language,
  className,
}: HistorySidebarProps) {
  const t = useTranslation(language);
  const locale = language === "id" ? idLocale : enUS;

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) return FileImage;
    if (fileType.startsWith("video/")) return FileVideo;
    if (fileType === "application/pdf") return FileText;
    return FileText;
  };

  const getFileTypeLabel = (fileType: string) => {
    if (fileType.startsWith("image/")) return t.fileTypes.image;
    if (fileType.startsWith("video/")) return t.fileTypes.video;
    if (fileType === "application/pdf") return t.fileTypes.pdf;
    return "File";
  };

  const HistoryContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">{t.history}</h2>
        </div>
        {analyses.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearHistory}
            data-testid="button-clear-history"
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      {analyses.length === 0 ? (
        <Card className="p-8 flex flex-col items-center justify-center text-center gap-3">
          <div className="p-3 rounded-full bg-muted">
            <History className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-medium mb-1">{t.noHistory}</h3>
            <p className="text-sm text-muted-foreground">{t.noHistoryDesc}</p>
          </div>
        </Card>
      ) : (
        <ScrollArea className="flex-1">
          <div className="space-y-2">
            {analyses.map((analysis) => {
              const FileIcon = getFileIcon(analysis.fileType);
              return (
                <Card
                  key={analysis.id}
                  className="p-4 hover-elevate cursor-pointer transition-all"
                  onClick={() => onSelectAnalysis(analysis)}
                  data-testid={`history-item-${analysis.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-md bg-primary/10 shrink-0">
                      <FileIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className="font-medium text-sm truncate">
                          {analysis.fileName}
                        </h4>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteAnalysis(analysis.id);
                          }}
                          data-testid={`button-delete-${analysis.id}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs">
                          {getFileTypeLabel(analysis.fileType)}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(analysis.timestamp), {
                            addSuffix: true,
                            locale,
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className={cn("hidden lg:block", className)}>
        <HistoryContent />
      </div>

      {/* Mobile Sheet */}
      <Sheet>
        <SheetTrigger asChild className="lg:hidden">
          <Button
            variant="outline"
            size="icon"
            data-testid="button-history-mobile"
            className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg"
          >
            <History className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[80vh]">
          <SheetHeader className="mb-4">
            <SheetTitle>{t.history}</SheetTitle>
          </SheetHeader>
          <HistoryContent />
        </SheetContent>
      </Sheet>
    </>
  );
}
