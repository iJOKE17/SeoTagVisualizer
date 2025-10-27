import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { StatusOverview } from "@/components/StatusOverview";
import { GooglePreview } from "@/components/GooglePreview";
import { SocialPreviews } from "@/components/SocialPreviews";
import { MetaTagSection } from "@/components/MetaTagSection";
import { SeoScore } from "@/components/SeoScore";
import { StructuredDataSection } from "@/components/StructuredDataSection";
import { analyzeUrlSchema, type AnalyzeUrlRequest, type SeoAnalysisResult } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [result, setResult] = useState<SeoAnalysisResult | null>(null);
  const { toast } = useToast();

  const form = useForm<AnalyzeUrlRequest>({
    resolver: zodResolver(analyzeUrlSchema),
    defaultValues: {
      url: "",
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (data: AnalyzeUrlRequest) => {
      const response = await apiRequest("POST", "/api/analyze", data);
      return (await response.json()) as SeoAnalysisResult;
    },
    onSuccess: (data) => {
      setResult(data);
      toast({
        title: "Analysis Complete",
        description: `Found ${data.stats.total} meta tags with ${data.stats.errors} errors and ${data.stats.warnings} warnings.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze the website. Please check the URL and try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AnalyzeUrlRequest) => {
    analyzeMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-bold">SEO Meta Tag Analyzer</h1>
          <p className="text-muted-foreground">
            Analyze and validate SEO meta tags for any website with instant feedback and live previews
          </p>
        </header>

        <Card className="sticky top-4 z-10 shadow-md" data-testid="card-url-input">
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex gap-2">
                          <Input
                            {...field}
                            placeholder="Enter website URL (e.g., https://example.com)"
                            className="flex-1"
                            disabled={analyzeMutation.isPending}
                            data-testid="input-url"
                          />
                          <Button
                            type="submit"
                            disabled={analyzeMutation.isPending}
                            data-testid="button-analyze"
                            className="min-w-[120px]"
                          >
                            {analyzeMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Analyzing
                              </>
                            ) : (
                              <>
                                <Search className="w-4 h-4 mr-2" />
                                Analyze
                              </>
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {analyzeMutation.isPending && (
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Fetching meta tags...
                  </div>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>

        {result && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <SeoScore score={result.score} />

            <StatusOverview stats={result.stats} />

            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Preview</h2>
              <div className="space-y-6">
                <GooglePreview
                  title={result.basic?.title?.content}
                  description={result.basic?.description?.content}
                  url={result.url}
                />
                <SocialPreviews
                  ogTitle={result.openGraph?.["og:title"]?.content}
                  ogDescription={result.openGraph?.["og:description"]?.content}
                  ogImage={result.openGraph?.["og:image"]?.content}
                  ogUrl={result.openGraph?.["og:url"]?.content}
                  twitterTitle={result.twitter?.["twitter:title"]?.content}
                  twitterDescription={result.twitter?.["twitter:description"]?.content}
                  twitterImage={result.twitter?.["twitter:image"]?.content}
                />
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Meta Tag Details</h2>
              <div className="space-y-4">
                <MetaTagSection
                  title="Basic Meta Tags"
                  tags={result.basic}
                  defaultOpen={true}
                />
                <MetaTagSection
                  title="Open Graph Tags"
                  tags={result.openGraph}
                />
                <MetaTagSection
                  title="Twitter Card Tags"
                  tags={result.twitter}
                />
              </div>
            </div>

            <StructuredDataSection structuredData={result.structuredData} />
          </div>
        )}

        {!result && !analyzeMutation.isPending && (
          <div className="text-center py-16 space-y-4">
            <Search className="w-16 h-16 mx-auto text-muted-foreground" />
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Ready to Analyze</h3>
              <p className="text-muted-foreground">
                Enter a website URL above to get started with SEO meta tag analysis
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
