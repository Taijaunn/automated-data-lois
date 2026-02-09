"use client"

import { useEffect, useRef, useState } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Trophy, RefreshCw, AlertCircle, DollarSign, TrendingUp } from "lucide-react"

interface ChallengeStats {
  totalAdSpend: number
  totalRegistrants: number
  costPerRegistrant: number
  totalTicketsSold: number
  ticketSalesRevenue: number
  costPerTicket: number
  bridgeSales: number
  netProfit: number
}

interface ApiResponse {
  success: boolean
  data: ChallengeStats | null
  error: string | null
}

interface LeaderboardEntry {
  name: string
  revenue: number
  isLive: boolean
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

// Pre-populated historical event data
const HISTORICAL_EVENTS: LeaderboardEntry[] = [
  { name: "6 Figure Salon Suite II", revenue: 2548853.69, isLive: false },
  { name: "Start Your Salon Suite", revenue: 1810424.84, isLive: false },
  { name: "6 Figure Salon Suite", revenue: 1521917.77, isLive: false },
  { name: "Start Your Salon Suite II", revenue: 1279819.15, isLive: false },
]

function useAnimatedNumber(value: number, duration: number = 500): number {
  const [displayValue, setDisplayValue] = useState(value)
  const previousValue = useRef(value)

  useEffect(() => {
    if (previousValue.current === value) return

    const startValue = previousValue.current
    const endValue = value
    const startTime = performance.now()

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      const currentValue = startValue + (endValue - startValue) * easeOutQuart

      setDisplayValue(currentValue)

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        previousValue.current = value
      }
    }

    requestAnimationFrame(animate)
  }, [value, duration])

  return displayValue
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function getTrophyColor(rank: number): string {
  switch (rank) {
    case 1:
      return "text-yellow-500" // Gold
    case 2:
      return "text-gray-400" // Silver
    case 3:
      return "text-amber-600" // Bronze
    default:
      return "text-transparent"
  }
}

function getTrophyBg(rank: number, isLive: boolean): string {
  if (isLive) return "" // Live event has its own styling
  switch (rank) {
    case 1:
      return "bg-yellow-500/10"
    case 2:
      return "bg-gray-400/10"
    case 3:
      return "bg-amber-600/10"
    default:
      return ""
  }
}

interface LeaderboardRowProps {
  entry: LeaderboardEntry
  rank: number
  isChanged?: boolean
  isMovingUp?: boolean
  style?: React.CSSProperties
}

