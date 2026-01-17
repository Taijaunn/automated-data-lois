"use client"

import { useEffect, useRef, useState } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import {
  UserPlus,
  Ticket,
  ShoppingCart,
  DollarSign,
  MessageSquare,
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
  },
  ticket: {
    icon: Ticket,
    color: "bg-purple-500/10 text-purple-500",
  },
  purchase: {
    icon: ShoppingCart,
    color: "bg-green-500/10 text-green-500",
  },
  sale: {
    icon: DollarSign,
    color: "bg-emerald-500/10 text-emerald-500",
  },
  other: {
    icon: MessageSquare,
    color: "bg-zinc-500/10 text-zinc-500",
  },
}

function CompactMessage({ message, isNew }: { message: SlackMessage; isNew: boolean }) {
  const config = eventTypeConfig[message.eventType]
  const Icon = config.icon

  return (
    <div
      className={`flex items-center gap-3 py-2 transition-all duration-500 ${
        isNew ? "animate-fade-in-slide" : ""
      }`}
    >
      {message.userImage ? (
        <img
          src={message.userImage}
          alt={message.username}
          className="h-8 w-8 shrink-0 rounded-full"
        />
      ) : (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/10">
          <Bell className="h-4 w-4 text-amber-500" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm truncate">{message.text}</p>
        <p className="text-xs text-muted-foreground">{message.timestamp}</p>
      </div>
      <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${config.color}`}>
        <Icon className="h-3 w-3" />
      </div>
    </div>
  )
}

function CompactSkeleton() {
  return (
    <div className="flex items-center gap-3 py-2">
      <Skeleton className="h-8 w-8 rounded-full" />
      <div className="flex-1 space-y-1">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="h-6 w-6 rounded-full" />
    </div>
  )
}

export function LiveFeedWidget() {
  const { data, isLoading } = useSWR<ApiResponse>(
    "/api/live-feed",
    fetcher,
    {
      refreshInterval: 10 * 1000, // Poll every 10 seconds for live updates
      revalidateOnFocus: true,
    }
  )

  const messages = data?.data?.messages?.slice(0, 5) || []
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
        setTimeout(() => setNewIds(new Set()), 600)
      }

      previousIdsRef.current = currentIds
    }
  }, [messages])

  return (
    <Card>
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
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
          </div>
          Live Feed
          {messages.length > 0 && (
            <Badge variant="secondary" className="text-xs ml-auto transition-all duration-300">
              {messages.length} recent
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="divide-y">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <CompactSkeleton key={i} />)
          ) : messages.length > 0 ? (
            messages.map((message) => (
              <CompactMessage
                key={message.id}
                message={message}
                isNew={newIds.has(message.id)}
              />
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No recent activity
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
