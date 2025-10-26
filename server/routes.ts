import type { Express } from "express";
import { createServer, type Server } from "http";
import { load } from "cheerio";
import { analyzeUrlSchema, type SeoAnalysisResult, type MetaTag } from "@shared/schema";

async function fetchWebsiteHtml(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.5",
      "Accept-Encoding": "gzip, deflate, br",
      "Connection": "keep-alive",
      "Upgrade-Insecure-Requests": "1",
      "Cache-Control": "max-age=0",
    },
  });

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(`The website ${new URL(url).hostname} blocked our request. Try a different website or check if the URL is publicly accessible.`);
    } else if (response.status === 404) {
      throw new Error(`Page not found (404). Please check the URL and try again.`);
    } else {
      throw new Error(`Failed to fetch website: ${response.status} ${response.statusText}`);
    }
  }

  return await response.text();
}

function validateMetaTag(
  name: string,
  content: string | undefined,
  optimalMin?: number,
  optimalMax?: number,
  isRequired: boolean = false
): MetaTag {
  if (!content) {
    return {
      name,
      content: undefined,
      status: isRequired ? "error" : "warning",
      message: isRequired ? `${name} tag is missing (required)` : `${name} tag is missing (recommended)`,
    };
  }

  const length = content.length;

  if (optimalMin !== undefined && optimalMax !== undefined) {
    if (length === 0) {
      return {
        name,
        content,
        status: "error",
        message: "Tag is empty",
        characterCount: length,
        optimalRange: { min: optimalMin, max: optimalMax },
      };
    } else if (length < optimalMin) {
      return {
        name,
        content,
        status: "warning",
        message: `Too short - recommended ${optimalMin}-${optimalMax} characters`,
        characterCount: length,
        optimalRange: { min: optimalMin, max: optimalMax },
      };
    } else if (length > optimalMax) {
      return {
        name,
        content,
        status: "warning",
        message: `Too long - recommended ${optimalMin}-${optimalMax} characters`,
        characterCount: length,
        optimalRange: { min: optimalMin, max: optimalMax },
      };
    } else {
      return {
        name,
        content,
        status: "valid",
        message: "Optimal length",
        characterCount: length,
        optimalRange: { min: optimalMin, max: optimalMax },
      };
    }
  }

  return {
    name,
    content,
    status: "valid",
    message: "Tag found",
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/analyze", async (req, res) => {
    try {
      const validation = analyzeUrlSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid URL", 
          details: validation.error.errors 
        });
      }

      const { url } = validation.data;
      
      const html = await fetchWebsiteHtml(url);
      const $ = load(html);

      const title = $("title").first().text();
      const metaDescription = $('meta[name="description"]').attr("content");
      const canonical = $('link[rel="canonical"]').attr("href");
      const robots = $('meta[name="robots"]').attr("content");
      const viewport = $('meta[name="viewport"]').attr("content");

      const ogTitle = $('meta[property="og:title"]').attr("content");
      const ogDescription = $('meta[property="og:description"]').attr("content");
      const ogImage = $('meta[property="og:image"]').attr("content");
      const ogType = $('meta[property="og:type"]').attr("content");
      const ogUrl = $('meta[property="og:url"]').attr("content");

      const twitterCard = $('meta[name="twitter:card"]').attr("content");
      const twitterTitle = $('meta[name="twitter:title"]').attr("content");
      const twitterDescription = $('meta[name="twitter:description"]').attr("content");
      const twitterImage = $('meta[name="twitter:image"]').attr("content");

      const basicTags = {
        title: validateMetaTag("title", title, 50, 60, true),
        description: validateMetaTag("description", metaDescription, 150, 160, true),
        canonical: validateMetaTag("canonical", canonical, undefined, undefined, false),
        robots: validateMetaTag("robots", robots, undefined, undefined, false),
        viewport: validateMetaTag("viewport", viewport, undefined, undefined, false),
      };

      const openGraphTags = {
        "og:title": validateMetaTag("og:title", ogTitle, 50, 60, false),
        "og:description": validateMetaTag("og:description", ogDescription, 150, 160, false),
        "og:image": validateMetaTag("og:image", ogImage, undefined, undefined, false),
        "og:type": validateMetaTag("og:type", ogType, undefined, undefined, false),
        "og:url": validateMetaTag("og:url", ogUrl, undefined, undefined, false),
      };

      const twitterTags = {
        "twitter:card": validateMetaTag("twitter:card", twitterCard, undefined, undefined, false),
        "twitter:title": validateMetaTag("twitter:title", twitterTitle, 50, 60, false),
        "twitter:description": validateMetaTag("twitter:description", twitterDescription, 150, 160, false),
        "twitter:image": validateMetaTag("twitter:image", twitterImage, undefined, undefined, false),
      };

      const allTags = {
        ...basicTags,
        ...openGraphTags,
        ...twitterTags,
      };

      const stats = {
        total: Object.keys(allTags).length,
        valid: Object.values(allTags).filter((t) => t.status === "valid").length,
        warnings: Object.values(allTags).filter((t) => t.status === "warning").length,
        errors: Object.values(allTags).filter((t) => t.status === "error" || t.status === "missing").length,
      };

      const result: SeoAnalysisResult = {
        url,
        basic: basicTags,
        openGraph: openGraphTags,
        twitter: twitterTags,
        stats,
      };

      res.json(result);
    } catch (error) {
      console.error("Error analyzing URL:", error);
      res.status(500).json({ 
        error: "Failed to analyze website", 
        message: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
