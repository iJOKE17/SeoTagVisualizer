# SEO Meta Tag Analyzer - Design Guidelines

## Design Approach
**Selected System:** Material Design with developer tool aesthetics (inspired by Chrome DevTools, Lighthouse, and Linear's precision)

**Rationale:** This is a technical utility requiring information density, clear validation feedback, and precise data presentation. Material Design provides robust patterns for data display, status indicators, and form interactions while maintaining visual clarity.

## Typography System
- **Primary Font:** Inter (Google Fonts) for UI and body text
- **Monospace Font:** JetBrains Mono for meta tag values, HTML snippets, and technical data
- **Hierarchy:**
  - Page title: text-3xl font-bold
  - Section headers: text-xl font-semibold
  - Card titles: text-lg font-medium
  - Meta tag labels: text-sm font-medium uppercase tracking-wide
  - Tag values: text-sm font-mono
  - Helper text: text-xs

## Layout System
**Spacing Units:** Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, py-8)
- Consistent card padding: p-6
- Section spacing: space-y-8
- Component gaps: gap-4
- Input field spacing: space-y-2

**Container Strategy:**
- Main container: max-w-7xl mx-auto px-4
- Content cards: Full width within container with rounded-lg borders
- Two-column layouts for preview sections: grid-cols-1 lg:grid-cols-2

## Component Library

### Input Section
- **URL Input Form:** Full-width card at top with:
  - Large text input with placeholder "Enter website URL (e.g., https://example.com)"
  - Analyze button (primary action, disabled state while loading)
  - Loading indicator with spinner and "Fetching meta tags..." text
  - Input validation feedback inline

### Validation Dashboard
- **Status Overview Card:** Horizontal stat cards showing:
  - Total tags found (numeric display)
  - Valid tags (checkmark icon)
  - Warnings (alert icon)
  - Errors (error icon)
  - Each stat in equal-width columns with icon, number, and label

### Meta Tag Categories (Collapsible Sections)
- **Basic Meta Tags:** Title, Description, Canonical, Robots, Viewport
- **Open Graph Tags:** og:title, og:description, og:image, og:type, og:url
- **Twitter Card Tags:** twitter:card, twitter:title, twitter:description, twitter:image

**Tag Display Pattern (for each tag):**
- Tag name in uppercase, monospace, with badge showing status (✓ Valid, ⚠ Warning, ✗ Missing)
- Tag value in monospace on separate line with copy button
- Character count indicator for title/description (e.g., "58/60 characters")
- Validation message beneath (e.g., "Optimal length" or "Too short - recommended 50-60 characters")

### Preview Sections
**Google Search Preview Card:**
- Simulated SERP result showing:
  - Page title in blue, underlined (text-lg)
  - URL breadcrumb in muted text (text-sm)
  - Meta description (text-sm, max 2 lines with ellipsis)
- Bordered container with subtle shadow mimicking actual Google results

**Social Media Previews (side-by-side on desktop):**
- **Facebook/Open Graph Preview:**
  - Card with image placeholder at top (16:9 aspect ratio)
  - Title below image (text-base font-semibold)
  - Description (text-sm, 2 lines max)
  - Domain name (text-xs muted)
  
- **Twitter Card Preview:**
  - Large card format (summary_large_image style)
  - Image placeholder (2:1 aspect ratio)
  - Title and description overlay or below based on card type
  - Domain and author information

### Validation Feedback System
**Status Indicators:**
- Success: Checkmark icon with outlined badge
- Warning: Alert triangle icon with outlined badge
- Error: X icon with outlined badge
- Info: Info circle icon

**Validation Messages:**
- Inline beneath each tag with icon
- Grouped summary in collapsible "All Issues" section
- Quick fix suggestions (e.g., "Add missing og:image tag")

### Interactive Elements
- **Collapsible Sections:** Chevron icons indicating expand/collapse state
- **Copy Buttons:** Small icon buttons next to each tag value
- **Tooltip Overlays:** On hover for validation criteria and best practices
- **Refresh Button:** Top-right of URL input to re-analyze same URL

## Navigation & Layout Flow
**Vertical Structure (top to bottom):**
1. Header with app title and subtitle
2. URL input card (sticky on scroll)
3. Status overview (when results loaded)
4. Preview sections (Google + Social side-by-side)
5. Detailed meta tag categories (collapsible accordion)
6. Raw HTML section (optional, collapsible, monospace)

## Data Visualization
- **Progress Indicators:** Linear progress bar during fetch
- **Character Count Meters:** Visual bar showing optimal/warning/error ranges for title and description lengths
- **Tag Coverage Percentage:** Circular progress indicator showing "SEO Score"

## Responsive Behavior
- Mobile: Stack all previews and columns vertically
- Tablet: Two-column grid for social previews, single column for tag details
- Desktop: Full multi-column layouts with sidebar potential for quick navigation

## Accessibility
- Clear focus states on all interactive elements
- ARIA labels for icon-only buttons
- Screen reader announcements for validation results
- Keyboard navigation for collapsible sections (Enter/Space)
- High contrast for validation states

## Animation Guidelines
**Minimal, purposeful animations:**
- Smooth collapse/expand for accordion sections (200ms ease)
- Fade-in for results on load (300ms)
- NO scroll-triggered animations
- Loading spinner only for fetch operation

## Images
No hero images required. This is a utility application. All visuals are generated from user input (website screenshots/OG images in preview cards shown as placeholders until real data loads).