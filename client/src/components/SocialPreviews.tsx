import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Image } from "lucide-react";

interface SocialPreviewsProps {
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
}

export function SocialPreviews({
  ogTitle,
  ogDescription,
  ogImage,
  ogUrl,
  twitterTitle,
  twitterDescription,
  twitterImage,
}: SocialPreviewsProps) {
  const displayOgTitle = ogTitle || "No Open Graph title";
  const displayOgDescription = ogDescription || "No description";
  const displayOgUrl = ogUrl ? ogUrl.replace(/^https?:\/\//, "").split("/")[0] : "";

  const displayTwitterTitle = twitterTitle || ogTitle || "No Twitter title";
  const displayTwitterDescription = twitterDescription || ogDescription || "No description";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card data-testid="card-facebook-preview">
        <CardHeader className="space-y-0 pb-4">
          <CardTitle className="text-lg font-medium">Facebook / Open Graph Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-hidden bg-card">
            <div className="aspect-[16/9] bg-muted flex items-center justify-center">
              {ogImage ? (
                <img src={ogImage} alt="OG preview" className="w-full h-full object-cover" />
              ) : (
                <Image className="w-16 h-16 text-muted-foreground" />
              )}
            </div>
            <div className="p-4 space-y-1">
              <div className="text-xs text-muted-foreground uppercase" data-testid="text-og-domain">
                {displayOgUrl}
              </div>
              <div className="font-semibold text-base line-clamp-1" data-testid="text-og-title">
                {displayOgTitle}
              </div>
              <div className="text-sm text-muted-foreground line-clamp-2" data-testid="text-og-description">
                {displayOgDescription}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-twitter-preview">
        <CardHeader className="space-y-0 pb-4">
          <CardTitle className="text-lg font-medium">Twitter Card Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-hidden bg-card">
            <div className="aspect-[2/1] bg-muted flex items-center justify-center">
              {twitterImage ? (
                <img src={twitterImage} alt="Twitter preview" className="w-full h-full object-cover" />
              ) : (
                <Image className="w-16 h-16 text-muted-foreground" />
              )}
            </div>
            <div className="p-4 space-y-1">
              <div className="font-semibold text-base line-clamp-1" data-testid="text-twitter-title">
                {displayTwitterTitle}
              </div>
              <div className="text-sm text-muted-foreground line-clamp-2" data-testid="text-twitter-description">
                {displayTwitterDescription}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
