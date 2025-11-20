import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle, useLanguage } from "@/components/language-toggle";
import { useTranslation } from "@/lib/translations";
import HomePage from "@/pages/home";
import NotFound from "@/pages/not-found";
import { Sparkles } from "lucide-react";

function Router() {
  const { language, changeLanguage } = useLanguage();
  const t = useTranslation(language);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-semibold" data-testid="text-app-title">
                {t.appTitle}
              </h1>
              <p className="text-xs text-muted-foreground">{t.appSubtitle}</p>
            </div>
            <h1 className="text-lg font-semibold sm:hidden" data-testid="text-app-title-mobile">
              {t.appTitle}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle language={language} onLanguageChange={changeLanguage} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Switch>
          <Route path="/">
            <HomePage language={language} />
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
