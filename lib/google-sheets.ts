import { google } from "googleapis";
import { CLIENT_CONFIG } from "./client-config";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets.readonly"];

function getPrivateKey(): string {
  const key = process.env.GOOGLE_PRIVATE_KEY;
  if (!key) {
    throw new Error("GOOGLE_PRIVATE_KEY is not set");
  }
  // Handle escaped newlines from environment variables
  return key.replace(/\\n/g, "\n");
}

export async function getGoogleSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = getPrivateKey();
  const sheetId = process.env.GOOGLE_SHEET_ID;

  if (!email || !sheetId) {
    throw new Error("Missing Google Sheets configuration");
  }

  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: SCOPES,
  });

  const sheets = google.sheets({ version: "v4", auth });

  return { sheets, sheetId };
}

export interface ChallengeStats {
  totalAdSpend: number;
  totalRegistrants: number;
  costPerRegistrant: number;
  totalTicketsSold: number;
  ticketSalesRevenue: number;
  costPerTicket: number;
  bridgeSales: number;
  netProfit: number;
}

// Parse a number from cell value (handles currency, commas, etc.)
function parseNumber(val: unknown): number {
  if (val === null || val === undefined || val === "") return 0;
  const cleaned = val.toString().replace(/[$,]/g, "");
  return parseFloat(cleaned) || 0;
}

// Sum all values in a specific column (0-indexed)
function sumColumn(rows: unknown[][] | null | undefined, columnIndex: number): number {
  if (!rows || rows.length === 0) return 0;

  let total = 0;
  // Skip header row (start at index 1)
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row && row[columnIndex] !== undefined) {
      total += parseNumber(row[columnIndex]);
    }
  }
  return total;
}

// Count rows excluding header
function countRows(rows: unknown[][] | null | undefined): number {
  if (!rows || rows.length <= 1) return 0;
  // Subtract 1 for header row
  return rows.length - 1;
}

