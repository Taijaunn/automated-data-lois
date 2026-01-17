const WEBINARJAM_API_BASE = "https://api.webinarjam.com/everwebinar";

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
    registrants?: number;
    attendees?: number;
    statistics?: {
      registrants?: number;
      live_attendees?: number;
      replay_attendees?: number;
    };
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

  const response = await fetch(`${WEBINARJAM_API_BASE}/webinar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      api_key: apiKey,
      webinar_id: webinarId,
    }),
  });

  if (!response.ok) {
    throw new Error(`WebinarJam API error: ${response.status}`);
  }

  const data: WebinarDetailResponse = await response.json();

  if (data.status !== "success" || !data.webinar) {
    throw new Error("Failed to fetch webinar details from WebinarJam");
  }

  const webinar = data.webinar;

  // Get registrants and attendees from statistics or direct fields
  const totalRegistrants =
    webinar.statistics?.registrants ?? webinar.registrants ?? 0;
  const liveAttendees = webinar.statistics?.live_attendees ?? 0;
  const replayAttendees = webinar.statistics?.replay_attendees ?? 0;
  const totalAttendees =
    webinar.attendees ?? liveAttendees + replayAttendees;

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
