# Automated Data™ Dashboard - Build Plan

## 1. Project Overview

**Automated Data™** is an internal business intelligence dashboard that consolidates key metrics from multiple data sources into a single, real-time view. It's designed for marketing and operations teams who need to monitor:

- Challenge/campaign performance (ad spend, registrations, sales, profit)
- Webinar attendance and engagement metrics
- Real-time event notifications (registrations, purchases via Slack)
- Support email management

**Target Users:** Internal team members who need quick access to business metrics without logging into multiple platforms.

**Key Feature:** No authentication required - this is a trusted internal tool.

---

## 2. Tech Stack

### Core Framework
- **Next.js 14** (App Router) - React framework with server-side rendering
- **TypeScript** - Type safety and better developer experience
- **React 18** - UI library

### Styling & UI
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality, accessible component library
- **Lucide React** - Icon library (used by shadcn)

### Data Fetching
- **SWR** - React hooks for data fetching with caching, revalidation, and polling

### APIs & Services
- **Google Sheets API** - Reading challenge/campaign metrics
- **WebinarJam API** - Fetching webinar statistics
- **Slack API** - Pulling live feed messages
- **Nylas API** - Email management (read, send, forward)

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting

### Package Dependencies
```json
{
  "dependencies": {
    "next": "14.x",
    "react": "18.x",
    "react-dom": "18.x",
    "typescript": "5.x",
    "tailwindcss": "3.x",
    "swr": "2.x",
    "googleapis": "^130.0.0",
    "date-fns": "^3.0.0",
    "lucide-react": "latest",
    "class-variance-authority": "latest",
    "clsx": "latest",
    "tailwind-merge": "latest"
  }
}
```

---

## 3. Architecture

### High-Level Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (Client)                         │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    Dashboard UI                            │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │  │
│  │  │Challenge │ │ Webinar  │ │  Live    │ │   Support    │  │  │
│  │  │  Stats   │ │  Stats   │ │  Feed    │ │    Email     │  │  │
│  │  └────┬─────┘ └────┬─────┘ └────┬─────┘ └──────┬───────┘  │  │
│  │       │            │            │              │           │  │
│  │       │      SWR Data Fetching (with polling)  │           │  │
│  └───────┼────────────┼────────────┼──────────────┼───────────┘  │
└──────────┼────────────┼────────────┼──────────────┼──────────────┘
           │            │            │              │
           ▼            ▼            ▼              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     NEXT.JS API ROUTES                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────┐  │