// Parse date from Google Sheets - handles multiple formats
function parseSheetDate(dateStr: unknown): Date | null {
  if (!dateStr) return null;

  // If it's already a number (Excel serial date), convert it
  if (typeof dateStr === "number") {
    // Excel serial date: days since Dec 30, 1899
    const excelEpoch = new Date(1899, 11, 30);
    const date = new Date(excelEpoch.getTime() + dateStr * 24 * 60 * 60 * 1000);
    return isNaN(date.getTime()) ? null : date;
  }

  if (typeof dateStr !== "string") return null;

  const trimmed = dateStr.trim();

  // Try parsing as ISO format first
  let date = new Date(trimmed);
  if (!isNaN(date.getTime())) return date;

  // Handle format like "1/15/2025 14:30:00" or "1/15/2025"
  const parts = trimmed.split(" ");
  if (parts.length < 1) return null;

  const dateParts = parts[0].split("/");
  if (dateParts.length !== 3) return null;

  const month = parseInt(dateParts[0], 10) - 1; // JS months are 0-indexed
  const day = parseInt(dateParts[1], 10);
  let year = parseInt(dateParts[2], 10);

  // Handle 2-digit years
  if (year < 100) {
    year += year < 50 ? 2000 : 1900;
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
  return isNaN(date.getTime()) ? null : date;
}

// Check if two dates are the same calendar day
function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

// Check if a date falls within a range (inclusive, comparing calendar days)
function isDateInRange(date: Date, startDate: Date, endDate: Date): boolean {
  const d = getStartOfDay(date);
  const start = getStartOfDay(startDate);
  const end = getStartOfDay(endDate);
  return d >= start && d <= end;
}

// Get the previous webinar end time based on current webinar day
// Webinars are Thursday and Sunday at 7pm EST, ending at 9pm EST
function getPreviousWebinarEndTime(webinarDate: Date): Date {
  const dayOfWeek = webinarDate.getDay(); // 0 = Sunday, 4 = Thursday

  const prevEnd = new Date(webinarDate);

  if (dayOfWeek === 0) {
    // Sunday - previous webinar was Thursday (3 days ago)
    prevEnd.setDate(prevEnd.getDate() - 3);
  } else if (dayOfWeek === 4) {
    // Thursday - previous webinar was Sunday (4 days ago)
    prevEnd.setDate(prevEnd.getDate() - 4);
  } else {
    // If not a webinar day, find the most recent Thursday or Sunday
    const daysFromThursday = (dayOfWeek + 3) % 7;
    const daysFromSunday = dayOfWeek;
    if (daysFromThursday <= daysFromSunday) {
      prevEnd.setDate(prevEnd.getDate() - daysFromThursday - 3); // Go to previous Thursday, then back 3 more
    } else {
      prevEnd.setDate(prevEnd.getDate() - daysFromSunday - 4); // Go to previous Sunday, then back 4 more
    }
  }

  // Set time to 9pm EST (21:00)
  // Note: We'll assume the sheet dates are in EST for consistency
  prevEnd.setHours(21, 0, 0, 0);

  return prevEnd;
}

// Get the webinar end time (9pm EST on webinar day)
function getWebinarEndTime(webinarDate: Date): Date {
  const endTime = new Date(webinarDate);
  endTime.setHours(21, 0, 0, 0);
  return endTime;
}

// Get end of day (11:59:59pm) for ticket sales
function getEndOfDay(date: Date): Date {
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  return endOfDay;
}

// Get start of day (12:00am) for ticket sales
function getStartOfDay(date: Date): Date {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  return startOfDay;
}

export interface WebinarSalesMetrics {
  bridgeSalesAmount: number;
  bridgeSalesCount: number;
  ticketSalesAmount: number;
  ticketSalesCount: number;
  adSpend: number;
  adSpendDays: number; // Number of days included in ad spend
}

// Get ad spend date range based on webinar day
// Sunday webinars: Friday to Sunday (3 days)
// Thursday webinars: Monday to Thursday (4 days)
function getAdSpendDateRange(webinarDate: Date): { start: Date; end: Date; days: number } {
  const dayOfWeek = webinarDate.getDay(); // 0 = Sunday, 4 = Thursday
  const end = getStartOfDay(webinarDate);
  const start = new Date(end);

  if (dayOfWeek === 0) {
    // Sunday - count Friday to Sunday (go back 2 days to Friday)
    start.setDate(start.getDate() - 2);
    return { start, end, days: 3 };
  } else if (dayOfWeek === 4) {
    // Thursday - count Monday to Thursday (go back 3 days to Monday)
    start.setDate(start.getDate() - 3);
    return { start, end, days: 4 };
  } else {
    // Default: just count the webinar day
    return { start, end, days: 1 };
  }
}

// Calculate bridgesales for a specific webinar date range
// Bridgesales are tracked from previous webinar end (9pm) to current webinar end (9pm)
export async function getWebinarSalesMetrics(
  webinarDate: Date
): Promise<WebinarSalesMetrics> {
  const { sheets, sheetId } = await getGoogleSheetsClient();

  // Calculate date ranges
  const prevWebinarEnd = getPreviousWebinarEndTime(webinarDate);
  const currentWebinarEnd = getWebinarEndTime(webinarDate);
  const dayStart = getStartOfDay(webinarDate);
  const dayEnd = getEndOfDay(webinarDate);
  const adSpendRange = getAdSpendDateRange(webinarDate);

  // Fetch data from all sheets
  const [bridgeSalesRes, ticketPurchasesRes, adSpendRes] = await Promise.all([
    sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `'${CLIENT_CONFIG.sheetTabs.bridgeSales}'!A:F`,
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `'${CLIENT_CONFIG.sheetTabs.ticketPurchases}'!A:G`,
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `'${CLIENT_CONFIG.sheetTabs.adSpend}'!A:D`,
    }),
  ]);

  const bridgeSalesRows = bridgeSalesRes.data.values || [];
  const ticketPurchasesRows = ticketPurchasesRes.data.values || [];
  const adSpendRows = adSpendRes.data.values || [];

  // Calculate bridgesales within date range (prev webinar 9pm to current webinar 9pm)
  let bridgeSalesAmount = 0;
  let bridgeSalesCount = 0;

  for (let i = 1; i < bridgeSalesRows.length; i++) {
    const row = bridgeSalesRows[i];
    if (!row || !row[CLIENT_CONFIG.columnIndices.bridgeSalesDate]) continue;

    const saleDate = parseSheetDate(row[CLIENT_CONFIG.columnIndices.bridgeSalesDate]);
    if (!saleDate) continue;

    // Check if sale is within the bridgesales window
    if (saleDate > prevWebinarEnd && saleDate <= currentWebinarEnd) {
      bridgeSalesAmount += parseNumber(row[CLIENT_CONFIG.columnIndices.bridgeSalesAmount]);
      bridgeSalesCount++;
    }
  }

  // Calculate ticket sales on webinar day only (start of day to 11:59pm)
  let ticketSalesAmount = 0;
  let ticketSalesCount = 0;

  for (let i = 1; i < ticketPurchasesRows.length; i++) {
    const row = ticketPurchasesRows[i];
    if (!row || !row[CLIENT_CONFIG.columnIndices.ticketPurchasesDate]) continue;

    const purchaseDate = parseSheetDate(row[CLIENT_CONFIG.columnIndices.ticketPurchasesDate]);
    if (!purchaseDate) continue;

    // Check if purchase is on webinar day
    if (purchaseDate >= dayStart && purchaseDate <= dayEnd) {
      ticketSalesAmount += parseNumber(row[CLIENT_CONFIG.columnIndices.ticketPurchasesAmount]);
      ticketSalesCount++;
    }
  }

  // Calculate ad spend for the webinar period
  let adSpend = 0;

  // Debug: Log the date range we're looking for
  console.log("Ad Spend Date Range:", {
    start: adSpendRange.start.toISOString(),
    end: adSpendRange.end.toISOString(),
    days: adSpendRange.days,
    webinarDay: webinarDate.getDay(),
  });

  for (let i = 1; i < adSpendRows.length; i++) {
    const row = adSpendRows[i];
    if (!row || !row[CLIENT_CONFIG.columnIndices.adSpendDate]) continue;

    const spendDate = parseSheetDate(row[CLIENT_CONFIG.columnIndices.adSpendDate]);

    // Debug: Log first few rows to see the date format
    if (i <= 3) {
      console.log(`Ad Spend Row ${i}:`, {
        rawDate: row[CLIENT_CONFIG.columnIndices.adSpendDate],
        parsedDate: spendDate?.toISOString() || "null",
        amount: row[CLIENT_CONFIG.columnIndices.adSpendAmount]
      });
    }

    if (!spendDate) continue;

    // Check if spend date is within the ad spend range
    if (isDateInRange(spendDate, adSpendRange.start, adSpendRange.end)) {
      adSpend += parseNumber(row[CLIENT_CONFIG.columnIndices.adSpendAmount]);
    }
  }

  return {
    bridgeSalesAmount,
    bridgeSalesCount,
    ticketSalesAmount,
    ticketSalesCount,
    adSpend,
    adSpendDays: adSpendRange.days,
  };
}

