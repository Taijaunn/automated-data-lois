"use client"

import { useEffect, useRef, useState } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  UserPlus,
  Ticket,
  ShoppingCart,
  DollarSign,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  Bell,
} from "lucide-react"

interface SlackMessage {
  id: string
  text: string
  timestamp: string
  username: string
  userImage?: string
  eventType: "registration" | "ticket" | "purchase" | "sale" | "other"
}

interface ApiResponse {
  success: boolean
  data: { messages: SlackMessage[] } | null
  error: string | null
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

const eventTypeConfig = {
  registration: {
    icon: UserPlus,
    color: "bg-blue-500/10 text-blue-500",
    label: "Registration",
  },
  ticket: {
    icon: Ticket,
    color: "bg-purple-500/10 text-purple-500",
    label: "Ticket",
  },
  purchase: {
    icon: ShoppingCart,
    color: "bg-green-500/10 text-green-500",
    label: "Purchase",
  },
  sale: {
    icon: DollarSign,
    color: "bg-emerald-500/10 text-emerald-500",
    label: "Sale",
  },
  other: {
    icon: MessageSquare,
    color: "bg-zinc-500/10 text-zinc-500",
    label: "Update",
  },
}

function MessageCard({ message, isNew }: { message: SlackMessage; isNew: boolean }) {
  const config = eventTypeConfig[message.eventType]
  const Icon = config.icon

  return (
    <div
      className={`flex items-start gap-4 rounded-lg border p-4 transition-all duration-500 hover:bg-muted/50 ${
        isNew ? "animate-fade-in-slide ring-2 ring-primary/30" : ""
      }`}
    >
      {message.userImage ? (
        <img
          src={message.userImage}
          alt={message.username}
          className="h-10 w-10 shrink-0 rounded-full"
        />
      ) : (
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500/10`}
        >
          <Bell className="h-5 w-5 text-amber-500" />
        </div>
      )}
      <div className="flex-1 space-y-1 overflow-hidden">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">{message.username}</span>
          <Badge variant="outline" className={`text-xs ${config.color}`}>
            <Icon className="h-3 w-3 mr-1" />
            {config.label}
          </Badge>
        </div>
        <p className="text-sm text-foreground leading-relaxed break-words">
          {message.text}
        </p>
        <p className="text-xs text-muted-foreground">{message.timestamp}</p>
      </div>
    </div>
  )
}

function MessageSkeleton() {
  return (
    <div className="flex items-start gap-4 rounded-lg border p-4">
      <Skeleton className="h-10 w-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  )
}

export function LiveFeed() {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse>(
    "/api/live-feed",
    fetcher,
    {
      refreshInterval: 10 * 1000, // Refresh every 10 seconds for live updates
      revalidateOnFocus: true,
    }
  )

  const messages = data?.data?.messages || []
  const apiError = data?.error || (error ? "Failed to fetch feed" : null)

  // Track new messages for animation
  const previousIdsRef = useRef<Set<string>>(new Set())
  const isFirstLoad = useRef(true)
  const [newIds, setNewIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (messages.length > 0) {
      const currentIds = new Set(messages.map(m => m.id))

      // Skip animation on first load
      if (isFirstLoad.current) {
        isFirstLoad.current = false
        previousIdsRef.current = currentIds
        return
      }

      const newMessages = new Set<string>()

      currentIds.forEach(id => {
        if (!previousIdsRef.current.has(id)) {
          newMessages.add(id)
        }
      })

      if (newMessages.size > 0) {
        setNewIds(newMessages)
        // Clear the "new" state after animation completes
        setTimeout(() => setNewIds(new Set()), 1000)
      }

      previousIdsRef.current = currentIds
    }
  }, [messages])

  return (
    <div className="space-y-6">
      <style jsx global>{`
        @keyframes fade-in-slide {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-slide {
          animation: fade-in-slide 0.5s ease-out forwards;
        }
      `}</style>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500"></span>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Live Feed</h2>
            <p className="text-sm text-muted-foreground">
              Real-time events happening now
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => mutate()}
          disabled={isLoading}
          className="w-fit"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {apiError && !isLoading && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-4 py-4">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div className="flex-1">
              <p className="text-sm font-medium">Error loading feed</p>
              <p className="text-sm text-muted-foreground">{apiError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => mutate()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            Recent Activity
            {messages.length > 0 && (
              <Badge variant="secondary" className="text-xs transition-all duration-300">
                {messages.length} messages
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-3">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <MessageSkeleton key={i} />
                ))
              ) : messages.length > 0 ? (
                messages.map((message) => (
                  <MessageCard
                    key={message.id}
                    message={message}
                    isNew={newIds.has(message.id)}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground">
                    No messages yet. Events will appear here in real-time.
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
