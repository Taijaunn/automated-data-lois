"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import useSWR from "swr"
import { useIsMobile } from "@/hooks/use-mobile"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Mail,
  MailOpen,
  RefreshCw,
  AlertCircle,
  Inbox,
  Reply,
  Forward,
  Send,
  SendHorizonal,
  X,
  Loader2,
  CheckCircle,
  Paperclip,
  MessageSquareReply,
  Clock,
  Search,
  Filter,
  Star,
  Plus,
  Download,
  FileText,
  Image,
  File,
  Settings,
  GripVertical,
  Bold,
  Italic,
  Underline,
  Lock,
  ShieldAlert,
  ArrowLeft,
  CheckSquare,
  Square,
  Trash2,
  FolderPlus,
  FolderOpen,
  Folder,
  MoreHorizontal,
  Archive,
  Users,
  ChevronDown,
  ChevronRight,
  Edit2,
  Move,
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Types
interface ReplyInfo {
  repliedAt: string
  replyBody: string
  replyPreview: string
}

interface EmailAttachment {
  id: string
  name: string
  contentType: string
  size: number
}

interface EmailRecipient {
  name: string
  email: string
}

interface EmailMessage {
  id: string
  subject: string
  conversationId?: string
  from: {
    name: string
    email: string
  }
  toRecipients?: EmailRecipient[]
  ccRecipients?: EmailRecipient[]
  receivedDateTime: string
  bodyPreview: string
  body?: string
  isRead: boolean
  hasAttachments: boolean
  importance: string
  flag?: {
    flagStatus: "notFlagged" | "flagged" | "complete"
  }
  attachments?: EmailAttachment[]
  reply?: ReplyInfo
}

interface ApiResponse {
  success: boolean
  data: {
    emails: EmailMessage[]
    unreadCount: number
  } | null
  error: string | null
}

interface EmailDetailResponse {
  success: boolean
  data: EmailMessage | null
  error: string | null
}

type FilterType = "all" | "unread" | "replied" | "starred"
type TabType = "inbox" | "sent"
type DateRangeType = "7" | "14" | "30"
type ViewModeType = "list" | "conversation"

interface MailFolder {
  id: string
  displayName: string
  parentFolderId?: string
  childFolderCount: number
  totalItemCount: number
  unreadItemCount: number
  isSystemFolder?: boolean
}

interface ConversationGroup {
  conversationId: string
  senderEmail: string
  senderName: string
  subject: string
  emails: EmailMessage[]
  latestEmail: EmailMessage
  unreadCount: number
  hasReply: boolean
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

// Utility functions
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = Date.now()
  const diff = now - date.getTime()

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return "Just now"
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function getDateGroup(dateString: string, daysBack: number = 7): string {
  const date = new Date(dateString)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  const twoDaysAgo = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000)
  const threeDaysAgo = new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000)
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
  const twoWeeksAgo = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000)
  const threeWeeksAgo = new Date(today.getTime() - 21 * 24 * 60 * 60 * 1000)

  if (date >= today) return "Today"
  if (date >= yesterday) return "Yesterday"

  if (daysBack <= 7) {
    if (date >= weekAgo) return "This Week"
    return "Earlier"
  }

  // For extended date range (14 or 30 days)
  if (date >= twoDaysAgo) return "2 Days Ago"
  if (date >= threeDaysAgo) return "3 Days Ago"
  if (date >= weekAgo) return "This Week"
  if (date >= twoWeeksAgo) return "Last Week"
  if (date >= threeWeeksAgo) return "2 Weeks Ago"
  return "3+ Weeks Ago"
}

function groupEmailsByDate(emails: EmailMessage[], daysBack: number = 7): Map<string, EmailMessage[]> {
  const groups = new Map<string, EmailMessage[]>()
  const order = daysBack <= 7
    ? ["Today", "Yesterday", "This Week", "Earlier"]
    : ["Today", "Yesterday", "2 Days Ago", "3 Days Ago", "This Week", "Last Week", "2 Weeks Ago", "3+ Weeks Ago"]

  for (const group of order) {
    groups.set(group, [])
  }

  for (const email of emails) {
    const group = getDateGroup(email.receivedDateTime, daysBack)
    const emailGroup = groups.get(group)
    if (emailGroup) {
      emailGroup.push(email)
    } else {
      // Fallback for any missed groups
      const earlierGroup = groups.get(daysBack <= 7 ? "Earlier" : "3+ Weeks Ago")
      earlierGroup?.push(email)
    }
  }

  // Remove empty groups
  for (const [key, value] of groups) {
    if (value.length === 0) {
      groups.delete(key)
    }
  }

  return groups
}

// Group emails by conversation/sender for threading view
function groupEmailsByConversation(emails: EmailMessage[]): ConversationGroup[] {
  const conversationMap = new Map<string, ConversationGroup>()

  for (const email of emails) {
    // Use conversationId if available, otherwise group by sender email
    const groupKey = email.conversationId || email.from.email

    if (conversationMap.has(groupKey)) {
      const group = conversationMap.get(groupKey)!
      group.emails.push(email)
      if (new Date(email.receivedDateTime) > new Date(group.latestEmail.receivedDateTime)) {
        group.latestEmail = email
        group.subject = email.subject
      }
      if (!email.isRead) group.unreadCount++
      if (email.reply) group.hasReply = true
    } else {
      conversationMap.set(groupKey, {
        conversationId: email.conversationId || groupKey,
        senderEmail: email.from.email,
        senderName: email.from.name,
        subject: email.subject,
        emails: [email],
        latestEmail: email,
        unreadCount: email.isRead ? 0 : 1,
        hasReply: !!email.reply,
      })
    }
  }

  // Sort by latest email date
  const groups = Array.from(conversationMap.values())
  groups.sort((a, b) =>
    new Date(b.latestEmail.receivedDateTime).getTime() -
    new Date(a.latestEmail.receivedDateTime).getTime()
  )

  return groups
}

function getAttachmentIcon(contentType: string) {
  if (contentType.startsWith("image/")) return Image
  if (contentType.includes("pdf")) return FileText
  return File
}

// Signature management
function getSignature(): string {
  if (typeof window === "undefined") return ""
  return localStorage.getItem("email-signature") || ""
}

function setSignature(signature: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("email-signature", signature)
  }
}

// Rich Text Editor Component
function RichTextEditor({
  value,
  onChange,
  placeholder,
  disabled,
  minHeight = "150px",
}: {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  disabled?: boolean
  minHeight?: string
}) {
  const editorRef = useCallback((node: HTMLDivElement | null) => {
    if (node && !node.innerHTML && value) {
      node.innerHTML = value
    }
  }, [])

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    onChange(e.currentTarget.innerHTML)
  }

  const execCommand = (command: string) => {
    document.execCommand(command, false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey) {
      switch (e.key.toLowerCase()) {
        case "b":
          e.preventDefault()
          execCommand("bold")
          break
        case "i":
          e.preventDefault()
          execCommand("italic")
          break
        case "u":
          e.preventDefault()
          execCommand("underline")
          break
      }
    }
  }

  return (
    <div className="border rounded-md overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b bg-muted/30">
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => execCommand("bold")}
                disabled={disabled}
              >
                <Bold className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Bold (⌘B)</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => execCommand("italic")}
                disabled={disabled}
              >
                <Italic className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Italic (⌘I)</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => execCommand("underline")}
                disabled={disabled}
              >
                <Underline className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Underline (⌘U)</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Editable Area */}
      <div
        ref={editorRef}
        contentEditable={!disabled}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        className="p-3 outline-none prose prose-sm max-w-none dark:prose-invert overflow-auto"
        style={{ minHeight }}
        data-placeholder={placeholder}
        suppressContentEditableWarning
      />

      <style jsx>{`
        div[contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: hsl(var(--muted-foreground));
          pointer-events: none;
        }
      `}</style>
    </div>
  )
}

