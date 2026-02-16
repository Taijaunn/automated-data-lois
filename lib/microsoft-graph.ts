import { ClientSecretCredential } from "@azure/identity";
import { Client } from "@microsoft/microsoft-graph-client";
import { TokenCredentialAuthenticationProvider } from "@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials";
import { CLIENT_CONFIG } from "./client-config";

const MAILBOX = CLIENT_CONFIG.mailbox;

function getGraphClient(): Client {
  const tenantId = process.env.MICROSOFT_TENANT_ID;
  const clientId = process.env.MICROSOFT_CLIENT_ID;
  const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;

  if (!tenantId || !clientId || !clientSecret) {
    throw new Error("Microsoft Graph API credentials are not configured");
  }

  const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);

  const authProvider = new TokenCredentialAuthenticationProvider(credential, {
    scopes: ["https://graph.microsoft.com/.default"],
  });

  return Client.initWithMiddleware({ authProvider });
}

export interface ReplyInfo {
  repliedAt: string;
  replyBody: string;
  replyPreview: string;
}

export interface EmailAttachment {
  id: string;
  name: string;
  contentType: string;
  size: number;
  contentBytes?: string;
}

export interface EmailRecipient {
  name: string;
  email: string;
}

export interface EmailMessage {
  id: string;
  subject: string;
  conversationId: string;
  from: {
    name: string;
    email: string;
  };
  toRecipients?: EmailRecipient[];
  ccRecipients?: EmailRecipient[];
  receivedDateTime: string;
  bodyPreview: string;
  body?: string;
  isRead: boolean;
  hasAttachments: boolean;
  importance: string;
  flag?: {
    flagStatus: "notFlagged" | "flagged" | "complete";
  };
  attachments?: EmailAttachment[];
  reply?: ReplyInfo;
}

export interface EmailListResponse {
  emails: EmailMessage[];
  unreadCount: number;
}

// Store sent items with their timestamps for proper reply matching
interface SentItemInfo {
  sentDateTime: string;
  bodyPreview: string;
  body: string;
  subject: string;
}

// Get sent items (our replies) to match with inbox emails
async function getSentReplies(client: Client): Promise<Map<string, SentItemInfo[]>> {
  const repliesMap = new Map<string, SentItemInfo[]>();

  try {
    const sentItems = await client
      .api(`/users/${MAILBOX}/mailFolders/sentitems/messages`)
      .top(50)
      .select("conversationId,sentDateTime,bodyPreview,body,subject")
      .orderby("sentDateTime desc")
      .get();

    for (const msg of sentItems.value) {
      if (msg.conversationId) {
        const existing = repliesMap.get(msg.conversationId) || [];
        existing.push({
          sentDateTime: msg.sentDateTime,
          bodyPreview: msg.bodyPreview || "",
          body: msg.body?.content || "",
          subject: msg.subject || "",
        });
        repliesMap.set(msg.conversationId, existing);
      }
    }
  } catch (error) {
    console.error("Error fetching sent items:", error);
  }

  return repliesMap;
}

// Find if we have a reply that was sent AFTER the email was received
function findReplyForEmail(
  sentItems: SentItemInfo[] | undefined,
  emailReceivedDateTime: string
): ReplyInfo | undefined {
  if (!sentItems || sentItems.length === 0) return undefined;

  const emailReceivedTime = new Date(emailReceivedDateTime).getTime();

  // Find sent items that were sent AFTER the email was received
  // and have "Re:" in subject (indicating it's a reply)
  for (const item of sentItems) {
    const sentTime = new Date(item.sentDateTime).getTime();
    const isAfterReceived = sentTime > emailReceivedTime;
    const isReply = item.subject.toLowerCase().startsWith("re:");

    if (isAfterReceived && isReply) {
      return {
        repliedAt: item.sentDateTime,
        replyBody: item.body,
        replyPreview: item.bodyPreview,
      };
    }
  }

  return undefined;
}

// Helper to extract clean email address (handles X500 format)
function cleanEmailAddress(address: string | undefined): string {
  if (!address) return "";
  // Check if it's an X500 address format
  if (address.startsWith("/O=") || address.startsWith("/o=")) {
    // Try to extract email from the CN part or return empty
    return "";
  }
  return address;
}

