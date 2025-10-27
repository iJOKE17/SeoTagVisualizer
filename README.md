# SEO Meta Tag Analyzer

A comprehensive web-based tool for analyzing and validating SEO meta tags from any website. Get instant feedback on your meta tags, structured data, and see how your content appears on Google search results and social media platforms.

## Features

### SEO Score Analysis
- **Overall Score (0-100)**: Weighted scoring system across three categories
- **Category Breakdown**: 
  - Basic SEO (40 points): Title, description, canonical, viewport, robots
  - Open Graph (30 points): Social media optimization for Facebook
  - Twitter Cards (30 points): Social media optimization for Twitter/X
- **Actionable Recommendations**: Top 5 prioritized suggestions for improvement
- **Visual Progress Indicators**: Color-coded scores (green, yellow, red)

### Meta Tag Validation
- **Basic Meta Tags**: Title, description, canonical URL, robots, viewport
- **Open Graph Tags**: Complete Facebook/Open Graph meta tag analysis
- **Twitter Card Tags**: Twitter-specific meta tag validation
- **Character Count Validation**: Optimal length checking for titles and descriptions
- **Status Indicators**: Valid, warning, error, and missing tag states

### Social Media Previews
- **Google Search Preview**: See how your page appears in search results
- **Facebook Preview**: Visual representation of Open Graph sharing
- **Twitter Card Preview**: How your content looks on Twitter/X
- **Tabbed Interface**: Easy switching between platform previews

### Structured Data Validation
- **JSON-LD Detection**: Extracts and validates Schema.org structured data
- **Multi-Type Support**: Handles Article, Product, Organization, Person, Event, Recipe, and more
- **@graph Support**: Validates nested and graph-based structures
- **Context Inheritance**: Proper validation for WordPress/Yoast SEO patterns
- **Schema Prefix Normalization**: Works with `schema:`, `https://schema.org/`, and bare types
- **Issue Reporting**: Detailed validation messages for missing required fields

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool and dev server
- **Wouter** - Lightweight routing
- **TanStack Query (React Query)** - Server state management
- **shadcn/ui** - Component library built on Radix UI
- **Tailwind CSS** - Utility-first styling
- **React Hook Form** - Form handling with Zod validation

### Backend
- **Express.js** - Node.js web framework
- **Cheerio** - HTML parsing and meta tag extraction
- **TypeScript** - Type-safe server code
- **Zod** - Schema validation

### Development
- **tsx** - TypeScript execution
- **ESBuild** - Fast TypeScript compilation
- **Drizzle ORM** - Type-safe database toolkit (configured but not actively used)

## Installation

### Prerequisites
- Node.js 18+ or 20+
- npm or similar package manager

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd seo-meta-tag-analyzer
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Usage

1. **Enter a URL**: Type any website URL into the input field
2. **Click Analyze**: The tool fetches and analyzes the HTML
3. **Review Results**:
   - SEO Score with category breakdowns
   - Social media preview tabs (Facebook/Twitter)
   - Google search result preview
   - Detailed meta tag validation with copy-to-clipboard
   - Structured data validation (if present)

## API Endpoint

### POST `/api/analyze`

Analyzes a website's SEO meta tags and structured data.

**Request Body:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "url": "https://example.com",
  "basic": {
    "title": {
      "name": "title",
      "content": "Example Domain",
      "status": "warning",
      "message": "Too short - recommended 50-60 characters",
      "characterCount": 14,
      "optimalRange": { "min": 50, "max": 60 }
    },
    "description": { ... },
    "canonical": { ... },
    "robots": { ... },
    "viewport": { ... }
  },
  "openGraph": {
    "og:title": { ... },
    "og:description": { ... },
    "og:image": { ... },
    "og:type": { ... },
    "og:url": { ... }
  },
  "twitter": {
    "twitter:card": { ... },
    "twitter:title": { ... },
    "twitter:description": { ... },
    "twitter:image": { ... }
  },
  "stats": {
    "total": 14,
    "valid": 1,
    "warnings": 12,
    "errors": 1
  },
  "score": {
    "overall": 30,
    "breakdown": [
      {
        "category": "Basic SEO",
        "score": 13,
        "maxScore": 40,
        "issues": ["Title too short", "Description tag is missing"]
      },
      {
        "category": "Open Graph",
        "score": 0,
        "maxScore": 30,
        "issues": ["og:title is missing", "og:description is missing", ...]
      },
      {
        "category": "Twitter Cards",
        "score": 0,
        "maxScore": 30,
        "issues": ["twitter:card is missing", ...]
      }
    ],
    "recommendations": [
      "Add a descriptive title tag between 50-60 characters",
      "Add a compelling meta description between 150-160 characters",
      "Add Open Graph title tag for better social media sharing",
      "Add an Open Graph image (recommended 1200x630px) for social sharing",
      "Add Twitter Card tag (e.g., \"summary_large_image\")"
    ]
  },
  "structuredData": [
    {
      "type": "WebSite",
      "isValid": true,
      "issues": [],
      "data": { "@context": "https://schema.org", "@type": "WebSite", ... }
    }
  ]
}
```

## Project Structure

```
.
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── ui/       # shadcn/ui components
│   │   │   ├── GooglePreview.tsx
│   │   │   ├── SocialPreviews.tsx
│   │   │   ├── SeoScore.tsx
│   │   │   ├── StructuredDataSection.tsx
│   │   │   ├── MetaTagSection.tsx
│   │   │   └── MetaTagItem.tsx
│   │   ├── pages/        # Page components
│   │   │   └── Home.tsx
│   │   ├── lib/          # Utilities
│   │   └── App.tsx       # Root component
│   └── index.html
├── server/                # Backend Express application
│   ├── routes.ts         # API endpoints
│   ├── storage.ts        # Storage interface
│   ├── index.ts          # Server entry point
│   └── vite.ts           # Vite integration
├── shared/               # Shared types and schemas
│   └── schema.ts         # Zod schemas and TypeScript types
├── design_guidelines.md  # UI/UX design guidelines
├── replit.md            # Project documentation and architecture
└── README.md            # This file
```

## Validation Rules

### Title Tag
- **Required**: Yes
- **Optimal Length**: 50-60 characters
- **Status**: Error if missing, warning if too short/long, valid if optimal

### Description Tag
- **Required**: Yes
- **Optimal Length**: 150-160 characters
- **Status**: Error if missing, warning if too short/long, valid if optimal

### Canonical URL
- **Required**: Recommended
- **Status**: Warning if missing

### Open Graph Tags
- **og:title**: Recommended (50-60 characters)
- **og:description**: Recommended (150-160 characters)
- **og:image**: Recommended (1200x630px ideal)
- **og:type**: Recommended
- **og:url**: Recommended

### Twitter Card Tags
- **twitter:card**: Recommended (e.g., "summary_large_image")
- **twitter:title**: Recommended (50-60 characters)
- **twitter:description**: Recommended (150-160 characters)
- **twitter:image**: Recommended (1200x600px ideal)

### Structured Data
Validates common Schema.org types:
- **Article/BlogPosting/NewsArticle**: Requires headline, author/creator, datePublished
- **Product**: Requires name, image, description
- **Organization**: Requires name
- **WebSite**: Requires name
- **Event**: Requires name, startDate, location
- **Recipe**: Requires name, recipeIngredient, recipeInstructions

## Features in Development

- Image meta tag analysis (og:image dimensions, format validation)
- Bulk URL analysis (analyze multiple URLs at once)
- Downloadable reports (PDF/CSV export)

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

This project is available for educational and personal use.

## Acknowledgments

Built with modern web technologies and best practices for SEO analysis.
