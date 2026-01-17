const SLACK_API_BASE = "https://slack.com/api";

// Common Slack emoji shortcodes to Unicode mapping
const emojiMap: Record<string, string> = {
  tada: "🎉",
  party_popper: "🎉",
  rocket: "🚀",
  fire: "🔥",
  heart: "❤️",
  star: "⭐",
  sparkles: "✨",
  check: "✅",
  white_check_mark: "✅",
  x: "❌",
  warning: "⚠️",
  moneybag: "💰",
  money_with_wings: "💸",
  dollar: "💵",
  credit_card: "💳",
  chart_with_upwards_trend: "📈",
  trophy: "🏆",
  clap: "👏",
  thumbsup: "👍",
  "+1": "👍",
  thumbsdown: "👎",
  "-1": "👎",
  wave: "👋",
  raised_hands: "🙌",
  pray: "🙏",
  muscle: "💪",
  eyes: "👀",
  loudspeaker: "📢",
  mega: "📣",
  bell: "🔔",
  email: "📧",
  envelope: "✉️",
  ticket: "🎟️",
  admission_tickets: "🎟️",
  calendar: "📅",
  clock: "🕐",
  hourglass: "⏳",
  link: "🔗",
  bulb: "💡",
  gear: "⚙️",
  wrench: "🔧",
  hammer: "🔨",
  computer: "💻",
  iphone: "📱",
  house: "🏠",
  office: "🏢",
  briefcase: "💼",
  chart: "📊",
  bar_chart: "📊",
  clipboard: "📋",
  memo: "📝",
  pencil: "✏️",
  book: "📖",
  bookmark: "🔖",
  pushpin: "📌",
  round_pushpin: "📍",
  triangular_flag_on_post: "🚩",
  lock: "🔒",
  unlock: "🔓",
  key: "🔑",
  mag: "🔍",
  zap: "⚡",
  boom: "💥",
  collision: "💥",
  sweat_drops: "💦",
  dash: "💨",
  cloud: "☁️",
  sunny: "☀️",
  rainbow: "🌈",
  umbrella: "☂️",
  snowflake: "❄️",
  comet: "☄️",
  earth_americas: "🌎",
  globe_with_meridians: "🌐",
  new: "🆕",
  free: "🆓",
  sos: "🆘",
  atm: "🏧",
  no_entry: "⛔",
  no_entry_sign: "🚫",
  100: "💯",
  1234: "🔢",
  arrow_right: "➡️",
  arrow_left: "⬅️",
  arrow_up: "⬆️",
  arrow_down: "⬇️",
  point_right: "👉",
  point_left: "👈",
  point_up: "👆",
  point_down: "👇",
  red_circle: "🔴",
  orange_circle: "🟠",
  yellow_circle: "🟡",
  green_circle: "🟢",
  blue_circle: "🔵",
  purple_circle: "🟣",
  white_circle: "⚪",
  black_circle: "⚫",
  large_green_circle: "🟢",
  large_red_circle: "🔴",
  smile: "😊",
  smiley: "😃",
  grinning: "😀",
  joy: "😂",
  sob: "😭",
  thinking_face: "🤔",
  thinking: "🤔",
  sunglasses: "😎",
  heart_eyes: "😍",
  wink: "😉",
  stuck_out_tongue: "😛",
  scream: "😱",
  angry: "😠",
  rage: "😡",
  pensive: "😔",
  confused: "😕",
  worried: "😟",
  disappointed: "😞",
  cry: "😢",
  persevere: "😣",
  cold_sweat: "😰",
  relieved: "😌",
  grin: "😁",
  sweat_smile: "😅",
  laughing: "😆",
  innocent: "😇",
  smirk: "😏",
  relaxed: "☺️",
  yum: "😋",
  mask: "😷",
  sleeping: "😴",
  zzz: "💤",
  poop: "💩",
  ghost: "👻",
  alien: "👽",
  robot_face: "🤖",
  robot: "🤖",
  cat: "🐱",
  dog: "🐶",
  bear: "🐻",
  panda_face: "🐼",
  koala: "🐨",
  tiger: "🐯",
  lion_face: "🦁",
  lion: "🦁",
  cow: "🐮",
  pig: "🐷",
  frog: "🐸",
  monkey_face: "🐵",
  see_no_evil: "🙈",
  hear_no_evil: "🙉",
  speak_no_evil: "🙊",
  chicken: "🐔",
  penguin: "🐧",
  bird: "🐦",
  hatching_chick: "🐣",
  hatched_chick: "🐥",
  eagle: "🦅",
  duck: "🦆",
  owl: "🦉",
  bat: "🦇",
  shark: "🦈",
  whale: "🐋",
  dolphin: "🐬",
  fish: "🐟",
  octopus: "🐙",
  butterfly: "🦋",
  bug: "🐛",
  bee: "🐝",
  honeybee: "🐝",
  beetle: "🐞",
  ant: "🐜",
  spider: "🕷️",
  scorpion: "🦂",
  crab: "🦀",
  snake: "🐍",
  turtle: "🐢",
  crocodile: "🐊",
  lizard: "🦎",
  dragon: "🐉",
  dragon_face: "🐲",
  sauropod: "🦕",
  "t-rex": "🦖",
  seedling: "🌱",
  evergreen_tree: "🌲",
  deciduous_tree: "🌳",
  palm_tree: "🌴",
  cactus: "🌵",
  tulip: "🌷",
  sunflower: "🌻",
  rose: "🌹",
  hibiscus: "🌺",
  cherry_blossom: "🌸",
  bouquet: "💐",
  mushroom: "🍄",
  chestnut: "🌰",
  maple_leaf: "🍁",
  fallen_leaf: "🍂",
  leaves: "🍃",
  four_leaf_clover: "🍀",
  shamrock: "☘️",
};

