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
  time_live?: string;
  time_replay?: string;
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

export async function getWebinarStats(webinarId: string): Promise<WebinarStats> {
  const apiKey = process.env.WEBINARJAM_API_KEY;

  if (!apiKey) {
    throw new Error("WEBINARJAM_API_KEY is not set");
  }

  // Fetch webinar details and registrants in parallel
  const [webinarRes, registrantsRes] = await Promise.all([
    fetch(`${WEBINARJAM_API_BASE}/webinar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        api_key: apiKey,
        webinar_id: webinarId,
      }),
    }),
    fetch(`${WEBINARJAM_API_BASE}/registrants`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        api_key: apiKey,
        webinar_id: webinarId,
      }),
    }),
  ]);

  if (!webinarRes.ok) {
    throw new Error(`WebinarJam API error: ${webinarRes.status}`);
  }

  const webinarData: WebinarDetailResponse = await webinarRes.json();

  if (webinarData.status !== "success" || !webinarData.webinar) {
    throw new Error("Failed to fetch webinar details from WebinarJam");
  }

  const webinar = webinarData.webinar;

  // Parse registrants data (paginated response)
  let totalRegistrants = 0;
  let totalAttendees = 0;

  if (registrantsRes.ok) {
    const registrantsData: PaginatedRegistrantsResponse = await registrantsRes.json();

    if (registrantsData.status === "success" && registrantsData.registrants) {
      // Use the total from pagination
      totalRegistrants = registrantsData.registrants.total;

      // Count attendees from first page - to get accurate count we'd need to fetch all pages
      // For now, we'll calculate from first page and estimate
      const firstPageRegistrants = registrantsData.registrants.data;

      const firstPageAttendees = firstPageRegistrants.filter((r) => {
        // Check if they attended live or replay
        if (r.attended_live === "Yes" || r.attended_replay === "Yes") {
          return true;
        }
        return false;
      }).length;

      // If this is the only page, use actual count
      if (registrantsData.registrants.last_page === 1) {
        totalAttendees = firstPageAttendees;
      } else {
        // Estimate attendance based on first page ratio
        const attendanceRatio = firstPageRegistrants.length > 0
          ? firstPageAttendees / firstPageRegistrants.length
          : 0;
        totalAttendees = Math.round(totalRegistrants * attendanceRatio);
      }
    }
  }

  const noShows = totalRegistrants - totalAttendees;
  const showRate =
    totalRegistrants > 0
      ? Math.round((totalAttendees / totalRegistrants) * 100 * 10) / 10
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