// Get list of recent emails from inbox only
export async function getEmails(limit: number = 10): Promise<EmailListResponse> {
  const client = getGraphClient();

  // Get emails from inbox only (not sent items) with conversationId, flag, and sender
  const response = await client
    .api(`/users/${MAILBOX}/mailFolders/inbox/messages`)
    .top(limit)
    .select("id,subject,conversationId,from,sender,receivedDateTime,bodyPreview,isRead,hasAttachments,importance,flag")
    .orderby("receivedDateTime desc")
    .get();

  // Get sent items to find replies
  const repliesMap = await getSentReplies(client);

  const emails: EmailMessage[] = response.value.map((msg: any) => {
    // Find a reply that was sent AFTER this email was received
    const sentItems = msg.conversationId ? repliesMap.get(msg.conversationId) : undefined;
    const reply = findReplyForEmail(sentItems, msg.receivedDateTime);

    // Try to get clean email - prefer sender over from, fallback to name-based email
    let email = cleanEmailAddress(msg.sender?.emailAddress?.address) ||
                cleanEmailAddress(msg.from?.emailAddress?.address);

    // If still no valid email, try to construct from name if it looks like an email
    if (!email) {
      const name = msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "";
      if (name.includes("@")) {
        email = name;
      }
    }

    return {
      id: msg.id,
      subject: msg.subject || "(No Subject)",
      conversationId: msg.conversationId || "",
      from: {
        name: msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "Unknown",
        email: email,
      },
      receivedDateTime: msg.receivedDateTime,
      bodyPreview: msg.bodyPreview || "",
      isRead: msg.isRead,
      hasAttachments: msg.hasAttachments,
      importance: msg.importance,
      flag: msg.flag,
      reply,
    };
  });

  // Get unread count
  const unreadResponse = await client
    .api(`/users/${MAILBOX}/mailFolders/inbox`)
    .select("unreadItemCount")
    .get();

  return {
    emails,
    unreadCount: unreadResponse.unreadItemCount || 0,
  };
}

// Get list of sent emails
export async function getSentEmails(limit: number = 25): Promise<EmailListResponse> {
  const client = getGraphClient();

  const response = await client
    .api(`/users/${MAILBOX}/mailFolders/sentitems/messages`)
    .top(limit)
    .select("id,subject,conversationId,toRecipients,sentDateTime,bodyPreview,hasAttachments,importance,flag")
    .orderby("sentDateTime desc")
    .get();

  const emails: EmailMessage[] = response.value.map((msg: any) => {
    // For sent emails, show the recipient(s) instead of sender
    const toRecipients = msg.toRecipients || [];
    const firstRecipient = toRecipients[0]?.emailAddress;
    const recipientCount = toRecipients.length;

    let recipientName = firstRecipient?.name || firstRecipient?.address || "Unknown";
    if (recipientCount > 1) {
      recipientName = `${recipientName} +${recipientCount - 1} more`;
    }

    return {
      id: msg.id,
      subject: msg.subject || "(No Subject)",
      conversationId: msg.conversationId || "",
      from: {
        name: recipientName,
        email: firstRecipient?.address || "",
      },
      receivedDateTime: msg.sentDateTime, // Use sentDateTime for sent emails
      bodyPreview: msg.bodyPreview || "",
      isRead: true, // Sent emails are always "read"
      hasAttachments: msg.hasAttachments,
      importance: msg.importance,
      flag: msg.flag,
    };
  });

  return {
    emails,
    unreadCount: 0, // No unread count for sent items
  };
}

