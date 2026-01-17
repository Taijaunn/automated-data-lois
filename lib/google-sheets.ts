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

// Cell mapping - update these to match your actual sheet structure
const CELL_MAPPING = {
  totalAdSpend: "B2",
  totalRegistrants: "B3",
  totalTicketsSold: "B4",
  ticketSalesRevenue: "B5",
  bridgeSales: "B6",
  netProfit: "B7",
};

export async function getChallengeStats(): Promise<ChallengeStats> {
  const { sheets, sheetId } = await getGoogleSheetsClient();

  // Fetch all cells in a single request for efficiency
  const range = "Master Tracker!B2:B7";

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
  });

  const values = response.data.values;

  if (!values || values.length < 6) {
    throw new Error("Could not fetch challenge stats from sheet");
  }

  // Parse values - remove currency symbols and commas
  const parseNumber = (val: string | undefined): number => {
    if (!val) return 0;
    const cleaned = val.toString().replace(/[$,]/g, "");
    return parseFloat(cleaned) || 0;
  };

  const totalAdSpend = parseNumber(values[0]?.[0]);
  const totalRegistrants = parseNumber(values[1]?.[0]);
  const totalTicketsSold = parseNumber(values[2]?.[0]);
  const ticketSalesRevenue = parseNumber(values[3]?.[0]);
  const bridgeSales = parseNumber(values[4]?.[0]);
  const netProfit = parseNumber(values[5]?.[0]);

  // Calculate derived metrics
  const costPerRegistrant =
    totalRegistrants > 0 ? totalAdSpend / totalRegistrants : 0;
  const costPerTicket =
    totalTicketsSold > 0 ? totalAdSpend / totalTicketsSold : 0;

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