function LeaderboardRow({ entry, rank, isChanged = false, isMovingUp = false, style }: LeaderboardRowProps) {
  const animatedRevenue = useAnimatedNumber(entry.revenue)

  return (
    <div
      style={style}
      className={`flex items-center gap-4 p-4 rounded-lg border transition-all duration-500 ${
        isChanged ? "ring-2 ring-primary/50" : ""
      } ${entry.isLive
        ? "ring-2 ring-green-500 bg-green-500/5 border-green-500/30"
        : getTrophyBg(rank, entry.isLive) || "bg-card"
      } ${isMovingUp ? "animate-pulse scale-[1.02]" : ""}`}
    >
      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted">
        {rank <= 3 ? (
          <Trophy className={`h-6 w-6 ${getTrophyColor(rank)}`} />
        ) : (
          <span className="text-lg font-bold text-muted-foreground">{rank}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold truncate">{entry.name}</h3>
          {entry.isLive && (
            <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-red-500/10 text-red-500">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              LIVE
            </span>
          )}
          {isMovingUp && (
            <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-green-500/10 text-green-500">
              <TrendingUp className="w-3 h-3" />
              MOVING UP
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {rank === 1 ? "1st Place" : rank === 2 ? "2nd Place" : rank === 3 ? "3rd Place" : `${rank}th Place`}
        </p>
      </div>
      <div className="text-right">
        <p className="text-xl font-bold tabular-nums">
          {formatCurrency(animatedRevenue)}
        </p>
        <p className="text-xs text-muted-foreground">Total Revenue</p>
      </div>
    </div>
  )
}

function LeaderboardSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-lg border bg-card">
      <Skeleton className="w-12 h-12 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="text-right space-y-2">
        <Skeleton className="h-6 w-32 ml-auto" />
        <Skeleton className="h-3 w-20 ml-auto" />
      </div>
    </div>
  )
}

export function ChallengeLeaderboard() {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse>(
    "/api/challenge-stats",
    fetcher,
    {
      refreshInterval: 5000, // Refresh every 5 seconds for live updates
      revalidateOnFocus: true,
    }
  )

  const stats = data?.data
  const apiError = data?.error || (error ? "Failed to fetch data" : null)

  // Track changes for animation
  const previousRevenue = useRef<number | null>(null)
  const previousRank = useRef<number | null>(null)
  const [isRevenueChanged, setIsRevenueChanged] = useState(false)
  const [isMovingUp, setIsMovingUp] = useState(false)

  // Calculate "Your First Salon Suite" revenue from live data
  const liveRevenue = stats ? stats.ticketSalesRevenue + stats.bridgeSales : 0

  // Create the live event entry
  const liveEvent: LeaderboardEntry = {
    name: "Your First Salon Suite",
    revenue: liveRevenue,
    isLive: true,
  }

  // Combine all events and sort by revenue (descending)
  const allEvents = [...HISTORICAL_EVENTS, liveEvent].sort(
    (a, b) => b.revenue - a.revenue
  )

  // Find current rank of live event
  const currentRank = allEvents.findIndex(e => e.isLive) + 1

  // Calculate total revenue collected across all events
  const totalRevenueCollected = allEvents.reduce((sum, event) => sum + event.revenue, 0)
  const animatedTotalRevenue = useAnimatedNumber(totalRevenueCollected)

  useEffect(() => {
    if (stats && previousRevenue.current !== null) {
      const currentRevenue = stats.ticketSalesRevenue + stats.bridgeSales
      if (currentRevenue !== previousRevenue.current) {
        setIsRevenueChanged(true)
        setTimeout(() => setIsRevenueChanged(false), 1000)
      }
    }
    if (stats) {
      previousRevenue.current = stats.ticketSalesRevenue + stats.bridgeSales
    }
  }, [stats])

  // Track rank changes for moving up animation
  useEffect(() => {
    if (previousRank.current !== null && currentRank < previousRank.current) {
      // Rank improved (lower number = better rank)
      setIsMovingUp(true)
      setTimeout(() => setIsMovingUp(false), 2000)
    }
    previousRank.current = currentRank
  }, [currentRank])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Challenge Leaderboard</h2>
          <p className="text-sm text-muted-foreground">
            Compare event performance across all Salon Suite challenges
          </p>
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
              <p className="text-sm font-medium">Error loading live data</p>
              <p className="text-sm text-muted-foreground">{apiError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => mutate()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Total Revenue Collected Card */}
      <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20">
        <CardContent className="flex items-center gap-4 py-6">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-green-500/20">
            <DollarSign className="h-7 w-7 text-green-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">Total Revenue Collected</p>
            <p className="text-3xl font-bold tabular-nums text-green-500">
              {isLoading ? (
                <Skeleton className="h-9 w-48" />
              ) : (
                formatCurrency(animatedTotalRevenue)
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Across all 5 Salon Suite challenges</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Event Rankings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => <LeaderboardSkeleton key={i} />)
          ) : (
            allEvents.map((entry, index) => (
              <LeaderboardRow
                key={entry.name}
                entry={entry}
                rank={index + 1}
                isChanged={entry.isLive && isRevenueChanged}
                isMovingUp={entry.isLive && isMovingUp}
              />
            ))
          )}
        </CardContent>
      </Card>

      <div className="text-center text-xs text-muted-foreground">
        Updates every 5 seconds for live event tracking
      </div>
    </div>
  )
}