// Get single email with full body
export async function getEmail(messageId: string): Promise<EmailMessage> {
  const client = getGraphClient();

  const msg = await client
    .api(`/users/${MAILBOX}/messages/${messageId}`)
    .select("id,subject,conversationId,from,sender,toRecipients,ccRecipients,receivedDateTime,bodyPreview,body,isRead,hasAttachments,importance,flag")
    .get();

  // Check if we have a reply for this conversation that was sent AFTER this email
  let reply: ReplyInfo | undefined;
  if (msg.conversationId) {
    const repliesMap = await getSentReplies(client);
    const sentItems = repliesMap.get(msg.conversationId);
    reply = findReplyForEmail(sentItems, msg.receivedDateTime);
  }

  // Get attachments if present
  let attachments: EmailAttachment[] | undefined;
  if (msg.hasAttachments) {
    attachments = await getEmailAttachments(messageId);
  }

  // Try to get clean email - prefer sender over from
  let email = cleanEmailAddress(msg.sender?.emailAddress?.address) ||
              cleanEmailAddress(msg.from?.emailAddress?.address);

  // If still no valid email, try to construct from name if it looks like an email
  if (!email) {
    const name = msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "";
    if (name.includes("@")) {
      email = name;
    }
  }

  // Parse toRecipients
  const toRecipients: EmailRecipient[] = (msg.toRecipients || []).map((r: any) => ({
    name: r.emailAddress?.name || "",
    email: cleanEmailAddress(r.emailAddress?.address) || r.emailAddress?.name || "",
  }));

  // Parse ccRecipients
  const ccRecipients: EmailRecipient[] = (msg.ccRecipients || []).map((r: any) => ({
    name: r.emailAddress?.name || "",
    email: cleanEmailAddress(r.emailAddress?.address) || r.emailAddress?.name || "",
  }));

  return {
    id: msg.id,
    subject: msg.subject || "(No Subject)",
    conversationId: msg.conversationId || "",
    from: {
      name: msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "Unknown",
      email: email,
    },
    toRecipients,
    ccRecipients,
    receivedDateTime: msg.receivedDateTime,
    bodyPreview: msg.bodyPreview || "",
    body: msg.body?.content || "",
    isRead: msg.isRead,
    hasAttachments: msg.hasAttachments,
    importance: msg.importance,
    flag: msg.flag,
    attachments,
    reply,
  };
}

// Mark email as read
export async function markAsRead(messageId: string): Promise<void> {
  const client = getGraphClient();

  await client
    .api(`/users/${MAILBOX}/messages/${messageId}`)
    .patch({ isRead: true });
}

// Mark email as unread
export async function markAsUnread(messageId: string): Promise<void> {
  const client = getGraphClient();

  await client
    .api(`/users/${MAILBOX}/messages/${messageId}`)
    .patch({ isRead: false });
}

// Reply to an email
export async function replyToEmail(messageId: string, replyBody: string): Promise<void> {
  const client = getGraphClient();

  await client
    .api(`/users/${MAILBOX}/messages/${messageId}/reply`)
    .post({
      message: {
        body: {
          contentType: "HTML",
          content: replyBody,
        },
      },
    });
}

// Get email attachments
export async function getEmailAttachments(messageId: string): Promise<EmailAttachment[]> {
  const client = getGraphClient();

  try {
    const response = await client
      .api(`/users/${MAILBOX}/messages/${messageId}/attachments`)
      .get();

    return response.value.map((att: any) => ({
      id: att.id,
      name: att.name,
      contentType: att.contentType,
      size: att.size,
      contentBytes: att.contentBytes,
    }));
  } catch (error) {
    console.error("Error fetching attachments:", error);
    return [];
  }
}

// Get single attachment with content
export async function getAttachment(messageId: string, attachmentId: string): Promise<EmailAttachment | null> {
  const client = getGraphClient();

  try {
    const att = await client
      .api(`/users/${MAILBOX}/messages/${messageId}/attachments/${attachmentId}`)
      .get();

    return {
      id: att.id,
      name: att.name,
      contentType: att.contentType,
      size: att.size,
      contentBytes: att.contentBytes,
    };
  } catch (error) {
    console.error("Error fetching attachment:", error);
    return null;
  }
}

// Toggle flag/star on email
export async function toggleEmailFlag(messageId: string, flagged: boolean): Promise<void> {
  const client = getGraphClient();

  await client
    .api(`/users/${MAILBOX}/messages/${messageId}`)
    .patch({
      flag: {
        flagStatus: flagged ? "flagged" : "notFlagged",
      },
    });
}

// Send a new email (not a reply)
export async function sendNewEmail(
  to: string[],
  subject: string,
  body: string,
  cc?: string[],
  bcc?: string[]
): Promise<void> {
  const client = getGraphClient();

  const toRecipients = to.map((email) => ({
    emailAddress: { address: email },
  }));

  const ccRecipients = cc?.map((email) => ({
    emailAddress: { address: email },
  }));

  const bccRecipients = bcc?.map((email) => ({
    emailAddress: { address: email },
  }));

  await client.api(`/users/${MAILBOX}/sendMail`).post({
    message: {
      subject,
      body: {
        contentType: "HTML",
        content: body,
      },
      toRecipients,
      ccRecipients,
      bccRecipients,
    },
  });
}

