import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CheckCircle2, AlertCircle, ChevronDown, Code2 } from "lucide-react";
import { useState } from "react";
import type { StructuredData } from "@shared/schema";

interface StructuredDataSectionProps {
  structuredData: StructuredData[];
}

export function StructuredDataSection({ structuredData }: StructuredDataSectionProps) {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set([0]));

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  if (structuredData.length === 0) {
    return (
      <Card data-testid="card-structured-data">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5" />
            Structured Data (JSON-LD)
          </CardTitle>
          <CardDescription>Schema.org markup validation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span>No structured data found on this page</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Consider adding JSON-LD structured data to help search engines better understand your content.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-structured-data">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code2 className="h-5 w-5" />
          Structured Data (JSON-LD)
        </CardTitle>
        <CardDescription>
          Found {structuredData.length} schema{structuredData.length !== 1 ? "s" : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {structuredData.map((schema, index) => (
          <Collapsible
            key={index}
            open={openItems.has(index)}
            onOpenChange={() => toggleItem(index)}
          >
            <div
              className="rounded-md border bg-card"
              data-testid={`structured-data-${index}`}
            >
              <CollapsibleTrigger className="w-full hover-elevate active-elevate-2" data-testid={`button-toggle-structured-${index}`}>
                <div className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-3">
                    {schema.isValid ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
                    )}
                    <div className="text-left">
                      <div className="font-medium">{schema.type}</div>
                      {schema.issues.length > 0 && (
                        <div className="text-sm text-muted-foreground">
                          {schema.issues.length} issue{schema.issues.length !== 1 ? "s" : ""} found
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={schema.isValid ? "default" : "secondary"}>
                      {schema.isValid ? "Valid" : "Issues"}
                    </Badge>
                    <ChevronDown 
                      className={`h-4 w-4 transition-transform ${openItems.has(index) ? "rotate-180" : ""}`}
                    />
                  </div>
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="border-t p-4 space-y-4">
                  {schema.issues.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold">Issues</h4>
                      <div className="space-y-1">
                        {schema.issues.map((issue, issueIdx) => (
                          <div key={issueIdx} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span data-testid={`structured-issue-${index}-${issueIdx}`}>{issue}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">Schema Data</h4>
                    <div className="rounded-md bg-muted p-3 overflow-auto max-h-80">
                      <pre className="text-xs font-mono" data-testid={`structured-data-preview-${index}`}>
                        {JSON.stringify(schema.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  );
}
