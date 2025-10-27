import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, AlertTriangle, TrendingUp } from "lucide-react";
import type { SeoScore } from "@shared/schema";

interface SeoScoreProps {
  score: SeoScore;
}

export function SeoScore({ score }: SeoScoreProps) {
  const getScoreColor = (overall: number) => {
    if (overall >= 80) return "text-green-600 dark:text-green-400";
    if (overall >= 60) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreLabel = (overall: number) => {
    if (overall >= 80) return "Excellent";
    if (overall >= 60) return "Good";
    if (overall >= 40) return "Needs Work";
    return "Poor";
  };

  const getProgressColor = (overall: number) => {
    if (overall >= 80) return "bg-green-500";
    if (overall >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <Card data-testid="card-seo-score">
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              SEO Score
            </CardTitle>
            <CardDescription>Overall performance analysis</CardDescription>
          </div>
          <div className="text-right">
            <div className={`text-4xl font-bold ${getScoreColor(score.overall)}`} data-testid="text-overall-score">
              {score.overall}
            </div>
            <div className="text-sm text-muted-foreground">{getScoreLabel(score.overall)}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h4 className="text-sm font-semibold">Category Breakdown</h4>
          {score.breakdown.map((category) => {
            const percentage = Math.round((category.score / category.maxScore) * 100);
            return (
              <div key={category.category} className="space-y-2" data-testid={`breakdown-${category.category.toLowerCase().replace(/\s+/g, "-")}`}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{category.category}</span>
                  <span className="text-muted-foreground">
                    {category.score}/{category.maxScore}
                  </span>
                </div>
                <div className="relative">
                  <Progress value={percentage} className="h-2" />
                  <div 
                    className={`absolute inset-0 h-2 rounded-full ${getProgressColor(percentage)}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                {category.issues.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {category.issues.map((issue, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                        <span>{issue}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {score.recommendations.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Top Recommendations
            </h4>
            <div className="space-y-2">
              {score.recommendations.map((rec, idx) => (
                <div 
                  key={idx} 
                  className="flex items-start gap-2 rounded-md bg-muted p-3 text-sm"
                  data-testid={`recommendation-${idx}`}
                >
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
