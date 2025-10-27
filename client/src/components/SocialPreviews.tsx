import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Image } from "lucide-react";
import { SiFacebook } from "react-icons/si";
import { FaXTwitter } from "react-icons/fa6";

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
    <Card data-testid="card-social-previews">
      <CardContent className="p-6">
        <Tabs defaultValue="facebook" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="facebook" className="flex items-center gap-2" data-testid="tab-facebook">
              <SiFacebook className="h-4 w-4" />
              Facebook
            </TabsTrigger>
            <TabsTrigger value="twitter" className="flex items-center gap-2" data-testid="tab-twitter">
              <FaXTwitter className="h-4 w-4" />
              Twitter
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="facebook" className="mt-6" data-testid="card-facebook-preview">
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
          </TabsContent>

          <TabsContent value="twitter" className="mt-6" data-testid="card-twitter-preview">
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
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
