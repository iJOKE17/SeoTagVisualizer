import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface GooglePreviewProps {
  title?: string;
  description?: string;
  url: string;
}

export function GooglePreview({ title, description, url }: GooglePreviewProps) {
  const displayUrl = url.replace(/^https?:\/\//, "").split("/")[0];
  const displayTitle = title || "No title found";
  const displayDescription = description || "No description found";

  return (
    <Card data-testid="card-google-preview">
      <CardHeader className="space-y-0 pb-4">
        <CardTitle className="text-lg font-medium">Google Search Preview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md p-4 bg-card">
          <div className="text-sm text-muted-foreground mb-1" data-testid="text-google-url">
            {displayUrl}
          </div>
          <div 
            className="text-lg text-primary hover:underline cursor-pointer mb-2 font-medium line-clamp-1"
            data-testid="text-google-title"
          >
            {displayTitle}
          </div>
          <div className="text-sm text-foreground line-clamp-2" data-testid="text-google-description">
            {displayDescription}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
