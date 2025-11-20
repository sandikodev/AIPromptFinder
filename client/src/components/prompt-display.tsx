import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Check, MessageSquare, Sparkles, Brain, Palette, Workflow } from "lucide-react";
import { SiOpenai, SiGoogle } from "react-icons/si";
import { cn } from "@/lib/utils";
import type { Language } from "@/components/language-toggle";
import { useTranslation } from "@/lib/translations";
import type { PlatformPrompts } from "@shared/schema";

interface PromptDisplayProps {
  prompts: PlatformPrompts;
  language: Language;
}

type Platform = keyof PlatformPrompts;

const platformConfig: Record<
  Platform,
  { icon: React.ComponentType<{ className?: string }>; color: string; label: string }
> = {
  chatgpt: { icon: SiOpenai, color: "text-green-600 dark:text-green-400", label: "ChatGPT" },
  claude: { icon: MessageSquare, color: "text-orange-600 dark:text-orange-400", label: "Claude" },
  gemini: { icon: SiGoogle, color: "text-blue-600 dark:text-blue-400", label: "Gemini" },
  canva: { icon: Palette, color: "text-purple-600 dark:text-purple-400", label: "Canva AI" },
  googleflow: { icon: Workflow, color: "text-indigo-600 dark:text-indigo-400", label: "Google Flow" },
};

export function PromptDisplay({ prompts, language }: PromptDisplayProps) {
  const t = useTranslation(language);
  const [copiedPlatform, setCopiedPlatform] = useState<Platform | null>(null);
  const [activeTab, setActiveTab] = useState<Platform>("chatgpt");

  const copyToClipboard = async (text: string, platform: Platform) => {
    await navigator.clipboard.writeText(text);
    setCopiedPlatform(platform);
    setTimeout(() => setCopiedPlatform(null), 2000);
  };

  const platforms = Object.keys(prompts) as Platform[];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h2 className="text-2xl font-semibold">{t.prompts}</h2>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as Platform)}>
        <TabsList className="w-full grid grid-cols-5 gap-2 h-auto p-1">
          {platforms.map((platform) => {
            const config = platformConfig[platform];
            const Icon = config.icon;
            return (
              <TabsTrigger
                key={platform}
                value={platform}
                className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 data-[state=active]:bg-accent"
                data-testid={`tab-${platform}`}
              >
                <Icon className={cn("h-4 w-4", config.color)} />
                <span className="text-xs sm:text-sm font-medium truncate">
                  {config.label}
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {platforms.map((platform) => {
          const config = platformConfig[platform];
          const Icon = config.icon;
          const prompt = prompts[platform];
          
          return (
            <TabsContent key={platform} value={platform} className="mt-4">
              <Card className="overflow-hidden">
                <div className="p-4 border-b bg-card flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className={cn("h-5 w-5 shrink-0", config.color)} />
                    <h3 className="font-medium truncate">{config.label}</h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className="text-xs">
                      {prompt.length} {t.characters}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(prompt, platform)}
                      data-testid={`button-copy-${platform}`}
                      className="gap-2"
                    >
                      {copiedPlatform === platform ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span className="hidden sm:inline">{t.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span className="hidden sm:inline">{t.copyPrompt}</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
                <div className="p-6">
                  <pre
                    className="whitespace-pre-wrap font-mono text-sm leading-relaxed"
                    data-testid={`text-prompt-${platform}`}
                  >
                    {prompt}
                  </pre>
                </div>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
