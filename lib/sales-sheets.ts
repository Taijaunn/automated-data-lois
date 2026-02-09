import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets.readonly"];

function getPrivateKey(): string {
  const key = process.env.GOOGLE_PRIVATE_KEY;
  if (!key) {
    throw new Error("GOOGLE_PRIVATE_KEY is not set");
  }
  return key.replace(/\\n/g, "\n");
}

export async function getSalesSheetClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = getPrivateKey();
  const sheetId = process.env.GOOGLE_SALES_SHEET_ID;

  if (!email || !sheetId) {
    throw new Error("Missing Sales Google Sheets configuration");
  }

  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: SCOPES,
  });

  const sheets = google.sheets({ version: "v4", auth });

  return { sheets, sheetId };
}

// Product type mapping for normalization
export const PRODUCT_TYPE_MAP: Record<string, string> = {
  "Salon Suite Model": "Salon Suite Model",
  "VIP Ticket": "VIP Tickets",
  "VIP Ticket (Referral)": "VIP Tickets (Referral)",
  "VIP Ticket (Afterpay)": "VIP Tickets (Afterpay)",
  "VIP Ticket (Klarna)": "VIP Tickets (Klarna)",
};

// All product types in display order
export const PRODUCT_TYPES = [
  "Salon Suite Model",
  "VIP Tickets",
  "VIP Tickets (Referral)",
  "VIP Tickets (Afterpay)",
  "VIP Tickets (Klarna)",
];

export interface SaleRecord {
  prospectName: string;
  productType: string;
  proofLink: string;
  saleDate: Date | null;
  revenue: number;
}

export interface ProductStats {
  productType: string;
  unitsSold: number;
  totalRevenue: number;
}

export interface DMSetterStats {
  productStats: ProductStats[];
  totalRevenue: number;
  totalUnitsSold: number;
  sales: SaleRecord[];
}

// Parse a number from cell value (handles currency, commas, etc.)
function parseNumber(val: unknown): number {
  if (val === null || val === undefined || val === "") return 0;
  const cleaned = val.toString().replace(/[$,]/g, "");
  return parseFloat(cleaned) || 0;
}

// Parse date from Google Sheets - handles multiple formats
function parseSheetDate(dateStr: unknown): Date | null {
  if (!dateStr) return null;

  let date: Date | null = null;

  // If it's already a number (Excel serial date), convert it
  if (typeof dateStr === "number") {
    // Excel/Google Sheets serial date: days since December 30, 1899
    // Parse in local time to avoid timezone offset issues
    const msPerDay = 24 * 60 * 60 * 1000;
    // Create epoch in local time
    const excelEpoch = new Date(1899, 11, 30); // Dec 30, 1899 local time
    const excelEpochMs = excelEpoch.getTime();
    date = new Date(excelEpochMs + dateStr * msPerDay);
    if (isNaN(date.getTime())) return null;
  } else if (typeof dateStr === "string") {
    const trimmed = dateStr.trim();

    // Handle format like "1/15/2025 14:30:00" or "1/15/2025" or "12/11/25"
    const parts = trimmed.split(" ");
    if (parts.length >= 1) {
      const dateParts = parts[0].split("/");
      if (dateParts.length === 3) {
        const month = parseInt(dateParts[0], 10) - 1; // JS months are 0-indexed
        const day = parseInt(dateParts[1], 10);
        let year = parseInt(dateParts[2], 10);

        // Handle 2-digit years - assume 2000s for years 0-99
        if (year < 100) {
          year += 2000;
        }

        let hours = 0,
          minutes = 0,
          seconds = 0;
        if (parts.length > 1) {
          const timeParts = parts[1].split(":");
          hours = parseInt(timeParts[0], 10) || 0;
          minutes = parseInt(timeParts[1], 10) || 0;
          seconds = parseInt(timeParts[2], 10) || 0;
        }

        date = new Date(year, month, day, hours, minutes, seconds);
      }
    }

    // Try parsing as ISO format if MM/DD/YYYY didn't work
    if (!date || isNaN(date.getTime())) {
      date = new Date(trimmed);
    }

    if (!date || isNaN(date.getTime())) return null;
  } else {
    return null;
  }

  // Fix dates that are incorrectly in the past (likely 2-digit year issue)
  // Calculate how many years to add to bring the date to current/recent timeframe
  const currentYear = new Date().getFullYear();
  const dateYear = date.getFullYear();

  if (dateYear < 2020) {
    // Calculate years needed to bring date to within last 12 months
    const yearsToAdd = currentYear - dateYear;
    date.setFullYear(dateYear + yearsToAdd);

    // If the date is still in the future (more than a month ahead), subtract a year
    const now = new Date();
    const oneMonthFromNow = new Date(now);
    oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);

    if (date > oneMonthFromNow) {
      date.setFullYear(date.getFullYear() - 1);
    }
  }

  return date;
}

// Normalize product type from sheet to display name
function normalizeProductType(raw: unknown): string {
  if (!raw || typeof raw !== "string") return "Other";
  const trimmed = raw.trim();
  return PRODUCT_TYPE_MAP[trimmed] || "Other";
}

// Check if date falls within range (inclusive)
function isDateInRange(date: Date, startDate: Date, endDate: Date): boolean {
  return date >= startDate && date <= endDate;
}

// Main data fetching function
export async function getDMSetterStats(
  startDate?: Date,
  endDate?: Date
): Promise<DMSetterStats> {
  const { sheets, sheetId } = await getSalesSheetClient();

  // Fetch data from "Sway (Feb Challenge)" tab
  // Columns: A=Prospect Name, B=Product Type, C=Proof Link, D=Sale Date, G=Revenue
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: "'Sway (Feb Challenge)'!A:G",
  });

  const rows = response.data.values || [];
  const sales: SaleRecord[] = [];
  const productStatsMap = new Map<string, ProductStats>();

  // Initialize stats for each product type
  PRODUCT_TYPES.forEach((type) => {
    productStatsMap.set(type, { productType: type, unitsSold: 0, totalRevenue: 0 });
  });

  // Skip header row (index 0)
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[0]) continue; // Skip empty rows

    const saleDate = parseSheetDate(row[3]); // Column D (index 3)

    // Filter by date range if provided
    if (startDate && endDate && saleDate) {
      if (!isDateInRange(saleDate, startDate, endDate)) {
        continue;
      }
    }

    const productType = normalizeProductType(row[1]); // Column B (index 1)
    const revenue = parseNumber(row[6]); // Column G (index 6)

    const sale: SaleRecord = {
      prospectName: row[0] || "",
      productType: productType,
      proofLink: row[2] || "", // Column C (index 2)
      saleDate: saleDate,
      revenue: revenue,
    };

    sales.push(sale);

    // Aggregate stats
    const stats = productStatsMap.get(productType);
    if (stats) {
      stats.unitsSold++;
      stats.totalRevenue += revenue;
    }
  }

  // Sort sales by date (newest first)
  sales.sort((a, b) => {
    if (!a.saleDate && !b.saleDate) return 0;
    if (!a.saleDate) return 1;
    if (!b.saleDate) return -1;
    return b.saleDate.getTime() - a.saleDate.getTime();
  });

  const productStats = PRODUCT_TYPES.map((type) => productStatsMap.get(type)!);
  const totalRevenue = productStats.reduce((sum, s) => sum + s.totalRevenue, 0);
  const totalUnitsSold = productStats.reduce((sum, s) => sum + s.unitsSold, 0);

  return {
    productStats,
    totalRevenue,
    totalUnitsSold,
    sales,
  };
}
