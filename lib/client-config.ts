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
  dashboardSubtitle: "Internal Dashboard",
  dashboardPassword: "5million",

  // === EMAIL ===
  mailbox: "challenge@thesalonsuitemodel.com",

  // === GOOGLE SHEETS STRUCTURE ===
  registrantOffset: 922,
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
  salesSheetTab: "Sway (Feb Challenge)",
  productTypeMap: {
    "Salon Suite Model": "Salon Suite Model",
    "VIP Ticket": "VIP Tickets",
    "VIP Ticket (Referral)": "VIP Tickets (Referral)",
    "VIP Ticket (Afterpay)": "VIP Tickets (Afterpay)",
    "VIP Ticket (Klarna)": "VIP Tickets (Klarna)",
  } as Record<string, string>,
  productTypes: [
    "Salon Suite Model",
    "VIP Tickets",
    "VIP Tickets (Referral)",
    "VIP Tickets (Afterpay)",
    "VIP Tickets (Klarna)",
  ],

  // === WEBINARJAM ===
  minWebinarId: 80,
  defaultWebinarYear: 2026,

  // === CHALLENGE INFO ===
  challengeName: "Your First Salon Suite",
  challengeDates: "Feb 16-20, 2026",
  challengeDescription: "5-Day Challenge",
  challengeLinks: [
    {
      label: "Main Tickets Page",
      url: "https://www.yourfirstsalonsuite.com",
      description: "Primary landing page for ticket sales",
      icon: "globe" as const,
    },
    {
      label: "VIP Ticket",
      url: "https://www.yourfirstsalonsuite.com/go",
      description: "Direct link to VIP ticket purchase",
      icon: "sparkles" as const,
    },
    {
      label: "Stripe (Klarna)",
      url: "https://buy.stripe.com/3cIdR92TP30zbaRg48dQQ0t",
      description: "Klarna payment option via Stripe",
      icon: "creditCard" as const,
    },
    {
      label: "Skool Community",
      url: "https://www.skool.com/your-first-salon-suite-4678",
      description: "Challenge community on Skool",
      icon: "users" as const,
    },
    {
      label: "Thank You Page",
      url: "https://yourfirstsalonsuite.com/order-confirmation-page",
      description: "Post-purchase confirmation page",
      icon: "checkCircle" as const,
    },
  ],

  // === LEADERBOARD ===
  historicalEvents: [
    { name: "6 Figure Salon Suite II", revenue: 2548853.69 },
    { name: "Start Your Salon Suite", revenue: 1810424.84 },
    { name: "6 Figure Salon Suite", revenue: 1521917.77 },
    { name: "Start Your Salon Suite II", revenue: 1279819.15 },
  ],

  // === CLOSER RESOURCES ===
  paymentAmounts: [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 13000],
  fanbasisLinks: {
    1000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/QkvpZ",
    2000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/VvlMO",
    3000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/XQnOo",
    4000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/Z8pQ8",
    5000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/28OBW",
    6000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/36OD9",
    7000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/4640k",
    8000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/08Oz3",
    9000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/jYL4B",
    10000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/k2D4K",
    11000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/mqG4n",
    12000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/oZ74k",
    13000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/NOX0m",
  } as Record<number, string>,
  shopPayLinks: {
    1000: "https://19pppm-wj.myshopify.com/products/salon-suite-mastermind-1000?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    2000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    3000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-1?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    4000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-2?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    5000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-3?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    6000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-4?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    7000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-5?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    8000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-6?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    9000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-7?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    10000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-8?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    11000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-9?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
    12000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-10",
    13000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-11",
  } as Record<number, string>,
  stripeLinks: {
    1000: "https://buy.stripe.com/5kQ8wPgKFeJh2El3hmdQQ0v",
    2000: "https://buy.stripe.com/4gM4gz3XT0Sra6N7xCdQQ0w",
    3000: "https://buy.stripe.com/bJe28ramhfNla6N6tydQQ0x",
    4000: "https://buy.stripe.com/dRm4gzamhgRpdiZ6tydQQ0y",
    5000: "https://buy.stripe.com/dRm14n0LHfNl0wd6tydQQ0z",
    6000: "https://buy.stripe.com/9B65kDcupfNlceV4lqdQQ0A",
    7000: "https://buy.stripe.com/5kQ00jeCx58H7YF2didQQ0B",
    8000: "https://buy.stripe.com/8x200jamhbx5diZdW0dQQ0C",
    9000: "https://buy.stripe.com/3cIaEX66158H92J4lqdQQ0D",
    10000: "https://buy.stripe.com/cNi7sL8e91Wven3cRWdQQ0E",
    11000: "https://buy.stripe.com/eVq7sL7a558Hfr7g48dQQ0F",
    12000: "https://buy.stripe.com/aFa9ATfGBat14MtcRWdQQ0G",
    13000: "#",
  } as Record<number, string>,
  paypalLinks: {
    10000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/Y7r79",
    12000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/Z8v8E",
  } as Record<number, string>,
  paypalAmounts: [10000, 12000],
  masterSalesSheetUrl:
    "https://docs.google.com/spreadsheets/d/1ksbvs1GOyyS_0HAVXlfF-JLr3a1gIN78z1GvjZpxoNw/edit?usp=sharing",
  zapierWebhookUrl: "https://hooks.zapier.com/hooks/catch/10823980/uevfz2q/",
  completedCallFormUrl: "https://form.fillout.com/t/6V3hQYCKPHus",
  achDetails: {
    name: "The Salon Suite Model LLC",
    address: "1240 W Peachtree St, #1603 Atlanta, GA 30309",
    accountNumber: "687853880",
    routingNumber: "021000021",
    bank: "Chase",
  },
  cashAppTag: "$SalonSuiteModel",
  zelleEmail: "info@thesalonsuitemodel.com",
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
  facebookAdLibraryUrl:
    "https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=100687321910524",

  // === CLOSER STATS ===
  closerNames: ["Malachi", "Fairoza", "Paola"],
} as const;
