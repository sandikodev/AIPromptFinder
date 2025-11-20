import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { FileUploadZone } from "@/components/file-upload-zone";
import { FilePreview } from "@/components/file-preview";
import { AnalysisSummary } from "@/components/analysis-summary";
import { PromptDisplay } from "@/components/prompt-display";
import { AnalysisLoading } from "@/components/analysis-loading";
import { HistorySidebar } from "@/components/history-sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { FileUp, RefreshCw } from "lucide-react";
import type { Language } from "@/components/language-toggle";
import { useTranslation } from "@/lib/translations";
import type { Analysis, PlatformPrompts } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { normalizeAnalysis, normalizeAnalyses } from "@/lib/normalize-analysis";

interface HomePageProps {
  language: Language;
}

export default function HomePage({ language }: HomePageProps) {
  const t = useTranslation(language);
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<Analysis | null>(null);

  const { data: rawAnalyses = [] } = useQuery<any[]>({
    queryKey: ["/api/analyses"],
  });

  const analyses: Analysis[] = normalizeAnalyses(rawAnalyses);

  const analyzeMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await apiRequest("POST", "/api/analyze", formData);
      return normalizeAnalysis(response);
    },
    onSuccess: (data) => {
      setCurrentAnalysis(data);
      queryClient.invalidateQueries({ queryKey: ["/api/analyses"] });
      toast({
        title: language === "id" ? "Analisis Selesai" : "Analysis Complete",
        description:
          language === "id"
            ? "Prompt telah dihasilkan untuk semua platform"
            : "Prompts generated for all platforms",
      });
    },
    onError: (error: Error) => {
      toast({
        title: language === "id" ? "Analisis Gagal" : "Analysis Failed",
        description: error.message || t.errors.analysisFailed,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/analyses/${id}`, null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analyses"] });
      if (currentAnalysis && analyses.find((a) => a.id === currentAnalysis.id)) {
        setCurrentAnalysis(null);
      }
    },
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/analyses", null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analyses"] });
      setCurrentAnalysis(null);
    },
  });

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setCurrentAnalysis(null);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setCurrentAnalysis(null);
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      analyzeMutation.mutate(selectedFile);
    }
  };

  const handleNewAnalysis = () => {
    setSelectedFile(null);
    setCurrentAnalysis(null);
  };

  const handleSelectHistory = (analysis: Analysis) => {
    setCurrentAnalysis(analysis);
    setSelectedFile(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="grid lg:grid-cols-[1fr_320px] gap-8">
          {/* Main Content */}
          <div className="space-y-8">
            {/* Upload Section */}
            {!currentAnalysis && (
              <div className="space-y-6">
                <FileUploadZone
                  onFileSelect={handleFileSelect}
                  selectedFile={selectedFile}
                  onClearFile={handleClearFile}
                  language={language}
                  disabled={analyzeMutation.isPending}
                />

                {selectedFile && (
                  <>
                    <FilePreview file={selectedFile} />
                    <div className="flex justify-center">
                      <Button
                        size="lg"
                        onClick={handleAnalyze}
                        disabled={analyzeMutation.isPending}
                        data-testid="button-analyze"
                        className="gap-2"
                      >
                        {analyzeMutation.isPending ? (
                          <>
                            <RefreshCw className="h-5 w-5 animate-spin" />
                            {t.analyzing}...
                          </>
                        ) : (
                          <>
                            <FileUp className="h-5 w-5" />
                            {t.analyzeButton}
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Loading State */}
            {analyzeMutation.isPending && selectedFile && (
              <AnalysisLoading fileName={selectedFile.name} language={language} />
            )}

            {/* Analysis Results */}
            {currentAnalysis && !analyzeMutation.isPending && (
              <div className="space-y-8">
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    onClick={handleNewAnalysis}
                    data-testid="button-new-analysis"
                    className="gap-2"
                  >
                    <FileUp className="h-4 w-4" />
                    {t.newAnalysis}
                  </Button>
                </div>

                <AnalysisSummary summary={currentAnalysis.summary} language={language} />

                <PromptDisplay
                  prompts={currentAnalysis.prompts as PlatformPrompts}
                  language={language}
                />
              </div>
            )}
          </div>

          {/* History Sidebar */}
          <HistorySidebar
            analyses={analyses}
            onSelectAnalysis={handleSelectHistory}
            onDeleteAnalysis={(id) => deleteMutation.mutate(id)}
            onClearHistory={() => clearHistoryMutation.mutate()}
            language={language}
            className="space-y-4"
          />
        </div>
      </div>
    </div>
  );
}