// Safely fetch a sheet range, returning empty array if the tab doesn't exist
async function safeGetValues(
  sheets: Awaited<ReturnType<typeof getGoogleSheetsClient>>["sheets"],
  sheetId: string,
  range: string
): Promise<unknown[][] | null | undefined> {
  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range,
    });
    return res.data.values;
  } catch {
    // Tab doesn't exist yet or is empty — return empty
    return undefined;
  }
}

export async function getChallengeStats(): Promise<ChallengeStats> {
  const { sheets, sheetId } = await getGoogleSheetsClient();

  // Fetch data from all tabs in parallel (gracefully handles missing tabs)
  const [adSpendRows, registrantsRows, bridgeSalesRows, ticketPurchasesRows] = await Promise.all([
    safeGetValues(sheets, sheetId, `'${CLIENT_CONFIG.sheetTabs.adSpend}'!A:D`),
    safeGetValues(sheets, sheetId, `'${CLIENT_CONFIG.sheetTabs.registrants}'!A:Z`),
    safeGetValues(sheets, sheetId, `'${CLIENT_CONFIG.sheetTabs.bridgeSales}'!A:F`),
    safeGetValues(sheets, sheetId, `'${CLIENT_CONFIG.sheetTabs.ticketPurchases}'!A:G`),
  ]);

  // Daily Ad Spend - sum amount column
  const totalAdSpend = sumColumn(adSpendRows, CLIENT_CONFIG.columnIndices.adSpendAmount);

  // Webinar Registrants - count rows excluding header + offset for registrants not in sheet
  const totalRegistrants = countRows(registrantsRows) + CLIENT_CONFIG.registrantOffset;

  // Bridge Sales - sum amount column
  const bridgeSales = sumColumn(bridgeSalesRows, CLIENT_CONFIG.columnIndices.bridgeSalesAmount);

  // Ticket Purchases - count for tickets sold, sum amount column for revenue
  const totalTicketsSold = countRows(ticketPurchasesRows);
  const ticketSalesRevenue = sumColumn(ticketPurchasesRows, CLIENT_CONFIG.columnIndices.ticketPurchasesAmount);

  // Calculate derived metrics
  const costPerRegistrant = totalRegistrants > 0 ? totalAdSpend / totalRegistrants : 0;
  const costPerTicket = totalTicketsSold > 0 ? totalAdSpend / totalTicketsSold : 0;

  // Net Profit = Revenue - Ad Spend
  const netProfit = ticketSalesRevenue + bridgeSales - totalAdSpend;

  return {
    totalAdSpend,
    totalRegistrants,
    costPerRegistrant,
    totalTicketsSold,
    ticketSalesRevenue,
    costPerTicket,
    bridgeSales,
    netProfit,
  };
}