// Compose Email Modal
function ComposeEmailModal({
  onClose,
  onSent,
  signature,
}: {
  onClose: () => void
  onSent: () => void
  signature: string
}) {
  const [to, setTo] = useState("")
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [recentContacts, setRecentContacts] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  useEffect(() => {
    fetch("/api/support-email/contacts")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setRecentContacts(data.data)
        }
      })
      .catch(console.error)
  }, [])

  const filteredContacts = useMemo(() => {
    if (!to.trim()) return recentContacts.slice(0, 5)
    const query = to.toLowerCase().split(",").pop()?.trim() || ""
    return recentContacts.filter((c) => c.toLowerCase().includes(query)).slice(0, 5)
  }, [to, recentContacts])

  const handleSend = async () => {
    const recipients = to
      .split(",")
      .map((e) => e.trim())
      .filter((e) => e)

    if (recipients.length === 0) return

    setSending(true)
    try {
      const fullBody = signature ? `${body}<br><br><strong>${signature.replace(/\n/g, "<br>")}</strong>` : body
      const res = await fetch("/api/support-email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: recipients, subject, message: fullBody }),
      })
      const data = await res.json()
      if (data.success) {
        setSent(true)
        setTimeout(() => {
          onSent()
          onClose()
        }, 1500)
      }
    } catch (err) {
      console.error("Error sending email:", err)
    } finally {
      setSending(false)
    }
  }

  const selectContact = (contact: string) => {
    const parts = to.split(",").map((e) => e.trim())
    parts.pop()
    parts.push(contact)
    setTo(parts.join(", ") + ", ")
    setShowSuggestions(false)
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Input
          placeholder="To (comma separated)"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        />
        {showSuggestions && filteredContacts.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-40 overflow-auto">
            {filteredContacts.map((contact) => (
              <button
                key={contact}
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onMouseDown={() => selectContact(contact)}
              >
                {contact}
              </button>
            ))}
          </div>
        )}
      </div>
      <Input
        placeholder="Subject"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />
      <RichTextEditor
        value={body}
        onChange={setBody}
        placeholder="Write your message..."
        disabled={sending || sent}
        minHeight="180px"
      />
      {signature && (
        <div className="text-xs text-muted-foreground border-t pt-2">
          <p className="font-medium mb-1">Signature:</p>
          <p className="whitespace-pre-wrap font-bold">{signature}</p>
        </div>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose} disabled={sending}>
          Cancel
        </Button>
        <Button
          onClick={handleSend}
          disabled={sending || sent || !to.trim() || !subject.trim() || !body.replace(/<[^>]*>/g, "").trim()}
        >
          {sent ? (
            <>
              <CheckCircle className="h-4 w-4 mr-1" /> Sent!
            </>
          ) : sending ? (
            <>
              <Loader2 className="h-4 w-4 mr-1 animate-spin" /> Sending...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-1" /> Send
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

// Signature Settings Modal
function SignatureSettingsModal({
  currentSignature,
  onSave,
}: {
  currentSignature: string
  onSave: (signature: string) => void
}) {
  const [signature, setLocalSignature] = useState(currentSignature)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSignature(signature)
    onSave(signature)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        This signature will be automatically added to all outgoing emails.
      </p>
      <Textarea
        placeholder="Enter your email signature..."
        value={signature}
        onChange={(e) => setLocalSignature(e.target.value)}
        className="min-h-[120px]"
      />
      <div className="flex justify-end">
        <Button onClick={handleSave}>
          {saved ? (
            <>
              <CheckCircle className="h-4 w-4 mr-1" /> Saved!
            </>
          ) : (
            "Save Signature"
          )}
        </Button>
      </div>
    </div>
  )
}

// Starred Emails Modal
function StarredEmailsModal({
  emails,
  onSelectEmail,
}: {
  emails: EmailMessage[]
  onSelectEmail: (id: string) => void
}) {
  const starredEmails = emails.filter(
    (e) => e.flag?.flagStatus === "flagged"
  )

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          <span className="hidden sm:inline">Starred</span>
          <Badge variant="secondary" className="text-xs">
            {starredEmails.length}
          </Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            Starred Emails
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-3">
            {starredEmails.length > 0 ? (
              starredEmails.map((email) => (
                <div
                  key={email.id}
                  className="rounded-lg border p-4 space-y-2 cursor-pointer hover:bg-muted/50"
                  onClick={() => onSelectEmail(email.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{email.from.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {email.from.email}
                        </span>
                      </div>
                      <p className="text-sm font-medium">{email.subject}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(email.receivedDateTime)}
                      </p>
                    </div>
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 shrink-0" />
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {email.bodyPreview}
                  </p>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Star className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">
                  No starred emails yet.
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

// Email List Item
function EmailListItem({
  email,
  isSelected,
  isChecked,
  onClick,
  onToggleStar,
  onToggleCheck,
  isSentTab = false,
  showCheckbox = false,
}: {
  email: EmailMessage
  isSelected: boolean
  isChecked?: boolean
  onClick: () => void
  onToggleStar: (e: React.MouseEvent) => void
  onToggleCheck?: (e: React.MouseEvent) => void
  isSentTab?: boolean
  showCheckbox?: boolean
}) {
  const isStarred = email.flag?.flagStatus === "flagged"
  const hasReply = !!email.reply

  return (
    <div
      className={`flex items-start gap-2 p-3 cursor-pointer border-b last:border-b-0 transition-colors ${
        isSelected ? "bg-primary/10" : isChecked ? "bg-blue-500/10" : "hover:bg-muted/50"
      } ${!email.isRead && !isSentTab ? "bg-muted/30" : ""}`}
      onClick={onClick}
    >
      {showCheckbox && (
        <button
          onClick={onToggleCheck}
          className="shrink-0 mt-0.5"
        >
          {isChecked ? (
            <CheckSquare className="h-4 w-4 text-primary" />
          ) : (
            <Square className="h-4 w-4 text-muted-foreground hover:text-primary" />
          )}
        </button>
      )}
      <button
        onClick={onToggleStar}
        className="shrink-0 mt-0.5"
      >
        <Star
          className={`h-4 w-4 transition-colors ${
            isStarred
              ? "fill-yellow-400 text-yellow-400"
              : "text-muted-foreground hover:text-yellow-400"
          }`}
        />
      </button>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-sm truncate ${!email.isRead && !isSentTab ? "font-semibold" : ""}`}>
            {isSentTab ? (
              <span className="flex items-center gap-1">
                <span className="text-muted-foreground text-xs">To:</span>
                {email.from.name}
              </span>
            ) : (
              email.from.name
            )}
          </span>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatRelativeTime(email.receivedDateTime)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <p className={`text-sm truncate flex-1 ${!email.isRead && !isSentTab ? "font-medium" : ""}`}>
            {email.subject}
          </p>
          <div className="flex items-center gap-1 shrink-0">
            {email.hasAttachments && (
              <Paperclip className="h-3 w-3 text-muted-foreground" />
            )}
            {hasReply && !isSentTab && (
              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30 text-[10px] px-1">
                <CheckCircle className="h-2.5 w-2.5" />
              </Badge>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {email.bodyPreview}
        </p>
      </div>
    </div>
  )
}

// Conversation List Item (for threaded view)
function ConversationListItem({
  conversation,
  isSelected,
  isChecked,
  onClick,
  onToggleCheck,
  showCheckbox = false,
}: {
  conversation: ConversationGroup
  isSelected: boolean
  isChecked?: boolean
  onClick: () => void
  onToggleCheck?: (e: React.MouseEvent) => void
  showCheckbox?: boolean
}) {
  return (
    <div
      className={`flex items-start gap-2 p-3 cursor-pointer border-b last:border-b-0 transition-colors ${
        isSelected ? "bg-primary/10" : isChecked ? "bg-blue-500/10" : "hover:bg-muted/50"
      } ${conversation.unreadCount > 0 ? "bg-muted/30" : ""}`}
      onClick={onClick}
    >
      {showCheckbox && (
        <button
          onClick={onToggleCheck}
          className="shrink-0 mt-0.5"
        >
          {isChecked ? (
            <CheckSquare className="h-4 w-4 text-primary" />
          ) : (
            <Square className="h-4 w-4 text-muted-foreground hover:text-primary" />
          )}
        </button>
      )}
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium shrink-0">
        {conversation.senderName.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-sm truncate ${conversation.unreadCount > 0 ? "font-semibold" : ""}`}>
            {conversation.senderName}
          </span>
          <div className="flex items-center gap-1.5">
            {conversation.emails.length > 1 && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                {conversation.emails.length}
              </Badge>
            )}
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {formatRelativeTime(conversation.latestEmail.receivedDateTime)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <p className={`text-sm truncate flex-1 ${conversation.unreadCount > 0 ? "font-medium" : ""}`}>
            {conversation.subject}
          </p>
          <div className="flex items-center gap-1 shrink-0">
            {conversation.latestEmail.hasAttachments && (
              <Paperclip className="h-3 w-3 text-muted-foreground" />
            )}
            {conversation.hasReply && (
              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30 text-[10px] px-1">
                <CheckCircle className="h-2.5 w-2.5" />
              </Badge>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {conversation.latestEmail.bodyPreview}
        </p>
      </div>
    </div>
  )
}

// Email Detail View
function EmailDetailView({
  email,
  onMarkRead,
  onToggleStar,
  onReply,
  onMoveToInbox,
  mutate,
  signature,
  isMobile = false,
  onBack,
  currentFolderId,
}: {
  email: EmailMessage | null
  onMarkRead: (id: string, isRead: boolean) => void
  onToggleStar: (id: string, flagged: boolean) => void
  onReply: () => void
  onMoveToInbox?: (id: string) => Promise<void>
  mutate: () => void
  signature: string
  isMobile?: boolean
  onBack?: () => void
  currentFolderId?: string | null
}) {
  const [body, setBody] = useState<string | null>(null)
  const [attachments, setAttachments] = useState<EmailAttachment[]>([])
  const [replyInfo, setReplyInfo] = useState<ReplyInfo | null>(null)
  const [toRecipients, setToRecipients] = useState<EmailRecipient[]>([])
  const [ccRecipients, setCcRecipients] = useState<EmailRecipient[]>([])
  const [loadingBody, setLoadingBody] = useState(false)
  const [replyMode, setReplyMode] = useState(false)
  const [replyText, setReplyText] = useState("")
  const [forwardMode, setForwardMode] = useState(false)
  const [forwardTo, setForwardTo] = useState("")
  const [forwardText, setForwardText] = useState("")
  const [recentContacts, setRecentContacts] = useState<string[]>([])
  const [showForwardSuggestions, setShowForwardSuggestions] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [showOurReply, setShowOurReply] = useState(false)
  const [downloadingAttachment, setDownloadingAttachment] = useState<string | null>(null)
  const [movingToInbox, setMovingToInbox] = useState(false)

  useEffect(() => {
    if (email) {
      setBody(null)
      setAttachments([])
      setReplyInfo(email.reply || null)
      setToRecipients([])
      setCcRecipients([])
      setLoadingBody(true)
      setReplyMode(false)
      setReplyText("")
      setForwardMode(false)
      setForwardTo("")
      setForwardText("")
      setShowOurReply(false)

      fetch(`/api/support-email/${email.id}`)
        .then((res) => res.json())
        .then((data: EmailDetailResponse) => {
          if (data.success && data.data) {
            setBody(data.data.body || "")
            if (data.data.reply) {
              setReplyInfo(data.data.reply)
            }
            if (data.data.attachments) {
              setAttachments(data.data.attachments)
            }
            if (data.data.toRecipients) {
              setToRecipients(data.data.toRecipients)
            }
            if (data.data.ccRecipients) {
              setCcRecipients(data.data.ccRecipients)
            }
          }
        })
        .catch(console.error)
        .finally(() => setLoadingBody(false))
    }
  }, [email?.id])

  // Fetch recent contacts for forward autocomplete
  useEffect(() => {
    fetch("/api/support-email/contacts")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setRecentContacts(data.data)
        }
      })
      .catch(console.error)
  }, [])

  const filteredForwardContacts = useMemo(() => {
    if (!forwardTo.trim()) return recentContacts.slice(0, 5)
    const query = forwardTo.toLowerCase().split(",").pop()?.trim() || ""
    return recentContacts.filter((c) => c.toLowerCase().includes(query)).slice(0, 5)
  }, [forwardTo, recentContacts])

  const handleSendReply = async () => {
    if (!replyText.replace(/<[^>]*>/g, "").trim() || !email) return

    setSending(true)
    try {
      const fullReply = signature ? `${replyText}<br><br><strong>${signature.replace(/\n/g, "<br>")}</strong>` : replyText
      const res = await fetch(`/api/support-email/${email.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: fullReply }),
      })
      const data = await res.json()
      if (data.success) {
        setSent(true)
        setTimeout(() => {
          setReplyMode(false)
          setReplyText("")
          setSent(false)
          mutate()
        }, 1500)
      }
    } catch (err) {
      console.error("Error sending reply:", err)
    } finally {
      setSending(false)
    }
  }

  const handleSendForward = async () => {
    const recipients = forwardTo
      .split(",")
      .map((e) => e.trim())
      .filter((e) => e)

    if (recipients.length === 0 || !email) return

    setSending(true)
    try {
      const originalMessage = `
        <br><br>---------- Forwarded message ----------<br>
        <strong>From:</strong> ${email.from.name} &lt;${email.from.email}&gt;<br>
        <strong>Date:</strong> ${formatDateTime(email.receivedDateTime)}<br>
        <strong>Subject:</strong> ${email.subject}<br><br>
        ${body || email.bodyPreview}
      `
      const forwardBody = signature
        ? `${forwardText}<br><br><strong>${signature.replace(/\n/g, "<br>")}</strong>${originalMessage}`
        : `${forwardText}${originalMessage}`

      const res = await fetch("/api/support-email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: recipients,
          subject: `Fwd: ${email.subject}`,
          message: forwardBody,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setSent(true)
        setTimeout(() => {
          setForwardMode(false)
          setForwardTo("")
          setForwardText("")
          setSent(false)
          mutate()
        }, 1500)
      }
    } catch (err) {
      console.error("Error forwarding email:", err)
    } finally {
      setSending(false)
    }
  }

  const selectForwardContact = (contact: string) => {
    const parts = forwardTo.split(",").map((e) => e.trim())
    parts.pop()
    parts.push(contact)
    setForwardTo(parts.join(", ") + ", ")
    setShowForwardSuggestions(false)
  }

  const downloadAttachment = async (attachment: EmailAttachment) => {
    if (!email) return
    setDownloadingAttachment(attachment.id)
    try {
      const res = await fetch(
        `/api/support-email/${email.id}/attachments/${attachment.id}`
      )
      if (res.ok) {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = attachment.name
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }
    } catch (err) {
      console.error("Error downloading attachment:", err)
    } finally {
      setDownloadingAttachment(null)
    }
  }

  if (!email) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <Mail className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">Select an email</h3>
        <p className="text-sm text-muted-foreground">
          Choose an email from the list to view its contents
        </p>
      </div>
    )
  }

  const isStarred = email.flag?.flagStatus === "flagged"
  const hasReply = email.reply || replyInfo

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Email Header */}
      <div className="p-4 border-b space-y-3 shrink-0">
        {/* Mobile back button */}
        {isMobile && onBack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="h-8 -ml-2 mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to list
          </Button>
        )}
        <div className="flex items-start justify-between gap-2">
          <h2 className={`font-semibold ${isMobile ? "text-base" : "text-lg"}`}>{email.subject}</h2>
          <div className={`flex items-center shrink-0 ${isMobile ? "gap-0" : "gap-1"}`}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onToggleStar(email.id, !isStarred)}
            >
              <Star
                className={`h-4 w-4 ${
                  isStarred ? "fill-yellow-400 text-yellow-400" : ""
                }`}
              />
            </Button>
            {!isMobile && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onMarkRead(email.id, !email.isRead)}
                className="h-8 text-xs"
              >
                {email.isRead ? (
                  <>
                    <Mail className="h-3 w-3 mr-1" /> Mark unread
                  </>
                ) : (
                  <>
                    <MailOpen className="h-3 w-3 mr-1" /> Mark read
                  </>
                )}
              </Button>
            )}
            <Button
              variant="ghost"
              size={isMobile ? "icon" : "sm"}
              onClick={() => {
                setReplyMode(true)
                setForwardMode(false)
              }}
              className={isMobile ? "h-8 w-8" : "h-8 text-xs"}
            >
              <Reply className={isMobile ? "h-4 w-4" : "h-3 w-3 mr-1"} />
              {!isMobile && " Reply"}
            </Button>
            <Button
              variant="ghost"
              size={isMobile ? "icon" : "sm"}
              onClick={() => {
                setForwardMode(true)
                setReplyMode(false)
              }}
              className={isMobile ? "h-8 w-8" : "h-8 text-xs"}
            >
              <Forward className={isMobile ? "h-4 w-4" : "h-3 w-3 mr-1"} />
              {!isMobile && " Forward"}
            </Button>
            {currentFolderId && onMoveToInbox && (
              <Button
                variant="ghost"
                size={isMobile ? "icon" : "sm"}
                onClick={async () => {
                  if (!email) return
                  setMovingToInbox(true)
                  try {
                    await onMoveToInbox(email.id)
                  } finally {
                    setMovingToInbox(false)
                  }
                }}
                disabled={movingToInbox}
                className={isMobile ? "h-8 w-8" : "h-8 text-xs"}
              >
                {movingToInbox ? (
                  <Loader2 className={isMobile ? "h-4 w-4 animate-spin" : "h-3 w-3 mr-1 animate-spin"} />
                ) : (
                  <Inbox className={isMobile ? "h-4 w-4" : "h-3 w-3 mr-1"} />
                )}
                {!isMobile && (movingToInbox ? " Moving..." : " Move to Inbox")}
              </Button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
              {email.from.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium">{email.from.name}</p>
              <p className="text-xs text-muted-foreground">{email.from.email}</p>
            </div>
          </div>
          <div className="ml-auto text-xs text-muted-foreground">
            {formatDateTime(email.receivedDateTime)}
          </div>
        </div>
        {/* Recipient Info - Show To/CC status */}
        {(toRecipients.length > 0 || ccRecipients.length > 0) && (
          <div className="text-xs space-y-1 pt-1 border-t border-dashed">
            {toRecipients.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground font-medium w-8">To:</span>
                <div className="flex flex-wrap gap-1">
                  {toRecipients.map((r, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className={`text-[10px] ${
                        r.email.toLowerCase().includes("challenge@")
                          ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                          : r.email.toLowerCase().includes("sales@")
                            ? "bg-purple-500/10 text-purple-600 border-purple-500/30"
                            : ""
                      }`}
                    >
                      {r.email || r.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {ccRecipients.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground font-medium w-8">CC:</span>
                <div className="flex flex-wrap gap-1">
                  {ccRecipients.map((r, i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className={`text-[10px] ${
                        r.email.toLowerCase().includes("challenge@")
                          ? "bg-orange-500/10 text-orange-600 border-orange-500/30"
                          : r.email.toLowerCase().includes("sales@")
                            ? "bg-purple-500/10 text-purple-600 border-purple-500/30"
                            : ""
                      }`}
                    >
                      {r.email || r.name}
                      {r.email.toLowerCase().includes("challenge@") && " (You were CC'd)"}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {hasReply && (
          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
            <CheckCircle className="h-3 w-3 mr-1" />
            Replied
          </Badge>
        )}
      </div>

      {/* Email Body */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-4 space-y-4">
          {loadingBody ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {/* Their Message - always shown first */}
              <div>
                {body ? (
                  <div
                    className="prose prose-sm max-w-none dark:prose-invert break-words overflow-hidden"
                    style={{ wordBreak: "break-word" }}
                    dangerouslySetInnerHTML={{ __html: body }}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">{email.bodyPreview}</p>
                )}
              </div>

              {/* Our Reply Section - shown below if exists */}
              {hasReply && (
                <div className="border-t pt-4 space-y-3">
                  <button
                    onClick={() => setShowOurReply(!showOurReply)}
                    className="flex items-center gap-2 text-sm font-medium text-green-600 hover:text-green-700 w-full"
                  >
                    <MessageSquareReply className="h-4 w-4" />
                    <span>Your Reply</span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-normal ml-2">
                      <Clock className="h-3 w-3" />
                      {formatRelativeTime((replyInfo || email.reply)!.repliedAt)}
                    </div>
                    <Badge variant="outline" className="ml-auto bg-green-500/10 text-green-600 border-green-500/30 text-[10px]">
                      {showOurReply ? "Hide" : "Show"}
                    </Badge>
                  </button>
                  {showOurReply && (
                    <div
                      className="prose prose-sm max-w-none dark:prose-invert text-sm bg-green-500/5 border border-green-500/20 rounded-md p-4"
                      dangerouslySetInnerHTML={{ __html: (replyInfo || email.reply)!.replyBody }}
                    />
                  )}
                </div>
              )}
            </>
          )}

          {/* Attachments */}
          {attachments.length > 0 && (
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Paperclip className="h-4 w-4" />
                Attachments ({attachments.length})
              </h4>
              <div className="grid gap-2">
                {attachments.map((attachment) => {
                  const Icon = getAttachmentIcon(attachment.contentType)
                  return (
                    <div
                      key={attachment.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className="h-5 w-5 text-muted-foreground shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{attachment.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(attachment.size)}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadAttachment(attachment)}
                        disabled={downloadingAttachment === attachment.id}
                      >
                        {downloadingAttachment === attachment.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Reply Form */}
          {replyMode && (
            <div className="border-t pt-4 space-y-3">
              <div className="flex items-center gap-2">
                <Reply className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Reply to {email.from.name}</span>
              </div>
              <RichTextEditor
                value={replyText}
                onChange={setReplyText}
                placeholder="Type your reply..."
                disabled={sending || sent}
                minHeight="100px"
              />
              {signature && (
                <div className="text-xs text-muted-foreground border-l-2 pl-2">
                  <p className="whitespace-pre-wrap font-bold">{signature}</p>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setReplyMode(false)
                    setReplyText("")
                  }}
                  disabled={sending}
                >
                  <X className="h-4 w-4 mr-1" /> Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSendReply}
                  disabled={sending || sent || !replyText.replace(/<[^>]*>/g, "").trim()}
                >
                  {sent ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-1" /> Sent!
                    </>
                  ) : sending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-1" /> Send Reply
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Forward Form */}
          {forwardMode && (
            <div className="border-t pt-4 space-y-3">
              <div className="flex items-center gap-2">
                <Forward className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Forward email</span>
              </div>
              <div className="relative">
                <Input
                  placeholder="To (comma separated)"
                  value={forwardTo}
                  onChange={(e) => setForwardTo(e.target.value)}
                  onFocus={() => setShowForwardSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowForwardSuggestions(false), 200)}
                  disabled={sending || sent}
                />
                {showForwardSuggestions && filteredForwardContacts.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-40 overflow-auto">
                    {filteredForwardContacts.map((contact) => (
                      <button
                        key={contact}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                        onMouseDown={() => selectForwardContact(contact)}
                      >
                        {contact}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <RichTextEditor
                value={forwardText}
                onChange={setForwardText}
                placeholder="Add a message (optional)..."
                disabled={sending || sent}
                minHeight="80px"
              />
              {signature && (
                <div className="text-xs text-muted-foreground border-l-2 pl-2">
                  <p className="whitespace-pre-wrap font-bold">{signature}</p>
                </div>
              )}
              <div className="text-xs text-muted-foreground bg-muted/50 rounded p-2">
                <p className="font-medium mb-1">Original message from {email.from.name}:</p>
                <p className="line-clamp-2">{email.bodyPreview}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setForwardMode(false)
                    setForwardTo("")
                    setForwardText("")
                  }}
                  disabled={sending}
                >
                  <X className="h-4 w-4 mr-1" /> Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSendForward}
                  disabled={sending || sent || !forwardTo.trim()}
                >
                  {sent ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-1" /> Sent!
                    </>
                  ) : sending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <Forward className="h-4 w-4 mr-1" /> Forward
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

// Email Skeleton
function EmailSkeleton() {
  return (
    <div className="flex items-start gap-3 p-3 border-b">
      <Skeleton className="h-4 w-4 mt-1" />
      <div className="flex-1 space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  )
}

// Resizable Panel
function ResizablePanel({
  leftPanel,
  rightPanel,
  defaultWidth = 350,
  minWidth = 280,
  maxWidth = 500,
}: {
  leftPanel: React.ReactNode
  rightPanel: React.ReactNode
  defaultWidth?: number
  minWidth?: number
  maxWidth?: number
}) {
  const [width, setWidth] = useState(defaultWidth)
  const [isResizing, setIsResizing] = useState(false)

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return
      const newWidth = Math.max(minWidth, Math.min(maxWidth, e.clientX))
      setWidth(newWidth)
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizing, minWidth, maxWidth])

  return (
    <div className="flex h-full">
      <div style={{ width }} className="shrink-0 border-r">
        {leftPanel}
      </div>
      <div
        className={`w-1 cursor-col-resize hover:bg-primary/20 flex items-center justify-center ${
          isResizing ? "bg-primary/20" : ""
        }`}
        onMouseDown={startResizing}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0 h-full overflow-hidden">{rightPanel}</div>
    </div>
  )
}

// Password protection helper
const EMAIL_AUTH_KEY = "support-email-authenticated"
const CORRECT_PASSWORD = "5million"

function getEmailAuth(): boolean {
  if (typeof window === "undefined") return false
  return sessionStorage.getItem(EMAIL_AUTH_KEY) === "true"
}

function setEmailAuth(value: boolean): void {
  if (typeof window !== "undefined") {
    if (value) {
      sessionStorage.setItem(EMAIL_AUTH_KEY, "true")
    } else {
      sessionStorage.removeItem(EMAIL_AUTH_KEY)
    }
  }
}

// Main Component
export function SupportEmail() {
  // Password protection state
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [passwordError, setPasswordError] = useState(false)

  // Check authentication on mount
  useEffect(() => {
    setIsAuthenticated(getEmailAuth())
  }, [])

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === CORRECT_PASSWORD) {
      setEmailAuth(true)
      setIsAuthenticated(true)
      setPasswordError(false)
    } else {
      setPasswordError(true)
      setPassword("")
    }
  }

  const [activeTab, setActiveTab] = useState<TabType>("inbox")
  const [dateRange] = useState<DateRangeType>("30")
  const [viewMode, setViewMode] = useState<ViewModeType>("list")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [selectMode, setSelectMode] = useState(false)
  const [folders, setFolders] = useState<MailFolder[]>([])
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null)
  const [showFolderPanel, setShowFolderPanel] = useState(false)
  const [createFolderOpen, setCreateFolderOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [movingEmails, setMovingEmails] = useState(false)
  const [bulkActionLoading, setBulkActionLoading] = useState(false)

  // Fetch folders
  useEffect(() => {
    if (isAuthenticated) {
      fetch("/api/support-email/folders")
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data) {
            setFolders(data.data)
          }
        })
        .catch(console.error)
    }
  }, [isAuthenticated])

  const { data, error, isLoading, mutate } = useSWR<ApiResponse>(
    isAuthenticated ? `/api/support-email?days=${dateRange}&limit=100` : null,
    fetcher,
    {
      refreshInterval: 60 * 1000,
      revalidateOnFocus: true,
    }
  )

  const { data: sentData, error: sentError, isLoading: sentLoading, mutate: mutateSent } = useSWR<ApiResponse>(
    isAuthenticated && activeTab === "sent" ? "/api/support-email/sent" : null,
    fetcher,
    {
      refreshInterval: 60 * 1000,
      revalidateOnFocus: true,
    }
  )

  // Fetch folder emails when a folder is selected
  const { data: folderData, error: folderError, isLoading: folderLoading, mutate: mutateFolder } = useSWR<ApiResponse>(
    isAuthenticated && selectedFolderId ? `/api/support-email/folders/${selectedFolderId}?limit=100` : null,
    fetcher,
    {
      refreshInterval: 60 * 1000,
      revalidateOnFocus: true,
    }
  )

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterType>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [composeOpen, setComposeOpen] = useState(false)
  const [signatureOpen, setSignatureOpen] = useState(false)
  const [signature, setSignatureState] = useState("")

  // Load signature on mount
  useEffect(() => {
    setSignatureState(getSignature())
  }, [])

  // Clear selection when switching tabs
  useEffect(() => {
    setSelectedId(null)
    setFilter("all")
    setSearchQuery("")
    setSelectedFolderId(null) // Clear folder selection when switching tabs
    setSelectedIds(new Set())
    setSelectMode(false)
  }, [activeTab])

  const inboxEmails = data?.data?.emails || []
  const sentEmails = sentData?.data?.emails || []
  const folderEmails = folderData?.data?.emails || []

  // Determine which emails to show based on current view
  const emails = selectedFolderId
    ? folderEmails
    : (activeTab === "inbox" ? inboxEmails : sentEmails)
  const currentLoading = selectedFolderId
    ? folderLoading
    : (activeTab === "inbox" ? isLoading : sentLoading)
  const currentMutate = selectedFolderId
    ? mutateFolder
    : (activeTab === "inbox" ? mutate : mutateSent)

  // Get current folder name for display
  const currentFolderName = selectedFolderId
    ? folders.find(f => f.id === selectedFolderId)?.displayName
    : null

  const unreadCount = inboxEmails.filter((e) => !e.isRead).length
  const repliedCount = inboxEmails.filter((e) => e.reply).length
  const starredCount = inboxEmails.filter((e) => e.flag?.flagStatus === "flagged").length
  const apiError = activeTab === "inbox"
    ? (data?.error || (error ? "Failed to fetch emails" : null))
    : (sentData?.error || (sentError ? "Failed to fetch sent emails" : null))

  // Filter and search emails
  const filteredEmails = useMemo(() => {
    let result = emails

    // Only apply inbox-specific filters when on inbox tab
    if (activeTab === "inbox") {
      if (filter === "unread") {
        result = result.filter((e) => !e.isRead)
      } else if (filter === "replied") {
        result = result.filter((e) => e.reply)
      } else if (filter === "starred") {
        result = result.filter((e) => e.flag?.flagStatus === "flagged")
      }
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (e) =>
          e.subject.toLowerCase().includes(query) ||
          e.from.name.toLowerCase().includes(query) ||
          e.from.email.toLowerCase().includes(query) ||
          e.bodyPreview.toLowerCase().includes(query)
      )
    }

    return result
  }, [emails, filter, searchQuery, activeTab])

  const groupedEmails = useMemo(() => groupEmailsByDate(filteredEmails, parseInt(dateRange)), [filteredEmails, dateRange])
  const conversationGroups = useMemo(() => groupEmailsByConversation(filteredEmails), [filteredEmails])

  const isMobile = useIsMobile()

  const selectedEmail = useMemo(() => {
    // Search in current view emails first
    const found = emails.find((e) => e.id === selectedId)
    if (found) return found
    // Also search in inbox if viewing a folder (for consistency)
    if (selectedFolderId) {
      return inboxEmails.find((e) => e.id === selectedId) || null
    }
    return null
  }, [emails, selectedId, inboxEmails, selectedFolderId])

  // Password protection gate - must be after all hooks
  if (!isAuthenticated) {
    return (
      <div className="relative h-[calc(100vh-120px)] flex items-center justify-center">
        {/* Blurred background */}
        <div className="absolute inset-0 bg-gradient-to-br from-muted/80 to-muted backdrop-blur-xl" />

        {/* Password prompt card */}
        <Card className="relative z-10 w-full max-w-md mx-4 shadow-2xl">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-xl">Protected Area</CardTitle>
            <p className="text-sm text-muted-foreground">
              Enter the password to access Support Email
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="Enter password..."
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setPasswordError(false)
                  }}
                  className={passwordError ? "border-destructive" : ""}
                  autoFocus
                />
                {passwordError && (
                  <div className="flex items-center gap-2 text-destructive text-sm">
                    <ShieldAlert className="h-4 w-4" />
                    <span>Incorrect password. Please try again.</span>
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={!password.trim()}>
                <Lock className="h-4 w-4 mr-2" />
                Unlock
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleSelectEmail = (id: string) => {
    setSelectedId(id)
    // Only auto-mark as read if on inbox tab and NOT in unread filter mode
    if (activeTab === "inbox" && filter !== "unread") {
      const email = emails.find((e) => e.id === id)
      if (email && !email.isRead) {
        handleMarkRead(id, true)
      }
    }
  }

  const handleMarkRead = async (id: string, isRead: boolean) => {
    mutate(
      (current) => {
        if (!current?.data) return current
        return {
          ...current,
          data: {
            ...current.data,
            emails: current.data.emails.map((e) =>
              e.id === id ? { ...e, isRead } : e
            ),
            unreadCount: isRead
              ? current.data.unreadCount - 1
              : current.data.unreadCount + 1,
          },
        }
      },
      false
    )

    try {
      await fetch(`/api/support-email/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead }),
      })
    } catch (err) {
      console.error("Error updating email:", err)
      mutate()
    }
  }

  const handleToggleStar = async (id: string, flagged: boolean) => {
    mutate(
      (current) => {
        if (!current?.data) return current
        return {
          ...current,
          data: {
            ...current.data,
            emails: current.data.emails.map((e) =>
              e.id === id
                ? { ...e, flag: { flagStatus: flagged ? "flagged" : "notFlagged" } }
                : e
            ),
          },
        }
      },
      false
    )

    try {
      await fetch(`/api/support-email/${id}/flag`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flagged }),
      })
    } catch (err) {
      console.error("Error toggling flag:", err)
      mutate()
    }
  }

  const handleMoveToInbox = async (id: string) => {
    try {
      // Get inbox folder ID
      const foldersRes = await fetch("/api/support-email/folders")
      const foldersData = await foldersRes.json()
      if (!foldersData.success) throw new Error("Failed to fetch folders")

      const inboxFolder = foldersData.data.find((f: MailFolder) =>
        f.displayName.toLowerCase() === "inbox"
      )
      if (!inboxFolder) throw new Error("Inbox folder not found")

      // Move email to inbox
      const res = await fetch("/api/support-email/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "move",
          messageIds: [id],
          folderId: inboxFolder.id,
        }),
      })

      const data = await res.json()
      if (data.success) {
        // Clear selection and refresh
        setSelectedId(null)
        setSelectedFolderId(null) // Go back to inbox view
        mutate()
        // Refresh folders
        const foldersRefresh = await fetch("/api/support-email/folders")
        const foldersRefreshData = await foldersRefresh.json()
        if (foldersRefreshData.success && foldersRefreshData.data) {
          setFolders(foldersRefreshData.data)
        }
      }
    } catch (err) {
      console.error("Error moving to inbox:", err)
    }
  }

  const handleFilterClick = (newFilter: FilterType) => {
    setFilter(filter === newFilter ? "all" : newFilter)
  }

  const clearFilters = () => {
    setFilter("all")
    setSearchQuery("")
  }

  const hasActiveFilters = (activeTab === "inbox" && filter !== "all") || searchQuery.trim() !== ""

  // Multi-select handlers
  const toggleSelectMode = () => {
    setSelectMode(!selectMode)
    if (selectMode) {
      setSelectedIds(new Set())
    }
  }

  const toggleEmailSelection = (id: string) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  const selectAllEmails = () => {
    if (selectedIds.size === filteredEmails.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredEmails.map(e => e.id)))
    }
  }

  const clearSelection = () => {
    setSelectedIds(new Set())
    setSelectMode(false)
  }

  // Bulk action handlers
  const handleBulkAction = async (action: string, options?: Record<string, string>) => {
    if (selectedIds.size === 0) return
    setBulkActionLoading(true)

    try {
      const res = await fetch("/api/support-email/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          messageIds: Array.from(selectedIds),
          ...options,
        }),
      })
      const data = await res.json()
      if (data.success) {
        clearSelection()
        mutate()
      }
    } catch (err) {
      console.error("Error performing bulk action:", err)
    } finally {
      setBulkActionLoading(false)
    }
  }

  // Folder management handlers
  const createFolder = async () => {
    if (!newFolderName.trim()) return

    try {
      const res = await fetch("/api/support-email/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: newFolderName.trim() }),
      })
      const data = await res.json()
      if (data.success && data.data) {
        setFolders([...folders, data.data])
        setNewFolderName("")
        setCreateFolderOpen(false)
      }
    } catch (err) {
      console.error("Error creating folder:", err)
    }
  }

  const deleteFolder = async (folderId: string) => {
    try {
      const res = await fetch(`/api/support-email/folders/${folderId}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (data.success) {
        setFolders(folders.filter(f => f.id !== folderId))
        if (selectedFolderId === folderId) {
          setSelectedFolderId(null)
        }
      }
    } catch (err) {
      console.error("Error deleting folder:", err)
    }
  }

  const moveEmailsToFolder = async (folderId: string) => {
    if (selectedIds.size === 0) return
    setMovingEmails(true)
    setBulkActionLoading(true)

    try {
      const res = await fetch("/api/support-email/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "move",
          messageIds: Array.from(selectedIds),
          destinationFolderId: folderId,
        }),
      })
      const data = await res.json()
      if (data.success) {
        // Clear selection and refresh
        setSelectedIds(new Set())
        setSelectMode(false)
        // Refresh both inbox and folders
        mutate()
        refreshFolders()
        if (selectedFolderId) {
          mutateFolder()
        }
      }
    } catch (err) {
      console.error("Error moving emails to folder:", err)
    } finally {
      setMovingEmails(false)
      setBulkActionLoading(false)
    }
  }

  const refreshFolders = async () => {
    try {
      const res = await fetch("/api/support-email/folders")
      const data = await res.json()
      if (data.success && data.data) {
        setFolders(data.data)
      }
    } catch (err) {
      console.error("Error refreshing folders:", err)
    }
  }

  // Get custom folders only (not system folders)
  const customFolders = folders.filter(f => !f.isSystemFolder)

  // Left Panel - Email List
  const leftPanel = (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Inbox / Sent Tabs or Folder View Header */}
      {selectedFolderId && currentFolderName ? (
        <div className="flex items-center gap-2 px-4 py-3 border-b shrink-0 bg-primary/5">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2"
            onClick={() => setSelectedFolderId(null)}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Folder className="h-4 w-4 text-primary" />
            <span className="font-medium text-sm">{currentFolderName}</span>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {folderEmails.length} emails
            </Badge>
          </div>
        </div>
      ) : (
        <div className="flex border-b shrink-0">
          <button
            onClick={() => setActiveTab("inbox")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "inbox"
                ? "border-b-2 border-primary text-primary bg-muted/30"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Inbox className="h-4 w-4" />
            Inbox
            {unreadCount > 0 && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                {unreadCount}
              </Badge>
            )}
          </button>
          <button
            onClick={() => setActiveTab("sent")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "sent"
                ? "border-b-2 border-primary text-primary bg-muted/30"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <SendHorizonal className="h-4 w-4" />
            Sent
          </button>
        </div>
      )}

      {/* Search */}
      <div className="p-3 border-b shrink-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={activeTab === "inbox" ? "Search inbox..." : "Search sent..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </div>

      {/* Toolbar Row - View Mode, Select Mode */}
      <div className="p-2 border-b flex items-center gap-2 shrink-0 flex-wrap">
        {/* View Mode Toggle - Only for Inbox */}
        {activeTab === "inbox" && (
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={viewMode === "conversation" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-7 text-xs px-2"
                  onClick={() => setViewMode(viewMode === "list" ? "conversation" : "list")}
                >
                  <Users className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{viewMode === "list" ? "Group by conversation" : "Show as list"}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        {/* Select Mode Toggle */}
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={selectMode ? "secondary" : "ghost"}
                size="sm"
                className="h-7 text-xs px-2"
                onClick={toggleSelectMode}
              >
                <CheckSquare className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{selectMode ? "Exit select mode" : "Select multiple"}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Folders Toggle */}
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={showFolderPanel ? "secondary" : "ghost"}
                size="sm"
                className="h-7 text-xs px-2"
                onClick={() => setShowFolderPanel(!showFolderPanel)}
              >
                <FolderOpen className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Manage folders</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Bulk Actions Bar - Shows when items are selected */}
      {selectMode && selectedIds.size > 0 && (
        <div className="p-2 border-b bg-blue-500/10 flex items-center gap-2 shrink-0 flex-wrap">
          <span className="text-xs font-medium text-blue-600">
            {selectedIds.size} selected
          </span>
          <div className="flex items-center gap-1 ml-auto">
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2"
                    onClick={() => handleBulkAction("markRead")}
                    disabled={bulkActionLoading}
                  >
                    <MailOpen className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Mark as read</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2"
                    onClick={() => handleBulkAction("markUnread")}
                    disabled={bulkActionLoading}
                  >
                    <Mail className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Mark as unread</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2"
                    onClick={() => handleBulkAction("star")}
                    disabled={bulkActionLoading}
                  >
                    <Star className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Star selected</TooltipContent>
              </Tooltip>

              {/* Move to Folder Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2"
                    disabled={bulkActionLoading || movingEmails}
                  >
                    <Move className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {folders.filter(f => f.displayName.toLowerCase() !== "inbox").map(folder => (
                    <DropdownMenuItem
                      key={folder.id}
                      onClick={() => moveEmailsToFolder(folder.id)}
                    >
                      <Folder className="h-4 w-4 mr-2" />
                      {folder.displayName}
                    </DropdownMenuItem>
                  ))}
                  {customFolders.length === 0 && (
                    <DropdownMenuItem disabled>
                      No folders available
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs px-2 text-destructive hover:text-destructive"
                    onClick={() => handleBulkAction("delete")}
                    disabled={bulkActionLoading}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete selected</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs px-2"
              onClick={clearSelection}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Select All checkbox when in select mode */}
      {selectMode && (
        <div className="px-3 py-2 border-b flex items-center gap-2 bg-muted/30 shrink-0">
          <button onClick={selectAllEmails} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
            {selectedIds.size === filteredEmails.length && filteredEmails.length > 0 ? (
              <CheckSquare className="h-4 w-4 text-primary" />
            ) : (
              <Square className="h-4 w-4" />
            )}
            Select all ({filteredEmails.length})
          </button>
        </div>
      )}

      {/* Folder Panel */}
      {showFolderPanel && (
        <div className="border-b bg-muted/20 shrink-0">
          <div className="p-2 flex items-center justify-between">
            <span className="text-xs font-medium">
              {selectedIds.size > 0 ? `Move ${selectedIds.size} email(s) to:` : "Folders"}
            </span>
            <Dialog open={createFolderOpen} onOpenChange={setCreateFolderOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <FolderPlus className="h-3 w-3" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Create New Folder</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Folder name"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && createFolder()}
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setCreateFolderOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={createFolder} disabled={!newFolderName.trim()}>
                      Create
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <ScrollArea className="max-h-48">
            <div className="px-2 pb-2 space-y-1">
              {/* Back to Inbox option when viewing a folder */}
              {selectedFolderId && (
                <div
                  className="flex items-center gap-2 rounded px-2 py-1.5 text-xs cursor-pointer hover:bg-muted/50 text-primary font-medium"
                  onClick={() => setSelectedFolderId(null)}
                >
                  <ArrowLeft className="h-3 w-3" />
                  Back to Inbox
                </div>
              )}

              {customFolders.map(folder => (
                <div
                  key={folder.id}
                  className={`flex items-center justify-between group rounded px-2 py-1.5 text-xs transition-colors cursor-pointer ${
                    selectedFolderId === folder.id
                      ? "bg-primary/20 text-primary"
                      : selectedIds.size > 0
                        ? "hover:bg-green-500/20"
                        : "hover:bg-muted/50"
                  }`}
                  onClick={() => {
                    if (selectedIds.size > 0) {
                      // Move mode - move selected emails to this folder
                      moveEmailsToFolder(folder.id)
                    } else {
                      // View mode - show folder contents
                      setSelectedFolderId(folder.id)
                      setSelectedId(null)
                    }
                  }}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Folder className={`h-3 w-3 ${selectedFolderId === folder.id ? "text-primary" : selectedIds.size > 0 ? "text-green-600" : "text-muted-foreground"}`} />
                    {folder.displayName}
                    {folder.totalItemCount > 0 && (
                      <Badge variant="secondary" className="text-[10px] px-1 py-0">
                        {folder.totalItemCount}
                      </Badge>
                    )}
                  </span>
                  <div className="flex items-center gap-1">
                    {selectedIds.size > 0 && (
                      <span className="text-[10px] text-green-600 font-medium">+ Add</span>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100"
                        >
                          <MoreHorizontal className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedFolderId(folder.id)
                            setSelectedId(null)
                          }}
                        >
                          <FolderOpen className="h-4 w-4 mr-2" />
                          View folder
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteFolder(folder.id)
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete folder
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
              {customFolders.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-2">
                  No custom folders yet. Create one to organize emails.
                </p>
              )}
            </div>
          </ScrollArea>
          {selectedIds.size > 0 && customFolders.length > 0 && (
            <div className="px-2 pb-2 bg-green-500/10 rounded-b">
              <p className="text-[10px] text-green-700 text-center py-1 font-medium">
                Click a folder to add {selectedIds.size} selected email(s)
              </p>
            </div>
          )}
        </div>
      )}

      {/* Filter Badges - Only show for inbox */}
      {activeTab === "inbox" && (
        <div className="p-2 border-b flex flex-wrap gap-1 shrink-0">
          <Button
            variant={filter === "unread" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => handleFilterClick("unread")}
          >
            <Mail className="h-3 w-3 mr-1" />
            Unread ({unreadCount})
          </Button>
          <Button
            variant={filter === "replied" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => handleFilterClick("replied")}
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            Replied ({repliedCount})
          </Button>
          <Button
            variant={filter === "starred" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => handleFilterClick("starred")}
          >
            <Star className="h-3 w-3 mr-1" />
            Starred ({starredCount})
          </Button>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={clearFilters}
            >
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
          )}
        </div>
      )}

      {/* Email List */}
      <div className="flex-1 overflow-auto">
        {currentLoading ? (
          Array.from({ length: 5 }).map((_, i) => <EmailSkeleton key={i} />)
        ) : viewMode === "conversation" && activeTab === "inbox" ? (
          // Conversation/Thread View
          conversationGroups.length > 0 ? (
            conversationGroups.map((conversation) => (
              <ConversationListItem
                key={conversation.conversationId}
                conversation={conversation}
                isSelected={selectedId === conversation.latestEmail.id}
                isChecked={conversation.emails.some(e => selectedIds.has(e.id))}
                onClick={() => handleSelectEmail(conversation.latestEmail.id)}
                onToggleCheck={(e) => {
                  e.stopPropagation()
                  // Toggle all emails in conversation
                  const allInConversation = conversation.emails.map(e => e.id)
                  const anySelected = allInConversation.some(id => selectedIds.has(id))
                  const newSelected = new Set(selectedIds)
                  if (anySelected) {
                    allInConversation.forEach(id => newSelected.delete(id))
                  } else {
                    allInConversation.forEach(id => newSelected.add(id))
                  }
                  setSelectedIds(newSelected)
                }}
                showCheckbox={selectMode}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <Users className="h-10 w-10 text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground">
                No conversations found
              </p>
            </div>
          )
        ) : filteredEmails.length > 0 ? (
          // Regular List View with Date Groups
          Array.from(groupedEmails.entries()).map(([group, groupEmails]) => (
            <div key={group}>
              <div className="px-3 py-2 text-xs font-medium text-muted-foreground bg-muted/50 sticky top-0">
                {group}
              </div>
              {groupEmails.map((email) => (
                <EmailListItem
                  key={email.id}
                  email={email}
                  isSelected={selectedId === email.id}
                  isChecked={selectedIds.has(email.id)}
                  onClick={() => handleSelectEmail(email.id)}
                  onToggleStar={(e) => {
                    e.stopPropagation()
                    handleToggleStar(
                      email.id,
                      email.flag?.flagStatus !== "flagged"
                    )
                  }}
                  onToggleCheck={(e) => {
                    e.stopPropagation()
                    toggleEmailSelection(email.id)
                  }}
                  isSentTab={activeTab === "sent"}
                  showCheckbox={selectMode}
                />
              ))}
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center px-4">
            {hasActiveFilters ? (
              <>
                <Search className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground mb-2">
                  No emails match your search
                </p>
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear search
                </Button>
              </>
            ) : activeTab === "sent" ? (
              <>
                <SendHorizonal className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">
                  No sent emails yet
                </p>
              </>
            ) : (
              <>
                <Inbox className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">
                  Your inbox is empty
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )

  // Right Panel - Email Detail
  const rightPanel = (
    <EmailDetailView
      email={selectedEmail}
      onMarkRead={handleMarkRead}
      onToggleStar={handleToggleStar}
      onReply={() => {}}
      onMoveToInbox={handleMoveToInbox}
      mutate={mutate}
      signature={signature}
      isMobile={isMobile}
      onBack={() => setSelectedId(null)}
      currentFolderId={selectedFolderId}
    />
  )

  return (
    <div className="space-y-4 h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
        <div>
          <h2 className={`font-bold tracking-tight ${isMobile ? "text-xl" : "text-2xl"}`}>Support Email</h2>
          {!isMobile && (
            <p className="text-sm text-muted-foreground">
              challenge@thesalonsuitemodel.com
            </p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Compose Button */}
          <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                {!isMobile && "Compose"}
              </Button>
            </DialogTrigger>
            <DialogContent className={isMobile ? "max-w-[95vw] max-h-[90vh] overflow-y-auto" : "max-w-2xl"}>
              <DialogHeader>
                <DialogTitle>Compose Email</DialogTitle>
              </DialogHeader>
              <ComposeEmailModal
                onClose={() => setComposeOpen(false)}
                onSent={() => {
                  mutate()
                  mutateSent()
                }}
                signature={signature}
              />
            </DialogContent>
          </Dialog>

          {/* Starred Emails Modal - Hidden on mobile */}
          {!isMobile && (
            <StarredEmailsModal
              emails={inboxEmails}
              onSelectEmail={(id) => {
                setActiveTab("inbox")
                setSelectedId(id)
              }}
            />
          )}

          {/* Signature Settings */}
          <Dialog open={signatureOpen} onOpenChange={setSignatureOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Email Signature</DialogTitle>
              </DialogHeader>
              <SignatureSettingsModal
                currentSignature={signature}
                onSave={(sig) => {
                  setSignatureState(sig)
                  setSignatureOpen(false)
                }}
              />
            </DialogContent>
          </Dialog>

          {/* Refresh Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => currentMutate()}
            disabled={currentLoading}
          >
            <RefreshCw className={`h-4 w-4 ${currentLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {apiError && !currentLoading && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-4 py-4">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div className="flex-1">
              <p className="text-sm font-medium">Error loading emails</p>
              <p className="text-sm text-muted-foreground">{apiError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => currentMutate()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Main Content - Split Panel (Desktop) or Single Panel (Mobile) */}
      <Card className="flex-1 overflow-hidden">
        <div className={isMobile ? "h-[calc(100vh-200px)]" : "h-[calc(100vh-220px)]"}>
          {isMobile ? (
            // Mobile: Show list OR detail
            selectedId ? (
              <div className="h-full">{rightPanel}</div>
            ) : (
              <div className="h-full">{leftPanel}</div>
            )
          ) : (
            // Desktop: Show resizable split panel
            <ResizablePanel
              leftPanel={leftPanel}
              rightPanel={rightPanel}
              defaultWidth={380}
              minWidth={300}
              maxWidth={500}
            />
          )}
        </div>
      </Card>
    </div>
  )
}
