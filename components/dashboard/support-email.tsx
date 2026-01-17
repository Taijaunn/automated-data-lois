"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import useSWR from "swr"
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
  Send,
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
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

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

interface EmailMessage {
  id: string
  subject: string
  conversationId?: string
  from: {
    name: string
    email: string
  }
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

function getDateGroup(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

  if (date >= today) return "Today"
  if (date >= yesterday) return "Yesterday"
  if (date >= weekAgo) return "This Week"
  return "Earlier"
}

function groupEmailsByDate(emails: EmailMessage[]): Map<string, EmailMessage[]> {
  const groups = new Map<string, EmailMessage[]>()
  const order = ["Today", "Yesterday", "This Week", "Earlier"]

  for (const group of order) {
    groups.set(group, [])
  }

  for (const email of emails) {
    const group = getDateGroup(email.receivedDateTime)
    groups.get(group)?.push(email)
  }

  // Remove empty groups
  for (const [key, value] of groups) {
    if (value.length === 0) {
      groups.delete(key)
    }
  }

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
      const fullBody = signature ? `${body}<br><br>${signature.replace(/\n/g, "<br>")}` : body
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
          <p className="whitespace-pre-wrap">{signature}</p>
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
  onClick,
  onToggleStar,
}: {
  email: EmailMessage
  isSelected: boolean
  onClick: () => void
  onToggleStar: (e: React.MouseEvent) => void
}) {
  const isStarred = email.flag?.flagStatus === "flagged"
  const hasReply = !!email.reply

  return (
    <div
      className={`flex items-start gap-3 p-3 cursor-pointer border-b last:border-b-0 transition-colors ${
        isSelected ? "bg-primary/10" : "hover:bg-muted/50"
      } ${!email.isRead ? "bg-muted/30" : ""}`}
      onClick={onClick}
    >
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
          <span className={`text-sm truncate ${!email.isRead ? "font-semibold" : ""}`}>
            {email.from.name}
          </span>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatRelativeTime(email.receivedDateTime)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <p className={`text-sm truncate flex-1 ${!email.isRead ? "font-medium" : ""}`}>
            {email.subject}
          </p>
          <div className="flex items-center gap-1 shrink-0">
            {email.hasAttachments && (
              <Paperclip className="h-3 w-3 text-muted-foreground" />
            )}
            {hasReply && (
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

// Email Detail View
function EmailDetailView({
  email,
  onMarkRead,
  onToggleStar,
  onReply,
  mutate,
  signature,
}: {
  email: EmailMessage | null
  onMarkRead: (id: string, isRead: boolean) => void
  onToggleStar: (id: string, flagged: boolean) => void
  onReply: () => void
  mutate: () => void
  signature: string
}) {
  const [body, setBody] = useState<string | null>(null)
  const [attachments, setAttachments] = useState<EmailAttachment[]>([])
  const [replyInfo, setReplyInfo] = useState<ReplyInfo | null>(null)
  const [loadingBody, setLoadingBody] = useState(false)
  const [replyMode, setReplyMode] = useState(false)
  const [replyText, setReplyText] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [showOurReply, setShowOurReply] = useState(false)
  const [downloadingAttachment, setDownloadingAttachment] = useState<string | null>(null)

  useEffect(() => {
    if (email) {
      setBody(null)
      setAttachments([])
      setReplyInfo(email.reply || null)
      setLoadingBody(true)
      setReplyMode(false)
      setReplyText("")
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
          }
        })
        .catch(console.error)
        .finally(() => setLoadingBody(false))
    }
  }, [email?.id])

  const handleSendReply = async () => {
    if (!replyText.replace(/<[^>]*>/g, "").trim() || !email) return

    setSending(true)
    try {
      const fullReply = signature ? `${replyText}<br><br>${signature.replace(/\n/g, "<br>")}` : replyText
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
    <div className="flex flex-col h-full">
      {/* Email Header */}
      <div className="p-4 border-b space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold">{email.subject}</h2>
          <div className="flex items-center gap-1 shrink-0">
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReplyMode(true)}
              className="h-8 text-xs"
            >
              <Reply className="h-3 w-3 mr-1" /> Reply
            </Button>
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
        {hasReply && (
          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
            <CheckCircle className="h-3 w-3 mr-1" />
            Replied
          </Badge>
        )}
      </div>

      {/* Email Body */}
      <ScrollArea className="flex-1">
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
                    className="prose prose-sm max-w-none dark:prose-invert"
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
                  <p className="whitespace-pre-wrap">{signature}</p>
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
      <div className="flex-1 min-w-0">{rightPanel}</div>
    </div>
  )
}

// Main Component
export function SupportEmail() {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse>(
    "/api/support-email",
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

  const emails = data?.data?.emails || []
  const unreadCount = emails.filter((e) => !e.isRead).length
  const repliedCount = emails.filter((e) => e.reply).length
  const starredCount = emails.filter((e) => e.flag?.flagStatus === "flagged").length
  const apiError = data?.error || (error ? "Failed to fetch emails" : null)

  // Filter and search emails
  const filteredEmails = useMemo(() => {
    let result = emails

    if (filter === "unread") {
      result = result.filter((e) => !e.isRead)
    } else if (filter === "replied") {
      result = result.filter((e) => e.reply)
    } else if (filter === "starred") {
      result = result.filter((e) => e.flag?.flagStatus === "flagged")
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
  }, [emails, filter, searchQuery])

  const groupedEmails = useMemo(() => groupEmailsByDate(filteredEmails), [filteredEmails])

  const selectedEmail = useMemo(
    () => emails.find((e) => e.id === selectedId) || null,
    [emails, selectedId]
  )

  const handleSelectEmail = (id: string) => {
    setSelectedId(id)
    // Only auto-mark as read if NOT in unread filter mode
    if (filter !== "unread") {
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

  const handleFilterClick = (newFilter: FilterType) => {
    setFilter(filter === newFilter ? "all" : newFilter)
  }

  const clearFilters = () => {
    setFilter("all")
    setSearchQuery("")
  }

  const hasActiveFilters = filter !== "all" || searchQuery.trim() !== ""

  // Left Panel - Email List
  const leftPanel = (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Search */}
      <div className="p-3 border-b shrink-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search emails..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </div>

      {/* Filter Badges */}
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

      {/* Email List */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <EmailSkeleton key={i} />)
        ) : filteredEmails.length > 0 ? (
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
                  onClick={() => handleSelectEmail(email.id)}
                  onToggleStar={(e) => {
                    e.stopPropagation()
                    handleToggleStar(
                      email.id,
                      email.flag?.flagStatus !== "flagged"
                    )
                  }}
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
                  No emails match your filters
                </p>
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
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
      mutate={mutate}
      signature={signature}
    />
  )

  return (
    <div className="space-y-4 h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Support Email</h2>
          <p className="text-sm text-muted-foreground">
            challenge@thesalonsuitemodel.com
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Compose Button */}
          <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Compose
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Compose Email</DialogTitle>
              </DialogHeader>
              <ComposeEmailModal
                onClose={() => setComposeOpen(false)}
                onSent={() => mutate()}
                signature={signature}
              />
            </DialogContent>
          </Dialog>

          {/* Starred Emails Modal */}
          <StarredEmailsModal
            emails={emails}
            onSelectEmail={(id) => {
              setSelectedId(id)
            }}
          />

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
            onClick={() => mutate()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {apiError && !isLoading && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-4 py-4">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div className="flex-1">
              <p className="text-sm font-medium">Error loading emails</p>
              <p className="text-sm text-muted-foreground">{apiError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => mutate()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Main Content - Split Panel */}
      <Card className="flex-1 overflow-hidden">
        <div className="h-[calc(100vh-220px)]">
          <ResizablePanel
            leftPanel={leftPanel}
            rightPanel={rightPanel}
            defaultWidth={380}
            minWidth={300}
            maxWidth={500}
          />
        </div>
      </Card>
    </div>
  )
}