// Get recent email addresses (for compose autocomplete)
export async function getRecentContacts(): Promise<string[]> {
  const client = getGraphClient();

  try {
    // Get recent sent items to extract email addresses
    const sentItems = await client
      .api(`/users/${MAILBOX}/mailFolders/sentitems/messages`)
      .top(50)
      .select("toRecipients,ccRecipients")
      .orderby("sentDateTime desc")
      .get();

    const emailSet = new Set<string>();

    for (const msg of sentItems.value) {
      if (msg.toRecipients) {
        for (const recipient of msg.toRecipients) {
          if (recipient.emailAddress?.address) {
            emailSet.add(recipient.emailAddress.address);
          }
        }
      }
      if (msg.ccRecipients) {
        for (const recipient of msg.ccRecipients) {
          if (recipient.emailAddress?.address) {
            emailSet.add(recipient.emailAddress.address);
          }
        }
      }
    }

    return Array.from(emailSet).slice(0, 20);
  } catch (error) {
    console.error("Error fetching recent contacts:", error);
    return [];
  }
}

// ===== FOLDER MANAGEMENT =====

export interface MailFolder {
  id: string;
  displayName: string;
  parentFolderId?: string;
  childFolderCount: number;
  totalItemCount: number;
  unreadItemCount: number;
  isSystemFolder?: boolean;
}

// Get all mail folders
export async function getMailFolders(): Promise<MailFolder[]> {
  const client = getGraphClient();

  try {
    const response = await client
      .api(`/users/${MAILBOX}/mailFolders`)
      .top(50)
      .select("id,displayName,parentFolderId,childFolderCount,totalItemCount,unreadItemCount")
      .get();

    const systemFolders = ["inbox", "drafts", "sentitems", "deleteditems", "junkemail", "outbox", "archive"];

    return response.value.map((folder: any) => ({
      id: folder.id,
      displayName: folder.displayName,
      parentFolderId: folder.parentFolderId,
      childFolderCount: folder.childFolderCount || 0,
      totalItemCount: folder.totalItemCount || 0,
      unreadItemCount: folder.unreadItemCount || 0,
      isSystemFolder: systemFolders.includes(folder.displayName.toLowerCase().replace(/\s/g, "")),
    }));
  } catch (error) {
    console.error("Error fetching mail folders:", error);
    return [];
  }
}

// Create a new mail folder
export async function createMailFolder(displayName: string, parentFolderId?: string): Promise<MailFolder | null> {
  const client = getGraphClient();

  try {
    const endpoint = parentFolderId
      ? `/users/${MAILBOX}/mailFolders/${parentFolderId}/childFolders`
      : `/users/${MAILBOX}/mailFolders`;

    const response = await client
      .api(endpoint)
      .post({ displayName });

    return {
      id: response.id,
      displayName: response.displayName,
      parentFolderId: response.parentFolderId,
      childFolderCount: response.childFolderCount || 0,
      totalItemCount: response.totalItemCount || 0,
      unreadItemCount: response.unreadItemCount || 0,
      isSystemFolder: false,
    };
  } catch (error) {
    console.error("Error creating mail folder:", error);
    return null;
  }
}

// Rename a mail folder
export async function renameMailFolder(folderId: string, newDisplayName: string): Promise<boolean> {
  const client = getGraphClient();

  try {
    await client
      .api(`/users/${MAILBOX}/mailFolders/${folderId}`)
      .patch({ displayName: newDisplayName });
    return true;
  } catch (error) {
    console.error("Error renaming mail folder:", error);
    return false;
  }
}

// Delete a mail folder
export async function deleteMailFolder(folderId: string): Promise<boolean> {
  const client = getGraphClient();

  try {
    await client
      .api(`/users/${MAILBOX}/mailFolders/${folderId}`)
      .delete();
    return true;
  } catch (error) {
    console.error("Error deleting mail folder:", error);
    return false;
  }
}

// Move emails to a folder
export async function moveEmailsToFolder(messageIds: string[], destinationFolderId: string): Promise<{ success: string[]; failed: string[] }> {
  const client = getGraphClient();
  const success: string[] = [];
  const failed: string[] = [];

  for (const messageId of messageIds) {
    try {
      await client
        .api(`/users/${MAILBOX}/messages/${messageId}/move`)
        .post({ destinationId: destinationFolderId });
      success.push(messageId);
    } catch (error) {
      console.error(`Error moving message ${messageId}:`, error);
      failed.push(messageId);
    }
  }

  return { success, failed };
}

