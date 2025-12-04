# OnboardFlow — Full Build Prompt for Claude Code

## Project Overview

Build **OnboardFlow**, a SaaS tool that lets users create interactive onboarding guides by recording clicks on any website. The system consists of a Chrome extension (recorder), a Next.js dashboard (editor + analytics), and an embeddable widget (guide player).

**Core Flow:**
1. User installs Chrome extension
2. User authenticates via Clerk
3. User starts recording on any webpage
4. Extension captures clicks, inputs, navigation → sends to API in real-time
5. AI auto-generates step titles/descriptions
6. User edits guide in dashboard
7. User publishes and gets embed script
8. Widget plays guide on user's website
9. Analytics tracked per view/completion

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | Next.js 14 (App Router) |
| Auth | Clerk |
| Database | PostgreSQL on Neon |
| ORM | Prisma |
| Styling | Tailwind CSS + shadcn/ui |
| AI | OpenAI API (GPT-4o-mini) |
| Payments | Stripe |
| Extension | Manifest V3, TypeScript |
| Widget | Vanilla JS/TS (<35kb) |
| Hosting | Vercel |
| Monorepo | Turborepo |

---

## Project Structure

```
onboardflow/
├── apps/
│   ├── web/                          # Next.js dashboard
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx          # Dashboard home
│   │   │   │   ├── guides/
│   │   │   │   │   ├── page.tsx      # List all guides
│   │   │   │   │   ├── [id]/
│   │   │   │   │   │   ├── page.tsx  # Guide editor
│   │   │   │   │   │   └── analytics/page.tsx
│   │   │   │   │   └── new/page.tsx  # New guide (recording state)
│   │   │   │   └── settings/
│   │   │   │       ├── page.tsx
│   │   │   │       └── billing/page.tsx
│   │   │   ├── api/
│   │   │   │   ├── guides/
│   │   │   │   │   ├── route.ts      # GET all, POST new
│   │   │   │   │   └── [id]/
│   │   │   │   │       ├── route.ts  # GET, PATCH, DELETE guide
│   │   │   │   │       ├── steps/route.ts  # POST step (from extension)
│   │   │   │   │       └── publish/route.ts
│   │   │   │   ├── ai/
│   │   │   │   │   └── generate-step/route.ts
│   │   │   │   ├── analytics/
│   │   │   │   │   └── track/route.ts  # Widget calls this
│   │   │   │   ├── widget/
│   │   │   │   │   └── [guideId]/route.ts  # Returns guide JSON for widget
│   │   │   │   └── webhooks/
│   │   │   │       └── stripe/route.ts
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx              # Landing page
│   │   ├── components/
│   │   │   ├── ui/                   # shadcn components
│   │   │   ├── guide-editor/
│   │   │   │   ├── step-list.tsx
│   │   │   │   ├── step-card.tsx
│   │   │   │   ├── step-editor.tsx
│   │   │   │   ├── theme-customizer.tsx
│   │   │   │   └── preview-panel.tsx
│   │   │   ├── analytics/
│   │   │   │   ├── stats-cards.tsx
│   │   │   │   └── drop-off-chart.tsx
│   │   │   └── shared/
│   │   │       ├── header.tsx
│   │   │       ├── sidebar.tsx
│   │   │       └── embed-code-modal.tsx
│   │   ├── lib/
│   │   │   ├── prisma.ts
│   │   │   ├── openai.ts
│   │   │   ├── stripe.ts
│   │   │   └── utils.ts
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   └── public/
│   │       └── widget.js             # Built widget
│   │
│   └── extension/                    # Chrome Extension
│       ├── manifest.json
│       ├── src/
│       │   ├── background/
│       │   │   └── index.ts          # Service worker
│       │   ├── content/
│       │   │   ├── index.ts          # Injected into pages
│       │   │   ├── recorder.ts       # Click/input capture logic
│       │   │   ├── selector.ts       # Generate robust selectors
│       │   │   ├── screenshot.ts     # Capture element screenshots
│       │   │   └── overlay.ts        # Visual recording indicator
│       │   ├── popup/
│       │   │   ├── index.html
│       │   │   ├── index.tsx
│       │   │   └── components/
│       │   │       ├── auth-status.tsx
│       │   │       ├── recording-controls.tsx
│       │   │       └── guide-list.tsx
│       │   └── shared/
│       │       ├── api.ts            # API client
│       │       ├── storage.ts        # Chrome storage helpers
│       │       └── types.ts
│       ├── tsconfig.json
│       └── vite.config.ts            # Build with Vite
│
├── packages/
│   ├── widget/                       # Embeddable widget source
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── guide-player.ts
│   │   │   ├── tooltip.ts
│   │   │   ├── highlight.ts
│   │   │   ├── styles.ts             # Injected CSS
│   │   │   └── analytics.ts
│   │   ├── tsconfig.json
│   │   └── rollup.config.js          # Bundle to single file
│   │
│   └── shared/                       # Shared types
│       ├── src/
│       │   ├── types.ts
│       │   └── constants.ts
│       ├── tsconfig.json
│       └── package.json
│
├── turbo.json
├── package.json
└── pnpm-workspace.yaml
```

