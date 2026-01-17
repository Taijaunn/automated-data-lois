const WEBINARJAM_API_BASE = "https://api.webinarjam.com/webinarjam";

export interface Webinar {
  webinar_id: string;
  name: string;
}

export interface WebinarStats {
  webinarId: string;
  webinarName: string;
  totalRegistrants: number;
  totalAttendees: number;
  noShows: number;
  showRate: number;
}

interface WebinarListResponse {
  status: string;
  webinars?: Array<{
    webinar_id: string;
    name: string;
  }>;
}

interface WebinarDetailResponse {
  status: string;
  webinar?: {
    webinar_id: string;
    name: string;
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

  return data.webinars.map((w) => ({
    webinar_id: w.webinar_id,
    name: w.name,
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
    totalRegistrants,
    totalAttendees,
    noShows,
    showRate,
  };
}