// Get emails from a specific folder
export async function getFolderEmails(folderId: string, limit: number = 50): Promise<EmailListResponse> {
  const client = getGraphClient();

  const response = await client
    .api(`/users/${MAILBOX}/mailFolders/${folderId}/messages`)
    .top(limit)
    .select("id,subject,conversationId,from,sender,receivedDateTime,bodyPreview,isRead,hasAttachments,importance,flag")
    .orderby("receivedDateTime desc")
    .get();

  // Get sent items to find replies
  const repliesMap = await getSentReplies(client);

  const emails: EmailMessage[] = response.value.map((msg: any) => {
    const sentItems = msg.conversationId ? repliesMap.get(msg.conversationId) : undefined;
    const reply = findReplyForEmail(sentItems, msg.receivedDateTime);

    let email = cleanEmailAddress(msg.sender?.emailAddress?.address) ||
                cleanEmailAddress(msg.from?.emailAddress?.address);

    if (!email) {
      const name = msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "";
      if (name.includes("@")) {
        email = name;
      }
    }

    return {
      id: msg.id,
      subject: msg.subject || "(No Subject)",
      conversationId: msg.conversationId || "",
      from: {
        name: msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "Unknown",
        email: email,
      },
      receivedDateTime: msg.receivedDateTime,
      bodyPreview: msg.bodyPreview || "",
      isRead: msg.isRead,
      hasAttachments: msg.hasAttachments,
      importance: msg.importance,
      flag: msg.flag,
      reply,
    };
  });

  // Get unread count for this folder
  const folderInfo = await client
    .api(`/users/${MAILBOX}/mailFolders/${folderId}`)
    .select("unreadItemCount")
    .get();

  return {
    emails,
    unreadCount: folderInfo.unreadItemCount || 0,
  };
}

// ===== BULK OPERATIONS =====

// Bulk mark emails as read/unread
export async function bulkMarkAsRead(messageIds: string[], isRead: boolean): Promise<{ success: string[]; failed: string[] }> {
  const client = getGraphClient();
  const success: string[] = [];
  const failed: string[] = [];

  for (const messageId of messageIds) {
    try {
      await client
        .api(`/users/${MAILBOX}/messages/${messageId}`)
        .patch({ isRead });
      success.push(messageId);
    } catch (error) {
      console.error(`Error updating message ${messageId}:`, error);
      failed.push(messageId);
    }
  }

  return { success, failed };
}

// Bulk delete emails (move to deleted items)
export async function bulkDeleteEmails(messageIds: string[]): Promise<{ success: string[]; failed: string[] }> {
  const client = getGraphClient();
  const success: string[] = [];
  const failed: string[] = [];

  // Get the deleted items folder ID
  let deletedItemsFolderId: string | null = null;
  try {
    const deletedFolder = await client
      .api(`/users/${MAILBOX}/mailFolders/deleteditems`)
      .select("id")
      .get();
    deletedItemsFolderId = deletedFolder.id;
  } catch (error) {
    console.error("Error getting deleted items folder:", error);
    return { success: [], failed: messageIds };
  }

  for (const messageId of messageIds) {
    try {
      await client
        .api(`/users/${MAILBOX}/messages/${messageId}/move`)
        .post({ destinationId: deletedItemsFolderId });
      success.push(messageId);
    } catch (error) {
      console.error(`Error deleting message ${messageId}:`, error);
      failed.push(messageId);
    }
  }

  return { success, failed };
}

// Bulk toggle star/flag
export async function bulkToggleFlag(messageIds: string[], flagged: boolean): Promise<{ success: string[]; failed: string[] }> {
  const client = getGraphClient();
  const success: string[] = [];
  const failed: string[] = [];

  for (const messageId of messageIds) {
    try {
      await client
        .api(`/users/${MAILBOX}/messages/${messageId}`)
        .patch({
          flag: {
            flagStatus: flagged ? "flagged" : "notFlagged",
          },
        });
      success.push(messageId);
    } catch (error) {
      console.error(`Error flagging message ${messageId}:`, error);
      failed.push(messageId);
    }
  }

  return { success, failed };
}

// ===== EXTENDED DATE RANGE =====

