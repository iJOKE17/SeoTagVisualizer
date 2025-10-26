import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MetaTagItem } from "./MetaTagItem";
import type { MetaTag } from "@shared/schema";

interface MetaTagSectionProps {
  title: string;
  tags: Record<string, MetaTag>;
  defaultOpen?: boolean;
}

export function MetaTagSection({ title, tags, defaultOpen = false }: MetaTagSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Card data-testid={`section-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardHeader className="space-y-0 pb-0">
        <Button
          variant="ghost"
          className="w-full justify-between p-6 h-auto hover-elevate"
          onClick={() => setIsOpen(!isOpen)}
          data-testid={`button-toggle-${title.toLowerCase().replace(/\s+/g, "-")}`}
        >
          <h3 className="text-xl font-semibold">{title}</h3>
          {isOpen ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </Button>
      </CardHeader>
      {isOpen && (
        <CardContent className="pt-4 space-y-4">
          {Object.entries(tags).map(([key, tag]) => (
            <MetaTagItem key={key} tag={tag} />
          ))}
        </CardContent>
      )}
    </Card>
  );
}
