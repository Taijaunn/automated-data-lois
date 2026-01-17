import { ClientSecretCredential } from "@azure/identity";
import { Client } from "@microsoft/microsoft-graph-client";
import { TokenCredentialAuthenticationProvider } from "@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials";

const MAILBOX = "challenge@thesalonsuitemodel.com";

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

export interface EmailMessage {
  id: string;
  subject: string;
  from: {
    name: string;
    email: string;
  };
  receivedDateTime: string;
  bodyPreview: string;
  body?: string;
  isRead: boolean;
  hasAttachments: boolean;
  importance: string;
}

export interface EmailListResponse {
  emails: EmailMessage[];
  unreadCount: number;
}

// Get list of recent emails from all folders
export async function getEmails(limit: number = 10): Promise<EmailListResponse> {
  const client = getGraphClient();

  // Get emails from inbox
  const response = await client
    .api(`/users/${MAILBOX}/messages`)
    .top(limit)
    .select("id,subject,from,receivedDateTime,bodyPreview,isRead,hasAttachments,importance")
    .orderby("receivedDateTime desc")
    .get();

  const emails: EmailMessage[] = response.value.map((msg: any) => ({
    id: msg.id,
    subject: msg.subject || "(No Subject)",
    from: {
      name: msg.from?.emailAddress?.name || "Unknown",
      email: msg.from?.emailAddress?.address || "",
    },
    receivedDateTime: msg.receivedDateTime,
    bodyPreview: msg.bodyPreview || "",
    isRead: msg.isRead,
    hasAttachments: msg.hasAttachments,
    importance: msg.importance,
  }));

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

// Get single email with full body
export async function getEmail(messageId: string): Promise<EmailMessage> {
  const client = getGraphClient();

  const msg = await client
    .api(`/users/${MAILBOX}/messages/${messageId}`)
    .select("id,subject,from,receivedDateTime,bodyPreview,body,isRead,hasAttachments,importance")
    .get();

  return {
    id: msg.id,
    subject: msg.subject || "(No Subject)",
    from: {
      name: msg.from?.emailAddress?.name || "Unknown",
      email: msg.from?.emailAddress?.address || "",
    },
    receivedDateTime: msg.receivedDateTime,
    bodyPreview: msg.bodyPreview || "",
    body: msg.body?.content || "",
    isRead: msg.isRead,
    hasAttachments: msg.hasAttachments,
    importance: msg.importance,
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
          content: replyBody.replace(/\n/g, "<br>"),
        },
      },
    });
}