│  │/api/challenge│ │/api/webinar  │ │/api/live-feed│ │/api/   │  │
│  │   -stats     │ │   -stats     │ │              │ │emails/*│  │
│  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └───┬────┘  │
└─────────┼────────────────┼────────────────┼─────────────┼───────┘
          │                │                │             │
          ▼                ▼                ▼             ▼
    ┌──────────┐    ┌────────────┐    ┌──────────┐  ┌──────────┐
    │  Google  │    │ WebinarJam │    │  Slack   │  │  Nylas   │
    │  Sheets  │    │    API     │    │   API    │  │   API    │
    └──────────┘    └────────────┘    └──────────┘  └──────────┘
```

### Request/Response Flow

1. **Client Request:** SWR hook triggers fetch to Next.js API route
2. **API Route:** Authenticates with third-party service using env credentials
3. **External API:** Returns raw data
4. **API Route:** Transforms/calculates derived metrics, returns JSON
5. **Client:** Receives data, updates UI, SWR handles caching

### Polling Strategy
- **Challenge Stats:** Refresh every 5 minutes (data changes infrequently)
- **Webinar Stats:** Refresh every 2 minutes
- **Live Feed:** Refresh every 30 seconds (real-time feel)
- **Emails:** Refresh every 1 minute

---

## 4. Component Breakdown

### Layout Components

#### `app/layout.tsx`
- Root layout with dark theme
- Providers (SWR config)
- Font configuration (Inter or Geist)

#### `components/dashboard/sidebar.tsx`
- Navigation menu with icons
- Active state highlighting
- Items: Challenge Stats, Webinar Stats, Live Feed, Support Email
- Collapsible on mobile

### Page Sections

#### `components/dashboard/challenge-stats.tsx`
**Data Source:** Google Sheets API via `/api/challenge-stats`

| Metric | Display | Source |
|--------|---------|--------|
| Total Ad Spend | Currency card | Sheet cell |
| Total Registrants | Number card | Sheet cell |
| Cost per Registrant | Currency card (calculated) | Ad Spend ÷ Registrants |
| Total Tickets Sold | Number card | Sheet cell |
| Ticket Sales Revenue | Currency card | Sheet cell |
| Cost Per Ticket | Currency card (calculated) | Ad Spend ÷ Tickets |
| Bridge Sales | Currency card | Sheet cell |
| Net Profit | Currency card (green/red) | Sheet cell |

**UI Components:** Card grid (4x2), Skeleton loaders, Error state

#### `components/dashboard/webinar-stats.tsx`
**Data Source:** WebinarJam API via `/api/webinar-stats`

| Metric | Display | Source |
|--------|---------|--------|
| Webinar Selector | Dropdown | List of webinars |
| Webinar Name | Header text | Selected webinar |
| Total Registrants | Number card | API response |
| Total Attendees | Number card | API response |
| No-Shows | Number card (calculated) | Registrants - Attendees |
| Show Rate | Percentage card | Attendees ÷ Registrants × 100 |

**UI Components:** Select dropdown, Card grid, Skeleton loaders

#### `components/dashboard/live-feed.tsx`
**Data Source:** Slack API via `/api/live-feed`

| Element | Display | Source |
|---------|---------|--------|
| Event Icon | Emoji/icon based on message | Parsed from message |
| Message Content | Text | Slack message text |
| Timestamp | Relative time | "2 minutes ago" |
| Posted By | Username/bot name | Slack user info |
| Live Indicator | Pulsing green dot | Static UI element |

**UI Components:** ScrollArea, Card list, Badge for event types, Skeleton loaders

#### `components/dashboard/support-email.tsx`
**Data Source:** Nylas API via `/api/emails`

| Element | Display | Source |
|---------|---------|--------|
| Email List | Scrollable list | Nylas messages |
| Sender | Name/email | From field |
| Subject | Bold text | Subject field |
| Preview | Truncated body | Body snippet |
| Timestamp | Relative/absolute | Date field |
| Unread Badge | Blue dot | Unread flag |

**UI Components:** Table/List, ScrollArea, Dialog (for detail view), Badge

#### `components/dashboard/email-detail.tsx`
- Full email view in a slide-out panel or modal
- From, To, Subject, Date headers
- Full body content (HTML rendered safely)
- Reply and Forward buttons

#### `components/dashboard/email-compose-modal.tsx`
- Dialog/Modal component
- To, Subject, Body fields
- Send button with loading state
- Supports reply (pre-filled) and forward modes

---

## 5. API Routes

### `/api/challenge-stats` (GET)

**Purpose:** Fetch metrics from Google Sheets

**Request:** None (GET request)

**Response:**
```typescript
{
  success: boolean;
  data: {
    totalAdSpend: number;
    totalRegistrants: number;
    costPerRegistrant: number;
    totalTicketsSold: number;
    ticketSalesRevenue: number;
    costPerTicket: number;
    bridgeSales: number;
    netProfit: number;
  };
  error?: string;
}
```

**Implementation:**
1. Authenticate with Google using service account
2. Read specific cells from "Master Tracker" sheet
3. Calculate derived metrics
4. Return formatted response

---

### `/api/webinar-stats` (GET)

**Purpose:** Fetch webinar list and stats from WebinarJam

**Request Query Params:**
- `webinarId` (optional) - If provided, fetch stats for specific webinar

**Response (list):**
```typescript
{
  success: boolean;
  data: {
    webinars: Array<{
      id: string;
      name: string;
    }>;
  };
}
```

**Response (single webinar):**
```typescript
{
  success: boolean;
  data: {
    webinarId: string;
    webinarName: string;
    totalRegistrants: number;
    totalAttendees: number;
    noShows: number;
    showRate: number; // percentage
  };
}
```

---

### `/api/live-feed` (GET)

**Purpose:** Fetch recent Slack messages

**Request:** None

**Response:**
```typescript
{
  success: boolean;
  data: {
    messages: Array<{
      id: string;
      text: string;
      timestamp: string;
      username: string;
      eventType: 'registration' | 'ticket' | 'purchase' | 'other';
    }>;
  };
}
```

---

### `/api/emails` (GET)

**Purpose:** List recent emails from support inbox

**Request Query Params:**
- `limit` (optional, default: 50)

**Response:**
```typescript
{
  success: boolean;
  data: {
    emails: Array<{
      id: string;
      from: { name: string; email: string };
      subject: string;
      snippet: string;
      date: string;
      unread: boolean;
    }>;
  };
}
```

---

### `/api/emails/[id]` (GET)

**Purpose:** Get single email with full content

**Response:**
```typescript
{
  success: boolean;
  data: {
    id: string;
    from: { name: string; email: string };
    to: Array<{ name: string; email: string }>;
    subject: string;
    body: string; // HTML content
    date: string;
    unread: boolean;
  };
}
```

---

### `/api/emails/[id]/read` (PATCH)

**Purpose:** Toggle read/unread status

**Request Body:**
```typescript
{
  unread: boolean;
}
```

**Response:**
```typescript
{
  success: boolean;
}
```

---

### `/api/emails/send` (POST)

**Purpose:** Send reply or forward email

**Request Body:**
```typescript
{
  to: string[];
  subject: string;
  body: string;
  replyToMessageId?: string; // For threading replies
}
```

**Response:**
```typescript
{
  success: boolean;
  data: {
    messageId: string;
  };
}
```

---

## 6. Environment Variables

```bash
# ===========================================
# GOOGLE SHEETS CONFIGURATION
# ===========================================
# Service account email from Google Cloud Console
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project-id.iam.gserviceaccount.com

# Private key from service account JSON (include full key with \n characters)
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# The ID from your Google Sheet URL: https://docs.google.com/spreadsheets/d/{THIS_PART}/edit
GOOGLE_SHEET_ID=1ABC123xyz...

# ===========================================
# WEBINARJAM CONFIGURATION
# ===========================================
# API key from WebinarJam account settings
WEBINARJAM_API_KEY=your_webinarjam_api_key

# ===========================================
# SLACK CONFIGURATION
# ===========================================
# Bot User OAuth Token (starts with xoxb-)
SLACK_BOT_TOKEN=xoxb-your-token-here

# Channel ID (not the channel name - find in channel details)
SLACK_CHANNEL_ID=C0123456789

# ===========================================
# NYLAS CONFIGURATION
# ===========================================
# API key from Nylas Dashboard
NYLAS_API_KEY=your_nylas_api_key

# Grant ID obtained after connecting email account via Nylas Hosted Auth
NYLAS_GRANT_ID=your_grant_id
```

---

## 7. Third-Party Setup Steps

### Google Sheets Setup

1. **Create Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or select existing
   - Enable the Google Sheets API

2. **Create Service Account**
   - Go to IAM & Admin > Service Accounts
   - Click "Create Service Account"
   - Name it (e.g., "automated-data-reader")
   - Skip optional permissions
   - Create a key (JSON format)
   - Download and store securely

3. **Share Sheet with Service Account**
   - Open your Google Sheet
   - Click Share
   - Add the service account email (from JSON file)
   - Give "Viewer" permission

4. **Get Sheet ID**
   - From URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`

5. **Configure Sheet Structure**
   - Create/ensure "Master Tracker" sheet exists
   - Define cell locations for each metric (document these!)

---

### WebinarJam Setup

1. **Get API Key**
   - Log into WebinarJam
   - Go to Account Settings > API
   - Generate or copy existing API key

2. **Note:** WebinarJam uses POST for all API calls (not REST-standard)

3. **API Documentation:** https://documentation.webinarjam.com/

---

### Slack Setup

1. **Create Slack App**
   - Go to [api.slack.com/apps](https://api.slack.com/apps)
   - Click "Create New App"
   - Choose "From scratch"
   - Name it "Automated Data Dashboard"
   - Select your workspace

2. **Configure Bot Permissions**
   - Go to OAuth & Permissions
   - Add Bot Token Scopes:
     - `channels:history` (read public channel messages)
     - `channels:read` (view basic channel info)
     - For private channels, add `groups:history` and `groups:read`

3. **Install to Workspace**
   - Click "Install to Workspace"
   - Authorize the permissions
   - Copy the "Bot User OAuth Token" (starts with `xoxb-`)

4. **Invite Bot to Channel**
   - Go to the Slack channel you want to monitor
   - Type `/invite @YourBotName`
   - Get Channel ID: Click channel name > scroll to bottom of details

---

### Nylas Setup

1. **Create Nylas Account**
   - Sign up at [dashboard.nylas.com](https://dashboard.nylas.com)
   - Create a new application

2. **Connect Email Account**
   - Use Nylas Hosted Authentication
   - Create an auth URL for the support email
   - Have the account owner click and authorize
   - Nylas handles OAuth with Office 365/Gmail automatically

3. **Get Credentials**
   - API Key: Found in Dashboard > API Keys
   - Grant ID: Created after successful email connection

4. **API Region**
   - US region: `https://api.us.nylas.com`
   - EU region: `https://api.eu.nylas.com`
   - We're using US in this project

---

## 8. Build Order

### Phase 1: Project Foundation
1. **Initialize Next.js project** with TypeScript
2. **Install and configure Tailwind CSS**
3. **Initialize shadcn/ui** and add base components
4. **Create basic layout** with sidebar navigation
5. **Set up dark theme**

### Phase 2: Challenge Stats Module
6. **Create `/lib/google-sheets.ts`** utility
7. **Build `/api/challenge-stats`** route
8. **Create Challenge Stats component** with cards
9. **Add loading skeletons and error states**
10. **Test with real Google Sheets data**

### Phase 3: Webinar Stats Module
11. **Create `/lib/webinarjam.ts`** utility
12. **Build `/api/webinar-stats`** route
13. **Create Webinar Stats component** with dropdown
14. **Add loading and error states**
15. **Test with real WebinarJam data**

### Phase 4: Live Feed Module
16. **Create `/lib/slack.ts`** utility
17. **Build `/api/live-feed`** route
18. **Create Live Feed component** with polling
19. **Implement message parsing** (emoji detection)
20. **Add live indicator animation**
21. **Test with real Slack data**

### Phase 5: Support Email Module
22. **Create `/lib/nylas.ts`** utility
23. **Build all email API routes**
24. **Create email list component**
25. **Create email detail view**
26. **Create compose/reply modal**
27. **Implement read/unread toggling**
28. **Test with real Nylas data**

### Phase 6: Polish & Refinement
29. **Add responsive design** adjustments
30. **Optimize polling intervals**
31. **Add error boundaries**
32. **Performance optimization**
33. **Final testing across all modules**

---

## 9. Potential Challenges

### 1. Google Sheets Private Key Formatting
**Challenge:** The private key contains `\n` characters that can break when stored in environment variables.

**Solution:**
- Store the key with literal `\n` characters
- In code, replace `\\n` with actual newlines:
  ```typescript
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  ```

### 2. WebinarJam API Quirks
**Challenge:** WebinarJam uses POST for all endpoints and has inconsistent response formats.

**Solution:**
- Always use POST method
- Add thorough error handling
- Log raw responses during development
- Create typed interfaces for responses

### 3. Slack Rate Limits
**Challenge:** Slack has API rate limits that could be hit with aggressive polling.

**Solution:**
- Use 30-second polling (well within limits)
- Implement exponential backoff on errors
- Cache responses appropriately
- Consider WebSocket connection for true real-time (future enhancement)

### 4. Nylas Email HTML Rendering
**Challenge:** Email HTML can contain malicious scripts or break layouts.

**Solution:**
- Sanitize HTML before rendering
- Use an iframe with `sandbox` attribute
- Or use a library like `DOMPurify` to sanitize
- Apply consistent styling to email content

### 5. Environment Variable Security
**Challenge:** Sensitive API keys must not be exposed to the client.

**Solution:**
- All API calls go through Next.js API routes (server-side)
- Never prefix env vars with `NEXT_PUBLIC_`
- Use `.env.local` for local development
- Ensure `.env*` is in `.gitignore`

### 6. SWR Revalidation Conflicts
**Challenge:** Multiple tabs could cause excessive API calls.

**Solution:**
- Use `revalidateOnFocus: false` for non-critical data
- Implement proper deduplication intervals
- Consider `revalidateIfStale` settings

### 7. Timezone Handling
**Challenge:** Timestamps from different APIs may be in different timezones.

**Solution:**
- Normalize all timestamps to UTC on the server
- Use `date-fns` for consistent formatting
- Display relative times ("2 minutes ago") where appropriate
- Show full timestamp on hover

### 8. Email Threading/Reply Chains
**Challenge:** Properly threading replies in Nylas.

**Solution:**
- Include `reply_to_message_id` when sending replies
- Nylas handles thread grouping automatically
- Preserve `In-Reply-To` and `References` headers

### 9. Component State Management
**Challenge:** Keeping sidebar navigation state in sync with displayed content.

**Solution:**
- Use URL-based routing (even for single-page)
- Or use React Context for current view state
- Consider Zustand if state becomes complex

### 10. Error Recovery
**Challenge:** One failing API shouldn't break the entire dashboard.

**Solution:**
- Each module fetches data independently
- Error boundaries around each section
- Retry buttons for failed requests
- Graceful degradation (show what's available)

---

## Quick Start Checklist

- [ ] Clone/create repository
- [ ] Run `npx create-next-app@latest` with TypeScript
- [ ] Run `npx shadcn@latest init`
- [ ] Add required shadcn components
- [ ] Create `.env.local` with all variables
- [ ] Set up Google Cloud service account
- [ ] Create/configure Slack app
- [ ] Set up Nylas account and connect email
- [ ] Get WebinarJam API key
- [ ] Follow build order above

---

*Document created for Automated Data™ Dashboard project*
