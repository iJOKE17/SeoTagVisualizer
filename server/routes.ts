import type { Express } from "express";
import { createServer, type Server } from "http";
import { load } from "cheerio";
import { analyzeUrlSchema, type SeoAnalysisResult, type MetaTag, type SeoScore, type ScoreBreakdown, type StructuredData } from "@shared/schema";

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

function extractStructuredData(html: string): StructuredData[] {
  const $ = load(html);
  const structuredDataList: StructuredData[] = [];

  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      let content = $(element).html();
      if (!content) return;

      content = content
        .replace(/\/\/<!\[CDATA\[/g, '')
        .replace(/\/\/\]\]>/g, '')
        .replace(/<!\[CDATA\[/g, '')
        .replace(/\]\]>/g, '')
        .trim();

      const entities: Record<string, string> = {
        '&lt;': '<',
        '&gt;': '>',
        '&amp;': '&',
        '&quot;': '"',
        '&#39;': "'",
      };
      for (const [entity, char] of Object.entries(entities)) {
        content = content.replace(new RegExp(entity, 'g'), char);
      }

      const data = JSON.parse(content);
      
      const rootContext = data["@context"];
      
      const processSchema = (schemaData: any, inheritedContext?: any): void => {
        if (!schemaData || typeof schemaData !== 'object') return;

        const rawType = schemaData["@type"];
        const rawTypes: string[] = Array.isArray(rawType) ? rawType : [rawType || "Unknown"];
        
        const normalizeType = (type: string): string => {
          if (type.startsWith('schema:')) {
            return type.substring(7);
          }
          if (type.startsWith('http://schema.org/') || type.startsWith('https://schema.org/')) {
            const parts = type.split('/');
            return parts[parts.length - 1];
          }
          return type;
        };
        
        const types = rawTypes.map(normalizeType);
        const displayType = rawTypes.join(", ");
        const issues: string[] = [];
        
        const requiredFields: Record<string, string[][]> = {
          "Article": [["headline"], ["author", "creator"], ["datePublished"]],
          "BlogPosting": [["headline"], ["author", "creator"], ["datePublished"]],
          "NewsArticle": [["headline"], ["author", "creator"], ["datePublished"]],
          "Product": [["name"], ["image"], ["description"]],
          "Organization": [["name"]],
          "Person": [["name"]],
          "WebPage": [["name"]],
          "WebSite": [["name"]],
          "BreadcrumbList": [["itemListElement"]],
          "Event": [["name"], ["startDate"], ["location"]],
          "Recipe": [["name"], ["recipeIngredient"], ["recipeInstructions"]],
          "VideoObject": [["name"], ["description"], ["thumbnailUrl"], ["uploadDate"]],
        };

        const allRequiredFields: string[][] = [];
        for (const type of types) {
          const typeRequired = requiredFields[type];
          if (typeRequired) {
            for (const fieldOptions of typeRequired) {
              const exists = allRequiredFields.some(
                existing => JSON.stringify(existing.sort()) === JSON.stringify(fieldOptions.sort())
              );
              if (!exists) {
                allRequiredFields.push(fieldOptions);
              }
            }
          }
        }
        
        for (const fieldOptions of allRequiredFields) {
          const hasAny = fieldOptions.some(field => schemaData[field] !== undefined);
          if (!hasAny) {
            if (fieldOptions.length === 1) {
              issues.push(`Missing required field: ${fieldOptions[0]}`);
            } else {
              issues.push(`Missing one of required fields: ${fieldOptions.join(' or ')}`);
            }
          }
        }

        const context = schemaData["@context"] || inheritedContext;
        
        const checkContext = (ctx: any): boolean => {
          if (!ctx) return false;
          if (typeof ctx === 'string') return ctx.includes('schema.org');
          if (Array.isArray(ctx)) return ctx.some(c => checkContext(c));
          if (typeof ctx === 'object') {
            if (ctx['@vocab'] && typeof ctx['@vocab'] === 'string' && ctx['@vocab'].includes('schema.org')) {
              return true;
            }
            return Object.values(ctx).some(v => 
              typeof v === 'string' && v.includes('schema.org')
            );
          }
          return false;
        };
        
        const hasValidContext = checkContext(context);
        
        if (!hasValidContext) {
          issues.push("Missing or invalid @context (should reference schema.org)");
        }

        structuredDataList.push({
          type: displayType,
          isValid: issues.length === 0,
          issues,
          data: schemaData,
        });
      };

      if (Array.isArray(data)) {
        data.forEach(item => processSchema(item));
      } else if (data["@graph"] && Array.isArray(data["@graph"])) {
        data["@graph"].forEach(item => processSchema(item, rootContext));
      } else {
        processSchema(data);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Invalid JSON syntax';
    }
  });

  return structuredDataList;
}

