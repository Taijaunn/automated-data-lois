import { google } from "googleapis";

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

export async function getChallengeStats(): Promise<ChallengeStats> {
  const { sheets, sheetId } = await getGoogleSheetsClient();

  // Fetch data from all tabs in parallel
  const [adSpendRes, registrantsRes, bridgeSalesRes, ticketPurchasesRes] = await Promise.all([
    sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Daily Ad Spend!A:D",
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "'Webinar Registrants'!A:Z",
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Bridgesales!A:F",
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Ticket Purchases!A:G",
    }),
  ]);

  // Daily Ad Spend - sum Column D (index 3)
  const totalAdSpend = sumColumn(adSpendRes.data.values, 3);

  // Webinar Registrants - count rows excluding header
  const totalRegistrants = countRows(registrantsRes.data.values);

  // Bridge Sales - sum Column F (index 5)
  const bridgeSales = sumColumn(bridgeSalesRes.data.values, 5);

  // Ticket Purchases - count for tickets sold, sum Column G (index 6) for revenue
  const ticketPurchasesRows = ticketPurchasesRes.data.values;
  const totalTicketsSold = countRows(ticketPurchasesRows);
  const ticketSalesRevenue = sumColumn(ticketPurchasesRows, 6);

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
