// ============================================================================
// CLIENT-SPECIFIC CONFIGURATION
// ============================================================================
// This file contains ALL client-specific constants for the dashboard.
// To duplicate this dashboard for a new client:
//   1. Clone the repo
//   2. Update .env.local with new API keys/secrets
//   3. Update this file with new client data
// ============================================================================

export const CLIENT_CONFIG = {
  // === BRANDING ===
  dashboardTitle: "Automated Data",
  dashboardSubtitle: "Bedside2Bank Challenge Dashboard",
  dashboardPassword: "1million",

  // === EMAIL ===
  mailbox: "TODO_SUPPORT_EMAIL@bedside2bank.com", // TODO: Update with actual support email

  // === GOOGLE SHEETS STRUCTURE ===
  registrantOffset: 0, // TODO: Update with actual registrant offset if needed
  sheetTabs: {
    adSpend: "Daily Ad Spend",
    registrants: "Webinar Registrants",
    bridgeSales: "Bridgesales",
    ticketPurchases: "Ticket Purchases",
  },
  columnIndices: {
    adSpendAmount: 3,        // Column D
    adSpendDate: 1,          // Column B
    bridgeSalesAmount: 5,    // Column F
    bridgeSalesDate: 1,      // Column B
    ticketPurchasesAmount: 6, // Column G
    ticketPurchasesDate: 1,  // Column B
  },

  // === SALES SHEET ===
  salesSheetTab: "TODO (Mar Challenge)", // TODO: Update with actual sales sheet tab name
  productTypeMap: {
    // TODO: Update with Bedside2Bank product types
    "Bedside2Bank Program": "Bedside2Bank Program",
    "VIP Ticket": "VIP Tickets",
    "VIP Ticket (Referral)": "VIP Tickets (Referral)",
    "VIP Ticket (Afterpay)": "VIP Tickets (Afterpay)",
    "VIP Ticket (Klarna)": "VIP Tickets (Klarna)",
  } as Record<string, string>,
  productTypes: [
    // TODO: Update with Bedside2Bank product types
    "Bedside2Bank Program",
    "VIP Tickets",
    "VIP Tickets (Referral)",
    "VIP Tickets (Afterpay)",
    "VIP Tickets (Klarna)",
  ],

  // === WEBINARJAM ===
  minWebinarId: 80,
  defaultWebinarYear: 2026,

  // === CHALLENGE INFO ===
  challengeName: "Bedside2Bank Challenge",
  challengeDates: "Mar 23-27, 2026",
  challengeDescription: "5-Day Challenge",
  challengeLinks: [
    {
      label: "Challenge Website",
      url: "#", // TODO: Add challenge website URL
      description: "Primary landing page for the challenge",
      icon: "globe" as const,
    },
    {
      label: "Sales Page",
      url: "#", // TODO: Add sales page URL
      description: "Direct link to sales page",
      icon: "sparkles" as const,
    },
    {
      label: "Stripe (Klarna)",
      url: "#", // TODO: Add Stripe/Klarna payment link
      description: "Klarna payment option via Stripe",
      icon: "creditCard" as const,
    },
    {
      label: "Community",
      url: "#", // TODO: Add community URL (Skool, Facebook Group, etc.)
      description: "Challenge community",
      icon: "users" as const,
    },
    {
      label: "Thank You Page",
      url: "#", // TODO: Add thank you / order confirmation page URL
      description: "Post-purchase confirmation page",
      icon: "checkCircle" as const,
    },
  ],

  // === LEADERBOARD ===
  historicalEvents: [
    // TODO: Add Bedside2Bank historical events
    // { name: "Event Name", revenue: 0 },
  ] as Array<{ name: string; revenue: number }>,

  // === CLOSER RESOURCES ===
  paymentAmounts: [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 13000],
  fanbasisLinks: {
    // TODO: Add Bedside2Bank Fanbasis payment links
    1000: "#",
    2000: "#",
    3000: "#",
    4000: "#",
    5000: "#",
    6000: "#",
    7000: "#",
    8000: "#",
    9000: "#",
    10000: "#",
    11000: "#",
    12000: "#",
    13000: "#",
  } as Record<number, string>,
  shopPayLinks: {
    // TODO: Add Bedside2Bank Shopify payment links
    1000: "#",
    2000: "#",
    3000: "#",
    4000: "#",
    5000: "#",
    6000: "#",
    7000: "#",
    8000: "#",
    9000: "#",
    10000: "#",
    11000: "#",
    12000: "#",
    13000: "#",
  } as Record<number, string>,
  stripeLinks: {
    // TODO: Add Bedside2Bank Stripe payment links
    1000: "#",
    2000: "#",
    3000: "#",
    4000: "#",
    5000: "#",
    6000: "#",
    7000: "#",
    8000: "#",
    9000: "#",
    10000: "#",
    11000: "#",
    12000: "#",
    13000: "#",
  } as Record<number, string>,
  paypalLinks: {
    // TODO: Add Bedside2Bank PayPal links
    10000: "#",
    12000: "#",
  } as Record<number, string>,
  paypalAmounts: [10000, 12000],
  masterSalesSheetUrl: "#", // TODO: Add Bedside2Bank master sales sheet URL
  zapierWebhookUrl: "#", // TODO: Add Bedside2Bank Zapier webhook URL
  completedCallFormUrl: "#", // TODO: Add Bedside2Bank completed call form URL
  achDetails: {
    // TODO: Update with Bedside2Bank ACH/bank details
    name: "TODO_BUSINESS_NAME",
    address: "TODO_BUSINESS_ADDRESS",
    accountNumber: "TODO_ACCOUNT_NUMBER",
    routingNumber: "TODO_ROUTING_NUMBER",
    bank: "TODO_BANK_NAME",
  },
  cashAppTag: "#", // TODO: Add Bedside2Bank Cash App tag
  zelleEmail: "#", // TODO: Add Bedside2Bank Zelle email
  creditKeyRequirements: [
    "Must have EIN",
    "No minimum time in business",
    "Annual revenue \u2014 looking for $40k+. Anything less won\u2019t be approved",
    "Will do soft pull on customer\u2019s credit score",
    "Minimum score 600",
    "Financing loan product",
    "They don\u2019t ask for any docs",
  ],
  paypalRequirements: [
    "$10k is the max",
    "24 months max",
    "Similar to getting a credit card",
    "0% APR for 6 months",
    "Typically see 640+ get approved",
  ],

  // === ADS ===
  facebookAdLibraryUrl: "#", // TODO: Add Bedside2Bank Facebook Ad Library URL

  // === CLOSER STATS ===
  closerNames: [] as string[], // TODO: Add Bedside2Bank closer team names
} as const;