function calculateSeoScore(
  basicTags: SeoAnalysisResult["basic"],
  openGraphTags: SeoAnalysisResult["openGraph"],
  twitterTags: SeoAnalysisResult["twitter"]
): SeoScore {
  const breakdown: ScoreBreakdown[] = [];
  const recommendations: string[] = [];

  let basicScore = 0;
  const basicMax = 40;
  const basicIssues: string[] = [];

  if (basicTags.title.status === "valid") {
    basicScore += 15;
  } else if (basicTags.title.status === "warning") {
    basicScore += 10;
    basicIssues.push(`Title ${basicTags.title.message.toLowerCase()}`);
    recommendations.push(`Optimize your title to be between 50-60 characters for better search visibility`);
  } else {
    basicIssues.push("Title tag is missing or empty");
    recommendations.push("Add a descriptive title tag between 50-60 characters");
  }

  if (basicTags.description.status === "valid") {
    basicScore += 15;
  } else if (basicTags.description.status === "warning") {
    basicScore += 10;
    basicIssues.push(`Description ${basicTags.description.message.toLowerCase()}`);
    recommendations.push("Optimize your meta description to be between 150-160 characters");
  } else {
    basicIssues.push("Description tag is missing or empty");
    recommendations.push("Add a compelling meta description between 150-160 characters");
  }

  if (basicTags.canonical.content) {
    basicScore += 5;
  } else {
    basicIssues.push("Canonical URL is missing");
    recommendations.push("Add a canonical URL to prevent duplicate content issues");
  }

  if (basicTags.viewport.content) {
    basicScore += 3;
  } else {
    basicIssues.push("Viewport meta tag is missing");
    recommendations.push("Add a viewport meta tag for mobile responsiveness");
  }

  if (basicTags.robots.content) {
    basicScore += 2;
  }

  breakdown.push({
    category: "Basic SEO",
    score: basicScore,
    maxScore: basicMax,
    issues: basicIssues,
  });

  let ogScore = 0;
  const ogMax = 30;
  const ogIssues: string[] = [];

  if (openGraphTags["og:title"].status === "valid") {
    ogScore += 8;
  } else if (openGraphTags["og:title"].content) {
    ogScore += 5;
    ogIssues.push(`og:title ${openGraphTags["og:title"].message.toLowerCase()}`);
  } else {
    ogIssues.push("og:title is missing");
    recommendations.push("Add Open Graph title tag for better social media sharing");
  }

  if (openGraphTags["og:description"].status === "valid") {
    ogScore += 8;
  } else if (openGraphTags["og:description"].content) {
    ogScore += 5;
    ogIssues.push(`og:description ${openGraphTags["og:description"].message.toLowerCase()}`);
  } else {
    ogIssues.push("og:description is missing");
    recommendations.push("Add Open Graph description for social media previews");
  }

  if (openGraphTags["og:image"].content) {
    ogScore += 8;
  } else {
    ogIssues.push("og:image is missing");
    recommendations.push("Add an Open Graph image (recommended 1200x630px) for social sharing");
  }

  if (openGraphTags["og:type"].content) {
    ogScore += 3;
  } else {
    ogIssues.push("og:type is missing");
  }

  if (openGraphTags["og:url"].content) {
    ogScore += 3;
  } else {
    ogIssues.push("og:url is missing");
  }

  breakdown.push({
    category: "Open Graph",
    score: ogScore,
    maxScore: ogMax,
    issues: ogIssues,
  });

  let twitterScore = 0;
  const twitterMax = 30;
  const twitterIssues: string[] = [];

  if (twitterTags["twitter:card"].content) {
    twitterScore += 8;
  } else {
    twitterIssues.push("twitter:card is missing");
    recommendations.push('Add Twitter Card tag (e.g., "summary_large_image")');
  }

  if (twitterTags["twitter:title"].status === "valid") {
    twitterScore += 8;
  } else if (twitterTags["twitter:title"].content) {
    twitterScore += 5;
    twitterIssues.push(`twitter:title ${twitterTags["twitter:title"].message.toLowerCase()}`);
  } else {
    twitterIssues.push("twitter:title is missing");
  }

  if (twitterTags["twitter:description"].status === "valid") {
    twitterScore += 7;
  } else if (twitterTags["twitter:description"].content) {
    twitterScore += 4;
    twitterIssues.push(`twitter:description ${twitterTags["twitter:description"].message.toLowerCase()}`);
  } else {
    twitterIssues.push("twitter:description is missing");
  }

  if (twitterTags["twitter:image"].content) {
    twitterScore += 7;
  } else {
    twitterIssues.push("twitter:image is missing");
    recommendations.push("Add a Twitter image (recommended 1200x600px)");
  }

  breakdown.push({
    category: "Twitter Cards",
    score: twitterScore,
    maxScore: twitterMax,
    issues: twitterIssues,
  });

  const totalScore = basicScore + ogScore + twitterScore;
  const totalMax = basicMax + ogMax + twitterMax;
  const overall = Math.round((totalScore / totalMax) * 100);

  if (recommendations.length === 0) {
    recommendations.push("Excellent! All critical SEO tags are properly configured");
  }

  return {
    overall,
    breakdown,
    recommendations: recommendations.slice(0, 5),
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

      const score = calculateSeoScore(basicTags, openGraphTags, twitterTags);
      const structuredData = extractStructuredData(html);

      const result: SeoAnalysisResult = {
        url,
        basic: basicTags,
        openGraph: openGraphTags,
        twitter: twitterTags,
        stats,
        score,
        structuredData,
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