---

## Database Schema (Prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id              String    @id @default(cuid())
  clerkId         String    @unique
  email           String    @unique
  name            String?
  plan            Plan      @default(FREE)
  stripeCustomerId String?  @unique
  stripeSubscriptionId String?
  guides          Guide[]
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
}

enum Plan {
  FREE
  PRO
  TEAM
}

model Guide {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  description String?
  domain      String   // e.g., "app.example.com"
  status      GuideStatus @default(DRAFT)
  theme       Json     @default("{}")  // { position, arrowColor, highlightColor, etc }
  steps       Step[]
  analytics   Analytics[]
  publishedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
  @@index([domain])
}

enum GuideStatus {
  RECORDING  // Currently being recorded
  DRAFT      // Recording complete, not published
  PUBLISHED  // Live
  ARCHIVED
}

model Step {
  id            String   @id @default(cuid())
  guideId       String
  guide         Guide    @relation(fields: [guideId], references: [id], onDelete: Cascade)
  order         Int
  selector      String   // CSS selector or robust selector object
  selectorMeta  Json?    // { tagName, id, classes, text, xpath, etc }
  action        StepAction
  title         String
  description   String?
  screenshotUrl String?
  position      Json?    // { top, left, width, height } of element
  pageUrl       String
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([guideId])
  @@unique([guideId, order])
}

enum StepAction {
  CLICK
  INPUT
  NAVIGATE
  SCROLL
  HOVER
}

model Analytics {
  id          String   @id @default(cuid())
  guideId     String
  guide       Guide    @relation(fields: [guideId], references: [id], onDelete: Cascade)
  sessionId   String   // Anonymous session identifier
  event       AnalyticsEvent
  stepOrder   Int?     // Which step (for step events)
  metadata    Json?    // Additional context
  createdAt   DateTime @default(now())

  @@index([guideId])
  @@index([guideId, createdAt])
}