// Get emails with date range filter (for 30 days support)
export async function getEmailsWithDateRange(
  limit: number = 100,
  daysBack: number = 30
): Promise<EmailListResponse> {
  const client = getGraphClient();

  // Calculate the date filter
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysBack);
  const filterDate = cutoffDate.toISOString();

  const response = await client
    .api(`/users/${MAILBOX}/mailFolders/inbox/messages`)
    .top(limit)
    .filter(`receivedDateTime ge ${filterDate}`)
    .select("id,subject,conversationId,from,sender,receivedDateTime,bodyPreview,isRead,hasAttachments,importance,flag")
    .orderby("receivedDateTime desc")
    .get();

  // Get sent items to find replies
  const repliesMap = await getSentReplies(client);

  const emails: EmailMessage[] = response.value.map((msg: any) => {
    const sentItems = msg.conversationId ? repliesMap.get(msg.conversationId) : undefined;
    const reply = findReplyForEmail(sentItems, msg.receivedDateTime);

    let email = cleanEmailAddress(msg.sender?.emailAddress?.address) ||
                cleanEmailAddress(msg.from?.emailAddress?.address);

    if (!email) {
      const name = msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "";
      if (name.includes("@")) {
        email = name;
      }
    }

    return {
      id: msg.id,
      subject: msg.subject || "(No Subject)",
      conversationId: msg.conversationId || "",
      from: {
        name: msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "Unknown",
        email: email,
      },
      receivedDateTime: msg.receivedDateTime,
      bodyPreview: msg.bodyPreview || "",
      isRead: msg.isRead,
      hasAttachments: msg.hasAttachments,
      importance: msg.importance,
      flag: msg.flag,
      reply,
    };
  });

  // Get unread count
  const unreadResponse = await client
    .api(`/users/${MAILBOX}/mailFolders/inbox`)
    .select("unreadItemCount")
    .get();

  return {
    emails,
    unreadCount: unreadResponse.unreadItemCount || 0,
  };
}

// ===== EMAIL THREADING =====

// Get conversation thread (all emails in a conversation)
export async function getConversationThread(conversationId: string): Promise<EmailMessage[]> {
  const client = getGraphClient();

  try {
    // Search for all messages with this conversation ID across inbox and sent items
    const inboxResponse = await client
      .api(`/users/${MAILBOX}/mailFolders/inbox/messages`)
      .filter(`conversationId eq '${conversationId}'`)
      .select("id,subject,conversationId,from,sender,receivedDateTime,bodyPreview,body,isRead,hasAttachments,importance,flag")
      .orderby("receivedDateTime asc")
      .get();

    const sentResponse = await client
      .api(`/users/${MAILBOX}/mailFolders/sentitems/messages`)
      .filter(`conversationId eq '${conversationId}'`)
      .select("id,subject,conversationId,toRecipients,sentDateTime,bodyPreview,body,hasAttachments,importance,flag")
      .orderby("sentDateTime asc")
      .get();

    const allMessages: EmailMessage[] = [];

    // Process inbox messages
    for (const msg of inboxResponse.value) {
      let email = cleanEmailAddress(msg.sender?.emailAddress?.address) ||
                  cleanEmailAddress(msg.from?.emailAddress?.address);

      if (!email) {
        const name = msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "";
        if (name.includes("@")) {
          email = name;
        }
      }

      allMessages.push({
        id: msg.id,
        subject: msg.subject || "(No Subject)",
        conversationId: msg.conversationId || "",
        from: {
          name: msg.from?.emailAddress?.name || msg.sender?.emailAddress?.name || "Unknown",
          email: email,
        },
        receivedDateTime: msg.receivedDateTime,
        bodyPreview: msg.bodyPreview || "",
        body: msg.body?.content || "",
        isRead: msg.isRead,
        hasAttachments: msg.hasAttachments,
        importance: msg.importance,
        flag: msg.flag,
      });
    }

    // Process sent messages (mark them as "from us")
    for (const msg of sentResponse.value) {
      const toRecipients = msg.toRecipients || [];
      const firstRecipient = toRecipients[0]?.emailAddress;

      allMessages.push({
        id: msg.id,
        subject: msg.subject || "(No Subject)",
        conversationId: msg.conversationId || "",
        from: {
          name: "You",
          email: MAILBOX,
        },
        receivedDateTime: msg.sentDateTime,
        bodyPreview: msg.bodyPreview || "",
        body: msg.body?.content || "",
        isRead: true,
        hasAttachments: msg.hasAttachments,
        importance: msg.importance,
        flag: msg.flag,
      });
    }

    // Sort by date
    allMessages.sort((a, b) =>
      new Date(a.receivedDateTime).getTime() - new Date(b.receivedDateTime).getTime()
    );

    return allMessages;
  } catch (error) {
    console.error("Error fetching conversation thread:", error);
    return [];
  }
}
