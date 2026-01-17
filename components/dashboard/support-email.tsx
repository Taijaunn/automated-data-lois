"use client"

import { useState, useMemo } from "react"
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
  ChevronDown,
  ChevronUp,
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
} from "lucide-react"

interface ReplyInfo {
  repliedAt: string
  replyBody: string
  replyPreview: string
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

type FilterType = "all" | "unread" | "replied"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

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

function EmailCard({
  email,
  isExpanded,
  onToggle,
  onMarkRead,
  onReply,
  mutate,
}: {
  email: EmailMessage
  isExpanded: boolean
  onToggle: () => void
  onMarkRead: (id: string, isRead: boolean) => void
  onReply: (id: string) => void
  mutate: () => void
}) {
  const [body, setBody] = useState<string | null>(null)
  const [replyInfo, setReplyInfo] = useState<ReplyInfo | null>(email.reply || null)
  const [loadingBody, setLoadingBody] = useState(false)
  const [replyMode, setReplyMode] = useState(false)
  const [replyText, setReplyText] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [showOurReply, setShowOurReply] = useState(false)

  const handleExpand = async () => {
    onToggle()
    if (!isExpanded && !body) {
      setLoadingBody(true)
      try {
        const res = await fetch(`/api/support-email/${email.id}`)
        const data: EmailDetailResponse = await res.json()
        if (data.success && data.data) {
          setBody(data.data.body || "")
          if (data.data.reply) {
            setReplyInfo(data.data.reply)
          }
          // Mark as read when opened
          if (!email.isRead) {
            onMarkRead(email.id, true)
          }
        }
      } catch (err) {
        console.error("Error fetching email body:", err)
      } finally {
        setLoadingBody(false)
      }
    }
  }

  const handleMarkRead = async (e: React.MouseEvent) => {
    e.stopPropagation()
    onMarkRead(email.id, !email.isRead)
  }

  const handleReply = (e: React.MouseEvent) => {
    e.stopPropagation()
    setReplyMode(true)
  }

  const handleSendReply = async () => {
    if (!replyText.trim()) return

    setSending(true)
    try {
      const res = await fetch(`/api/support-email/${email.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyText }),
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

  const handleCancelReply = (e: React.MouseEvent) => {
    e.stopPropagation()
    setReplyMode(false)
    setReplyText("")
  }

  const hasReply = email.reply || replyInfo

  return (
    <div
      className={`rounded-lg border transition-colors ${
        !email.isRead ? "bg-muted/30 border-primary/20" : ""
      } ${hasReply ? "border-l-4 border-l-green-500" : ""}`}
    >
      <div
        className="flex items-start gap-4 p-4 cursor-pointer hover:bg-muted/50"
        onClick={handleExpand}
      >
        <div className="flex flex-col items-center gap-1 pt-1">
          {!email.isRead ? (
            <Mail className="h-4 w-4 text-primary" />
          ) : (
            <MailOpen className="h-4 w-4 text-muted-foreground" />
          )}
          {email.hasAttachments && (
            <Paperclip className="h-3 w-3 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`text-sm truncate ${!email.isRead ? "font-semibold" : ""}`}>
                {email.from.name}
              </span>
              {hasReply && (
                <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30 text-[10px] px-1.5 shrink-0">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Replied
                </Badge>
              )}
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {formatRelativeTime(email.receivedDateTime)}
            </span>
          </div>
          <p className={`text-sm truncate ${!email.isRead ? "font-medium" : ""}`}>
            {email.subject}
          </p>
          {!isExpanded && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {email.bodyPreview}
            </p>
          )}
        </div>
        <div className="shrink-0">
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-4">
          <div className="border-t pt-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <div className="text-xs text-muted-foreground break-all">
                <span className="font-medium">{email.from.email}</span>
                <span className="mx-2">-</span>
                <span>{formatDateTime(email.receivedDateTime)}</span>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleMarkRead}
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
                  onClick={handleReply}
                  className="h-8 text-xs"
                >
                  <Reply className="h-3 w-3 mr-1" /> Reply
                </Button>
              </div>
            </div>

            {loadingBody ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : body ? (
              <div
                className="prose prose-sm max-w-none dark:prose-invert text-sm overflow-auto max-h-[400px] bg-muted/30 rounded-md p-4"
                dangerouslySetInnerHTML={{ __html: body }}
              />
            ) : (
              <p className="text-sm text-muted-foreground">{email.bodyPreview}</p>
            )}
          </div>

          {/* Show our reply section */}
          {(hasReply) && (
            <div className="border-t pt-4">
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
                {showOurReply ? (
                  <ChevronUp className="h-4 w-4 ml-auto" />
                ) : (
                  <ChevronDown className="h-4 w-4 ml-auto" />
                )}
              </button>

              {showOurReply && (
                <div className="mt-3 space-y-2">
                  <div className="text-xs text-muted-foreground">
                    Sent on {formatDateTime((replyInfo || email.reply)!.repliedAt)}
                  </div>
                  <div
                    className="prose prose-sm max-w-none dark:prose-invert text-sm overflow-auto max-h-[300px] bg-green-500/5 border border-green-500/20 rounded-md p-4"
                    dangerouslySetInnerHTML={{ __html: (replyInfo || email.reply)!.replyBody }}
                  />
                </div>
              )}
            </div>
          )}

          {replyMode && (
            <div className="border-t pt-4 space-y-3">
              <div className="flex items-center gap-2">
                <Reply className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Reply to {email.from.name}</span>
              </div>
              <Textarea
                placeholder="Type your reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="min-h-[100px]"
                disabled={sending || sent}
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelReply}
                  disabled={sending}
                >
                  <X className="h-4 w-4 mr-1" /> Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSendReply}
                  disabled={sending || sent || !replyText.trim()}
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
      )}
    </div>
  )
}

function EmailSkeleton() {
  return (
    <div className="flex items-start gap-4 rounded-lg border p-4">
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

function RepliedEmailsModal({ emails }: { emails: EmailMessage[] }) {
  const repliedEmails = emails.filter(e => e.reply)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <MessageSquareReply className="h-4 w-4" />
          <span className="hidden sm:inline">Replied Emails</span>
          <Badge variant="secondary" className="text-xs">
            {repliedEmails.length}
          </Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquareReply className="h-5 w-5 text-green-600" />
            Replied Emails
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-3">
            {repliedEmails.length > 0 ? (
              repliedEmails.map((email) => (
                <div
                  key={email.id}
                  className="rounded-lg border border-l-4 border-l-green-500 p-4 space-y-3"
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
                        Received: {formatDateTime(email.receivedDateTime)}
                      </p>
                    </div>
                  </div>

                  <div className="bg-muted/30 rounded-md p-3">
                    <p className="text-xs text-muted-foreground mb-1">Original message:</p>
                    <p className="text-sm line-clamp-2">{email.bodyPreview}</p>
                  </div>

                  <div className="bg-green-500/5 border border-green-500/20 rounded-md p-3">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <CheckCircle className="h-3 w-3 text-green-600" />
                      <p className="text-xs text-green-600 font-medium">
                        Replied {formatRelativeTime(email.reply!.repliedAt)}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        ({formatDateTime(email.reply!.repliedAt)})
                      </span>
                    </div>
                    <p className="text-sm line-clamp-3">{email.reply!.replyPreview}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <MessageSquareReply className="h-10 w-10 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">
                  No replied emails yet.
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

interface StatCardProps {
  title: string
  value: number
  icon: React.ReactNode
  isActive?: boolean
  onClick?: () => void
  variant?: "default" | "green"
}

function StatCard({ title, value, icon, isActive, onClick, variant = "default" }: StatCardProps) {
  const valueColor = variant === "green" ? "text-green-600" : ""

  return (
    <Card
      className={`cursor-pointer transition-all hover:bg-muted/50 ${
        isActive ? "ring-2 ring-primary" : ""
      }`}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${valueColor}`}>{value}</div>
        {isActive && (
          <p className="text-xs text-primary mt-1">Currently viewing</p>
        )}
      </CardContent>
    </Card>
  )
}

export function SupportEmail() {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse>(
    "/api/support-email",
    fetcher,
    {
      refreshInterval: 60 * 1000,
      revalidateOnFocus: true,
    }
  )

  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterType>("all")
  const [searchQuery, setSearchQuery] = useState("")

  const emails = data?.data?.emails || []
  const unreadCount = emails.filter(e => !e.isRead).length
  const repliedCount = emails.filter(e => e.reply).length
  const apiError = data?.error || (error ? "Failed to fetch emails" : null)

  // Filter and search emails
  const filteredEmails = useMemo(() => {
    let result = emails

    // Apply filter
    if (filter === "unread") {
      result = result.filter(e => !e.isRead)
    } else if (filter === "replied") {
      result = result.filter(e => e.reply)
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(e =>
        e.subject.toLowerCase().includes(query) ||
        e.from.name.toLowerCase().includes(query) ||
        e.from.email.toLowerCase().includes(query) ||
        e.bodyPreview.toLowerCase().includes(query)
      )
    }

    return result
  }, [emails, filter, searchQuery])

  const handleToggle = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  const handleMarkRead = async (id: string, isRead: boolean) => {
    // Optimistic update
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
      mutate() // Revert on error
    }
  }

  const handleReply = (id: string) => {
    // Reply is handled within EmailCard
  }

  const handleFilterClick = (newFilter: FilterType) => {
    setFilter(filter === newFilter ? "all" : newFilter)
  }

  const clearFilters = () => {
    setFilter("all")
    setSearchQuery("")
  }

  const hasActiveFilters = filter !== "all" || searchQuery.trim() !== ""

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Support Email</h2>
          <p className="text-sm text-muted-foreground">
            challenge@thesalonsuitemodel.com
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <RepliedEmailsModal emails={emails} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => mutate()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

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

      {/* Clickable Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {isLoading ? (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <StatCard
              title="Unread Emails"
              value={unreadCount}
              icon={<Mail className="h-4 w-4 text-muted-foreground" />}
              isActive={filter === "unread"}
              onClick={() => handleFilterClick("unread")}
            />
            <StatCard
              title="Replied Emails"
              value={repliedCount}
              icon={<MessageSquareReply className="h-4 w-4 text-green-600" />}
              isActive={filter === "replied"}
              onClick={() => handleFilterClick("replied")}
              variant="green"
            />
          </>
        )}
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, subject, or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="shrink-0"
          >
            <X className="h-4 w-4 mr-1" />
            Clear filters
          </Button>
        )}
      </div>

      {/* Active Filter Badge */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Showing:</span>
          {filter !== "all" && (
            <Badge variant="secondary" className="gap-1">
              {filter === "unread" ? "Unread" : "Replied"}
              <button
                onClick={() => setFilter("all")}
                className="ml-1 hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {searchQuery.trim() && (
            <Badge variant="secondary" className="gap-1">
              Search: "{searchQuery}"
              <button
                onClick={() => setSearchQuery("")}
                className="ml-1 hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          <span className="text-sm text-muted-foreground">
            ({filteredEmails.length} email{filteredEmails.length !== 1 ? "s" : ""})
          </span>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Inbox className="h-4 w-4" />
            {filter === "all" ? "Inbox" : filter === "unread" ? "Unread Emails" : "Replied Emails"}
            {filteredEmails.length > 0 && (
              <Badge variant="secondary" className="text-xs ml-auto">
                {filteredEmails.length} email{filteredEmails.length !== 1 ? "s" : ""}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-3">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <EmailSkeleton key={i} />
                ))
              ) : filteredEmails.length > 0 ? (
                filteredEmails.map((email) => (
                  <EmailCard
                    key={email.id}
                    email={email}
                    isExpanded={expandedId === email.id}
                    onToggle={() => handleToggle(email.id)}
                    onMarkRead={handleMarkRead}
                    onReply={handleReply}
                    mutate={mutate}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  {hasActiveFilters ? (
                    <>
                      <Search className="h-10 w-10 text-muted-foreground mb-4" />
                      <p className="text-sm text-muted-foreground mb-2">
                        No emails match your search or filter.
                      </p>
                      <Button variant="outline" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    </>
                  ) : (
                    <>
                      <Inbox className="h-10 w-10 text-muted-foreground mb-4" />
                      <p className="text-sm text-muted-foreground">
                        No emails to display. Your inbox is empty.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