enum AnalyticsEvent {
  VIEW         // Guide loaded
  START        // User started guide
  STEP_VIEW    // User reached step N
  COMPLETE     // User finished all steps
  DROP_OFF     // User closed before completing
  SKIP         // User skipped a step
}
```

---

## API Routes Specification

### Auth Middleware
All `/api/guides/*` routes require Clerk authentication. Extract `userId` from Clerk session.

### POST `/api/guides`
Create new guide (starts recording session).
```typescript
// Request
{ name: string, domain: string }

// Response
{ id: string, name: string, status: "RECORDING" }
```

### POST `/api/guides/[id]/steps`
Add step during recording (called by extension in real-time).
```typescript
// Request
{
  selector: string,
  selectorMeta: {
    tagName: string,
    id?: string,
    classes: string[],
    text?: string,
    xpath: string,
    attributes: Record<string, string>
  },
  action: "CLICK" | "INPUT" | "NAVIGATE" | "SCROLL" | "HOVER",
  pageUrl: string,
  position: { top: number, left: number, width: number, height: number },
  screenshotBase64?: string
}

// Response
{
  id: string,
  order: number,
  title: string,      // AI-generated
  description: string // AI-generated
}
```

### POST `/api/ai/generate-step`
Generate title/description for a step.
```typescript
// Request
{
  action: string,
  selector: string,
  selectorMeta: object,
  pageUrl: string,
  previousSteps: { title: string, action: string }[]
}

// Response
{ title: string, description: string }
```

### PATCH `/api/guides/[id]`
Update guide (name, theme, step order, step content).
```typescript
// Request (partial)
{
  name?: string,
  theme?: object,
  steps?: { id: string, order: number, title: string, description: string }[]
}
```

### POST `/api/guides/[id]/publish`
Publish guide → returns embed code.
```typescript
// Response
{
  status: "PUBLISHED",
  embedCode: "<script src=\"https://onboardflow.com/widget.js\" data-guide-id=\"xxx\"></script>"
}
```

### GET `/api/widget/[guideId]`
Public endpoint (no auth). Returns guide data for widget.
```typescript
// Response
{
  id: string,
  name: string,
  theme: object,
  steps: {
    order: number,
    selector: string,
    title: string,
    description: string,
    action: string,
    position: object
  }[]
}
```

### POST `/api/analytics/track`
Public endpoint. Track widget events.
```typescript
// Request
{
  guideId: string,
  sessionId: string,
  event: "VIEW" | "START" | "STEP_VIEW" | "COMPLETE" | "DROP_OFF",
  stepOrder?: number,
  metadata?: object
}
```

---

## Chrome Extension Implementation

### Manifest V3
```json
{
  "manifest_version": 3,
  "name": "OnboardFlow Recorder",
  "version": "1.0.0",
  "description": "Record interactive onboarding guides",
  "permissions": [
    "activeTab",
    "storage",
    "scripting"
  ],
  "host_permissions": ["<all_urls>"],
  "action": {
    "default_popup": "popup/index.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "background": {
    "service_worker": "background/index.js",
    "type": "module"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content/index.js"],
      "css": ["content/styles.css"],
      "run_at": "document_idle"
    }
  ],
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

### Selector Generation Strategy
Critical for reliability. Generate multiple selector strategies and store all:

```typescript
interface SelectorMeta {
  // Primary strategies (try in order)
  id?: string;                    // #unique-id
  dataTestId?: string;            // [data-testid="..."]
  ariaLabel?: string;             // [aria-label="..."]
  
  // Fallback strategies
  cssSelector: string;            // Computed unique CSS path
  xpath: string;                  // Full XPath
  
  // Context for AI and debugging
  tagName: string;
  classes: string[];
  text?: string;                  // innerText (truncated)
  attributes: Record<string, string>;
  
  // Position for visual fallback
  rect: { top: number, left: number, width: number, height: number };
}

function generateSelector(element: HTMLElement): SelectorMeta {
  // 1. Try ID
  if (element.id && document.querySelectorAll(`#${element.id}`).length === 1) {
    return { id: element.id, ... };
  }
  
  // 2. Try data-testid
  const testId = element.getAttribute('data-testid');
  if (testId) { ... }
  
  // 3. Try aria-label
  const ariaLabel = element.getAttribute('aria-label');
  if (ariaLabel) { ... }
  
  // 4. Build CSS path (nth-child approach)
  const cssPath = buildCssPath(element);
  
  // 5. Build XPath
  const xpath = buildXPath(element);
  
  return { cssSelector: cssPath, xpath, tagName, classes, text, attributes, rect };
}
```

### Screenshot Capture
Use `html2canvas` or native approach:

```typescript
async function captureElementScreenshot(element: HTMLElement): Promise<string> {
  const rect = element.getBoundingClientRect();
  
  // Option 1: Use chrome.tabs.captureVisibleTab (requires permission)
  // Option 2: Use html2canvas for element-specific capture
  
  // Crop to element bounds, convert to base64
  return base64Screenshot;
}
```

### Recording Overlay UI
Show visual indicator when recording:

```typescript
function showRecordingOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'onboardflow-recording-overlay';
  overlay.innerHTML = `
    <div class="onboardflow-recording-badge">
      <span class="recording-dot"></span>
      Recording... (${stepCount} steps)
      <button id="onboardflow-stop">Stop</button>
    </div>
  `;
  document.body.appendChild(overlay);
}
```

---

## Widget Implementation

Lightweight, no dependencies, <35kb.

```typescript
// packages/widget/src/index.ts
(function() {
  const script = document.currentScript as HTMLScriptElement;
  const guideId = script.getAttribute('data-guide-id');
  const autoStart = script.getAttribute('data-auto-start') !== 'false';
  
  const API_BASE = 'https://onboardflow.com/api';
  
  interface Guide {
    id: string;
    name: string;
    theme: Theme;
    steps: Step[];
  }
  
  interface Step {
    order: number;
    selector: string;
    title: string;
    description: string;
    action: string;
  }
  
  class OnboardFlowWidget {
    private guide: Guide | null = null;
    private currentStep = 0;
    private sessionId: string;
    
    constructor(guideId: string) {
      this.sessionId = this.generateSessionId();
      this.init(guideId);
    }
    
    private async init(guideId: string) {
      // Fetch guide data
      const res = await fetch(`${API_BASE}/widget/${guideId}`);
      this.guide = await res.json();
      
      // Track view
      this.track('VIEW');
      
      // Inject styles
      this.injectStyles();
      
      // Auto-start or show start button
      if (autoStart) {
        this.start();
      } else {
        this.showStartButton();
      }
    }
    
    start() {
      this.track('START');
      this.showStep(0);
    }
    
    showStep(index: number) {
      if (!this.guide) return;
      
      const step = this.guide.steps[index];
      const element = document.querySelector(step.selector);
      
      if (!element) {
        // Fallback: try alternative selectors or skip
        console.warn(`OnboardFlow: Element not found for step ${index}`);
        return;
      }
      
      this.track('STEP_VIEW', index);
      
      // Highlight element
      this.highlightElement(element);
      
      // Show tooltip
      this.showTooltip(element, step);
    }
    
    private highlightElement(element: Element) {
      // Add highlight overlay around element
      const rect = element.getBoundingClientRect();
      // Create spotlight effect
    }
    
    private showTooltip(element: Element, step: Step) {
      const tooltip = document.createElement('div');
      tooltip.className = 'onboardflow-tooltip';
      tooltip.innerHTML = `
        <div class="onboardflow-tooltip-content">
          <h4>${step.title}</h4>
          <p>${step.description}</p>
          <div class="onboardflow-tooltip-footer">
            <span>${this.currentStep + 1} / ${this.guide!.steps.length}</span>
            <div>
              ${this.currentStep > 0 ? '<button class="onboardflow-prev">Back</button>' : ''}
              <button class="onboardflow-next">
                ${this.currentStep === this.guide!.steps.length - 1 ? 'Done' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      `;
      
      // Position tooltip relative to element
      this.positionTooltip(tooltip, element);
      
      document.body.appendChild(tooltip);
      
      // Add event listeners
      tooltip.querySelector('.onboardflow-next')?.addEventListener('click', () => this.next());
      tooltip.querySelector('.onboardflow-prev')?.addEventListener('click', () => this.prev());
    }
    
    next() {
      this.cleanup();
      if (this.currentStep < this.guide!.steps.length - 1) {
        this.currentStep++;
        this.showStep(this.currentStep);
      } else {
        this.track('COMPLETE');
        this.finish();
      }
    }
    
    prev() {
      this.cleanup();
      if (this.currentStep > 0) {
        this.currentStep--;
        this.showStep(this.currentStep);
      }
    }
    
    private track(event: string, stepOrder?: number) {
      fetch(`${API_BASE}/analytics/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guideId: this.guide?.id,
          sessionId: this.sessionId,
          event,
          stepOrder
        })
      }).catch(() => {}); // Fire and forget
    }
    
    private generateSessionId(): string {
      return 'xxxx-xxxx-xxxx'.replace(/x/g, () => 
        Math.floor(Math.random() * 16).toString(16)
      );
    }
    
    private cleanup() {
      document.querySelectorAll('.onboardflow-tooltip, .onboardflow-highlight')
        .forEach(el => el.remove());
    }
    
    private finish() {
      this.cleanup();
      // Optional: show completion message
    }
    
    private injectStyles() {
      const style = document.createElement('style');
      style.textContent = `
        .onboardflow-tooltip {
          position: fixed;
          z-index: 999999;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          padding: 16px;
          max-width: 300px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .onboardflow-tooltip h4 {
          margin: 0 0 8px 0;
          font-size: 16px;
          font-weight: 600;
        }
        .onboardflow-tooltip p {
          margin: 0 0 12px 0;
          font-size: 14px;
          color: #666;
        }
        .onboardflow-tooltip-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          color: #999;
        }
        .onboardflow-tooltip button {
          background: #000;
          color: #fff;
          border: none;
          padding: 6px 12px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
        }
        .onboardflow-tooltip button.onboardflow-prev {
          background: #f0f0f0;
          color: #333;
          margin-right: 8px;
        }
        .onboardflow-highlight {
          position: fixed;
          z-index: 999998;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.5);
          border-radius: 4px;
          pointer-events: none;
        }
        .onboardflow-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 999997;
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  // Initialize
  if (guideId) {
    new OnboardFlowWidget(guideId);
  }
})();
```

---

## AI Prompt for Step Generation

```typescript
// lib/openai.ts
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface StepContext {
  action: string;
  selectorMeta: {
    tagName: string;
    text?: string;
    ariaLabel?: string;
    classes: string[];
    attributes: Record<string, string>;
  };
  pageUrl: string;
  previousSteps: { title: string }[];
}

export async function generateStepCopy(context: StepContext) {
  const prompt = `You are writing microcopy for an interactive product onboarding guide.

Context:
- Page URL: ${context.pageUrl}
- User action: ${context.action}
- Element: ${context.selectorMeta.tagName}
- Element text: ${context.selectorMeta.text || 'N/A'}
- Aria label: ${context.selectorMeta.ariaLabel || 'N/A'}
- Classes: ${context.selectorMeta.classes.join(', ')}
- Previous steps: ${context.previousSteps.map(s => s.title).join(' → ')}

Generate a title (action instruction, max 8 words) and description (benefit/context, max 20 words).
Be concise, friendly, and action-oriented. Don't be generic.

Respond in JSON:
{ "title": "...", "description": "..." }`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    max_tokens: 100,
    temperature: 0.7
  });

  return JSON.parse(response.choices[0].message.content!);
}
```

---

## Stripe Integration

### Pricing
```typescript
// lib/stripe.ts
export const PLANS = {
  FREE: { guides: 3, analytics: 'basic', watermark: true },
  PRO: { priceId: 'price_xxx', guides: Infinity, analytics: 'full', watermark: false },
  TEAM: { priceId: 'price_yyy', guides: Infinity, analytics: 'full', watermark: false, seats: 5 }
};
```

### Webhook Handler
```typescript
// app/api/webhooks/stripe/route.ts
export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;
  
  const event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  
  switch (event.type) {
    case 'checkout.session.completed':
      // Update user plan
      break;
    case 'customer.subscription.deleted':
      // Downgrade to free
      break;
  }
  
  return new Response('OK');
}
```

---

## Implementation Order

### Phase 1: Foundation (Days 1-3)
1. Initialize Turborepo monorepo
2. Set up Next.js app with Clerk auth
3. Configure Prisma + Neon database
4. Create database schema, run migrations
5. Build basic dashboard layout (sidebar, header)
6. Implement user sync (Clerk webhook → create User in DB)

### Phase 2: Extension Core (Days 4-7)
1. Set up Chrome extension with Vite
2. Implement popup UI (auth status, guide list)
3. Build content script recorder:
   - Click detection
   - Selector generation
   - Screenshot capture
4. Implement real-time step API endpoint
5. Connect extension to API
6. Add recording overlay UI

### Phase 3: Dashboard Features (Days 8-12)
1. Guide list page
2. Guide editor:
   - Step list with drag-and-drop reorder
   - Step editing (title, description)
   - Theme customizer
   - Preview panel
3. AI step generation integration
4. Publish flow + embed code modal

### Phase 4: Widget (Days 13-15)
1. Build widget player
2. Tooltip positioning logic
3. Highlight/spotlight effect
4. Navigation (next/prev/skip)
5. Analytics tracking
6. Bundle with Rollup (<35kb)

### Phase 5: Analytics & Payments (Days 16-18)
1. Analytics tracking endpoint
2. Analytics dashboard:
   - Views, completions, drop-off rate
   - Per-step funnel visualization
3. Stripe checkout integration
4. Plan enforcement (guide limits, watermark)

### Phase 6: Polish (Days 19-21)
1. Landing page
2. Error handling, loading states
3. Mobile-responsive dashboard
4. Extension polish (icons, better UX)
5. Testing on various websites
6. Deploy to production

---

## Environment Variables

```env
# .env.local (apps/web)

# Database
DATABASE_URL="postgresql://..."

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_..."
CLERK_SECRET_KEY="sk_..."
CLERK_WEBHOOK_SECRET="whsec_..."

# OpenAI
OPENAI_API_KEY="sk-..."

# Stripe
STRIPE_SECRET_KEY="sk_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_..."

# App
NEXT_PUBLIC_APP_URL="https://onboardflow.com"
```

---

## Key Commands

```bash
# Install dependencies
pnpm install

# Run development
pnpm dev

# Build extension
pnpm --filter extension build

# Build widget
pnpm --filter widget build

# Database
pnpm --filter web db:push
pnpm --filter web db:generate

# Deploy
vercel --prod
```

---

## Critical Implementation Notes

1. **Selector Reliability**: Test selector generation on React apps (dynamic classes), Vue, Angular, and static sites. The nth-child approach is fragile — prioritize data-testid, aria-label, and stable IDs.

2. **Cross-Origin Screenshots**: `html2canvas` won't work for cross-origin images. Consider using `chrome.tabs.captureVisibleTab` and cropping, or skip screenshots for MVP.

3. **Extension Auth**: Store Clerk session token in `chrome.storage.local`. Refresh before API calls. Handle expired sessions gracefully.

4. **Widget Size**: Watch bundle size. No React, no lodash. Use vanilla JS. Target <30kb gzipped.

5. **SPA Navigation**: Listen to `popstate` and `pushState`/`replaceState` to detect navigation in SPAs.

6. **Rate Limiting**: Add rate limiting on `/api/analytics/track` to prevent abuse (public endpoint).

---

## Testing Checklist

Before launch, test recording on:
- [ ] Static HTML site
- [ ] React SPA (dynamic classes)
- [ ] Next.js app
- [ ] Webflow site
- [ ] Bubble app
- [ ] Dashboard with iframes
- [ ] Site with shadow DOM components
