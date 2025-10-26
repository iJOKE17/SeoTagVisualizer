import { CheckCircle2, AlertTriangle, XCircle, Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { MetaTag } from "@shared/schema";

interface MetaTagItemProps {
  tag: MetaTag;
}

export function MetaTagItem({ tag }: MetaTagItemProps) {
  const [copied, setCopied] = useState(false);

  const getStatusIcon = () => {
    switch (tag.status) {
      case "valid":
        return <CheckCircle2 className="w-4 h-4" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4" />;
      case "error":
      case "missing":
        return <XCircle className="w-4 h-4" />;
    }
  };

  const getStatusVariant = () => {
    switch (tag.status) {
      case "valid":
        return "default" as const;
      case "warning":
        return "secondary" as const;
      case "error":
      case "missing":
        return "destructive" as const;
    }
  };

  const getStatusColor = () => {
    switch (tag.status) {
      case "valid":
        return "text-chart-2";
      case "warning":
        return "text-chart-3";
      case "error":
      case "missing":
        return "text-destructive";
    }
  };

  const handleCopy = async () => {
    if (tag.content) {
      await navigator.clipboard.writeText(tag.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-2 p-4 border rounded-md" data-testid={`tag-${tag.name}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium uppercase tracking-wide font-mono">
            {tag.name}
          </span>
          <Badge variant={getStatusVariant()} className="gap-1">
            {getStatusIcon()}
            <span className="capitalize">{tag.status}</span>
          </Badge>
        </div>
        {tag.characterCount !== undefined && tag.optimalRange && (
          <span className="text-xs text-muted-foreground" data-testid={`char-count-${tag.name}`}>
            {tag.characterCount}/{tag.optimalRange.max} characters
          </span>
        )}
      </div>

      {tag.content ? (
        <div className="flex items-start gap-2">
          <div className="flex-1 bg-muted rounded-md p-3">
            <code className="text-sm font-mono break-all" data-testid={`content-${tag.name}`}>
              {tag.content}
            </code>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleCopy}
            data-testid={`button-copy-${tag.name}`}
            className="flex-shrink-0"
          >
            {copied ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </Button>
        </div>
      ) : (
        <div className="text-sm text-muted-foreground italic">Not found</div>
      )}

      {tag.characterCount !== undefined && tag.optimalRange && (
        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
          <div
            className={`h-full transition-all ${
              tag.characterCount < tag.optimalRange.min
                ? "bg-chart-3"
                : tag.characterCount > tag.optimalRange.max
                ? "bg-destructive"
                : "bg-chart-2"
            }`}
            style={{
              width: `${Math.min(
                100,
                (tag.characterCount / tag.optimalRange.max) * 100
              )}%`,
            }}
          />
        </div>
      )}

      <div className={`flex items-start gap-2 text-sm ${getStatusColor()}`}>
        {getStatusIcon()}
        <span data-testid={`message-${tag.name}`}>{tag.message}</span>
      </div>
    </div>
  );
}
