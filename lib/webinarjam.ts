const WEBINARJAM_API_BASE = "https://api.webinarjam.com/webinarjam";

// Minimum webinar ID to show (filter out older webinars)
const MIN_WEBINAR_ID = 80;

export interface Webinar {
  webinar_id: string;
  name: string;
  schedule_date?: Date; // Date of the scheduled webinar
}

export interface WebinarStats {
  webinarId: string;
  webinarName: string;
  scheduleDate?: Date;
  totalRegistrants: number;
  totalAttendees: number;
  noShows: number;
  showRate: number;
}

interface ScheduleObject {
  date?: string; // Format varies, but typically includes date/time
  timezone?: string;
}

interface WebinarListResponse {
  status: string;
  webinars?: Array<{
    webinar_id: string;
    name: string;
    schedules?: ScheduleObject[];
  }>;
}

interface WebinarDetailResponse {
  status: string;
  webinar?: {
    webinar_id: string;
    name: string;
    schedules?: ScheduleObject[];
  };
}

interface Registrant {
  first_name: string;
  last_name: string;
  email: string;
  attended_live?: string;
  attended_replay?: string;
}

interface PaginatedRegistrantsResponse {
  status: string;
  registrants?: {
    data: Registrant[];
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

function parseScheduleDate(schedules?: ScheduleObject[], webinarName?: string): Date | undefined {
  // First try to get date from schedules object
  if (schedules && schedules.length > 0) {
    const schedule = schedules[0];
    if (schedule.date) {
      const parsed = new Date(schedule.date);
      if (!isNaN(parsed.getTime())) return parsed;
    }
  }

  // Fallback: Parse date from webinar name like "(1-15)" meaning January 15th
  // Webinars with ID > 80 are from January 2026 forward
  if (webinarName) {
    const dateMatch = webinarName.match(/\((\d{1,2})-(\d{1,2})\)/);
    if (dateMatch) {
      const month = parseInt(dateMatch[1], 10) - 1; // JS months are 0-indexed
      const day = parseInt(dateMatch[2], 10);

      // All webinars ID > 80 are from 2026
      const year = 2026;

      // Create the date at 7pm EST (webinar start time)
      const webinarDate = new Date(year, month, day, 19, 0, 0);

      return webinarDate;
    }
  }

  return undefined;
}

export async function getWebinars(): Promise<Webinar[]> {
  const apiKey = process.env.WEBINARJAM_API_KEY;

  if (!apiKey) {
    throw new Error("WEBINARJAM_API_KEY is not set");
  }

  const response = await fetch(`${WEBINARJAM_API_BASE}/webinars`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      api_key: apiKey,
    }),
  });

  if (!response.ok) {
    throw new Error(`WebinarJam API error: ${response.status}`);
  }

  const data: WebinarListResponse = await response.json();

  if (data.status !== "success" || !data.webinars) {
    throw new Error("Failed to fetch webinars from WebinarJam");
  }

  // Filter by webinar ID > MIN_WEBINAR_ID and map to our interface
  return data.webinars
    .filter((w) => parseInt(w.webinar_id, 10) > MIN_WEBINAR_ID)
    .map((w) => ({
      webinar_id: w.webinar_id,
      name: w.name,
      schedule_date: parseScheduleDate(w.schedules, w.name),
    }));
}

async function fetchAllRegistrants(apiKey: string, webinarId: string): Promise<Registrant[]> {
  const allRegistrants: Registrant[] = [];
  let currentPage = 1;
  let lastPage = 1;

  do {
    const response = await fetch(`${WEBINARJAM_API_BASE}/registrants`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        api_key: apiKey,
        webinar_id: webinarId,
        page: currentPage.toString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`WebinarJam API error: ${response.status}`);
    }

    const data: PaginatedRegistrantsResponse = await response.json();

    if (data.status !== "success" || !data.registrants) {
      break;
    }

    allRegistrants.push(...data.registrants.data);
    lastPage = data.registrants.last_page;
    currentPage++;
  } while (currentPage <= lastPage);

  return allRegistrants;
}

export async function getWebinarStats(webinarId: string): Promise<WebinarStats> {
  const apiKey = process.env.WEBINARJAM_API_KEY;

  if (!apiKey) {
    throw new Error("WEBINARJAM_API_KEY is not set");
  }

  // Fetch webinar details
  const webinarRes = await fetch(`${WEBINARJAM_API_BASE}/webinar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      api_key: apiKey,
      webinar_id: webinarId,
    }),
  });

  if (!webinarRes.ok) {
    throw new Error(`WebinarJam API error: ${webinarRes.status}`);
  }

  const webinarData: WebinarDetailResponse = await webinarRes.json();

  if (webinarData.status !== "success" || !webinarData.webinar) {
    throw new Error("Failed to fetch webinar details from WebinarJam");
  }

  const webinar = webinarData.webinar;
  const scheduleDate = parseScheduleDate(webinar.schedules, webinar.name);

  // Fetch ALL registrants (all pages)
  const allRegistrants = await fetchAllRegistrants(apiKey, webinarId);

  const totalRegistrants = allRegistrants.length;

  // Count LIVE attendees only
  const totalAttendees = allRegistrants.filter((r) => r.attended_live === "Yes").length;

  const noShows = totalRegistrants - totalAttendees;
  const showRate =
    totalRegistrants > 0
      ? Math.round((totalAttendees / totalRegistrants) * 100 * 100) / 100
      : 0;

  return {
    webinarId: webinar.webinar_id,
    webinarName: webinar.name,
    scheduleDate,
    totalRegistrants,
    totalAttendees,
    noShows,
    showRate,
  };
}