function convertSlackEmojis(text: string): string {
  // Convert :emoji_name: to actual emoji
  return text.replace(/:([a-z0-9_+-]+):/gi, (match, emojiName) => {
    const emoji = emojiMap[emojiName.toLowerCase()];
    return emoji || match; // Return original if not found
  });
}

export interface SlackMessage {
  id: string;
  text: string;
  timestamp: string;
  username: string;
  userImage?: string;
  eventType: "registration" | "ticket" | "purchase" | "sale" | "other";
}

interface SlackApiMessage {
  ts: string;
  text: string;
  user?: string;
  username?: string;
  bot_id?: string;
  icons?: {
    image_48?: string;
  };
}

interface SlackConversationsHistoryResponse {
  ok: boolean;
  messages?: SlackApiMessage[];
  error?: string;
}

interface SlackUserInfoResponse {
  ok: boolean;
  user?: {
    name: string;
    profile: {
      display_name?: string;
      real_name?: string;
      image_48?: string;
    };
  };
  error?: string;
}

// Cache for user info to avoid repeated API calls
const userCache = new Map<string, { name: string; image?: string }>();

function detectEventType(text: string): SlackMessage["eventType"] {
  const lowerText = text.toLowerCase();

  // Check for registration keywords
  if (
    lowerText.includes("register") ||
    lowerText.includes("signed up") ||
    lowerText.includes("new lead") ||
    lowerText.includes("opted in")
  ) {
    return "registration";
  }

  // Check for ticket purchase
  if (
    lowerText.includes("ticket") ||
    lowerText.includes("🎟") ||
    lowerText.includes("vip")
  ) {
    return "ticket";
  }

  // Check for general purchase/sale
  if (
    lowerText.includes("purchase") ||
    lowerText.includes("bought") ||
    lowerText.includes("order") ||
    lowerText.includes("💰") ||
    lowerText.includes("💵")
  ) {
    return "purchase";
  }

  // Check for sale keywords
  if (
    lowerText.includes("sale") ||
    lowerText.includes("sold") ||
    lowerText.includes("revenue")
  ) {
    return "sale";
  }

  return "other";
}

function formatRelativeTime(timestamp: string): string {
  const ts = parseFloat(timestamp) * 1000; // Slack uses seconds.microseconds
  const now = Date.now();
  const diff = now - ts;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  return "Just now";
}

// Default bot info when user lookup fails
const DEFAULT_BOT = {
  name: "Automated Offers Bot",
  icon: "🔔",
};

async function getUserInfo(
  token: string,
  userId: string
): Promise<{ name: string; image?: string }> {
  // Check cache first
  if (userCache.has(userId)) {
    return userCache.get(userId)!;
  }

  try {
    const response = await fetch(`${SLACK_API_BASE}/users.info?user=${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data: SlackUserInfoResponse = await response.json();

    if (data.ok && data.user) {
      const result = {
        name:
          data.user.profile.display_name ||
          data.user.profile.real_name ||
          data.user.name,
        image: data.user.profile.image_48,
      };
      userCache.set(userId, result);
      return result;
    }

    // If missing_scope error or other error, use default bot name
    const fallback = { name: DEFAULT_BOT.name };
    userCache.set(userId, fallback);
    return fallback;
  } catch (error) {
    console.error("Error fetching user info:", error);
  }

  return { name: DEFAULT_BOT.name };
}

export async function getSlackMessages(limit: number = 10): Promise<SlackMessage[]> {
  const token = process.env.SLACK_TOKEN;
  const channelId = process.env.SLACK_CHANNEL_ID;

  if (!token) {
    throw new Error("SLACK_TOKEN is not set");
  }

  if (!channelId) {
    throw new Error("SLACK_CHANNEL_ID is not set");
  }

  const response = await fetch(
    `${SLACK_API_BASE}/conversations.history?channel=${channelId}&limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data: SlackConversationsHistoryResponse = await response.json();

  if (!data.ok) {
    throw new Error(`Slack API error: ${data.error}`);
  }

  if (!data.messages) {
    return [];
  }

  // Process messages and fetch user info
  const messages: SlackMessage[] = await Promise.all(
    data.messages.map(async (msg) => {
      let username = "Unknown";
      let userImage: string | undefined;

      if (msg.username) {
        // Bot or app message with username
        username = msg.username;
        userImage = msg.icons?.image_48;
      } else if (msg.user) {
        // User message - fetch user info
        const userInfo = await getUserInfo(token, msg.user);
        username = userInfo.name;
        userImage = userInfo.image;
      }

      return {
        id: msg.ts,
        text: convertSlackEmojis(msg.text),
        timestamp: formatRelativeTime(msg.ts),
        username,
        userImage,
        eventType: detectEventType(msg.text),
      };
    })
  );

  return messages;
}
