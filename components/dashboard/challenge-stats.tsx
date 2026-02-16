"use client"

import { useEffect, useRef, useState } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import {
  DollarSign,
  Users,
  Ticket,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertCircle,
} from "lucide-react"
import { LiveFeedWidget } from "@/components/dashboard/live-feed-widget"
import { CLIENT_CONFIG } from "@/lib/client-config"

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

const fetcher = (url: string) => fetch(url).then((res) => res.json())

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
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value))
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(value))
}

interface AnimatedStatCardProps {
  title: string
  value: number
  formatter: (value: number) => string
  icon: React.ReactNode
  variant?: "default" | "positive" | "negative"
  isChanged?: boolean
}

function AnimatedStatCard({
  title,
  value,
  formatter,
  icon,
  variant = "default",
  isChanged = false,
}: AnimatedStatCardProps) {
  const animatedValue = useAnimatedNumber(value)
  const valueColor =
    variant === "positive"
      ? "text-green-500"
      : variant === "negative"
        ? "text-red-500"
        : "text-foreground"

  return (
    <Card className={`transition-all duration-300 ${isChanged ? "ring-2 ring-primary/50" : ""}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold tabular-nums transition-colors duration-300 ${valueColor}`}>
          {formatter(animatedValue)}
        </div>
      </CardContent>
    </Card>
  )
}

function StatCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-4" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-28" />
      </CardContent>
    </Card>
  )
}

export function ChallengeStats() {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse>(
    "/api/challenge-stats",
    fetcher,
    {
      refreshInterval: 30 * 1000, // Refresh every 30 seconds for live updates
      revalidateOnFocus: true,
    }
  )

  const stats = data?.data
  const apiError = data?.error || (error ? "Failed to fetch data" : null)

  // Track which values changed
  const previousStats = useRef<ChallengeStats | null>(null)
  const [changedFields, setChangedFields] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (stats && previousStats.current) {
      const changed = new Set<string>()
      const fields = Object.keys(stats) as (keyof ChallengeStats)[]

      fields.forEach((field) => {
        if (stats[field] !== previousStats.current?.[field]) {
          changed.add(field)
        }
      })

      if (changed.size > 0) {
        setChangedFields(changed)
        // Clear highlight after animation
        setTimeout(() => setChangedFields(new Set()), 1000)
      }
    }
    previousStats.current = stats ?? null
  }, [stats])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Challenge Stats</h2>
          <p className="text-sm text-muted-foreground">
            Campaign performance metrics for the {CLIENT_CONFIG.challengeName} Challenge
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
              <p className="text-sm font-medium">Error loading stats</p>
              <p className="text-sm text-muted-foreground">{apiError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => mutate()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : stats ? (
          <>
            <AnimatedStatCard
              title="Total Ad Spend"
              value={stats.totalAdSpend}
              formatter={formatCurrency}
              icon={<DollarSign className="h-4 w-4" />}
              isChanged={changedFields.has("totalAdSpend")}
            />
            <AnimatedStatCard
              title="Total Registrants"
              value={stats.totalRegistrants}
              formatter={formatNumber}
              icon={<Users className="h-4 w-4" />}
              isChanged={changedFields.has("totalRegistrants")}
            />
            <AnimatedStatCard
              title="Cost per Registrant"
              value={stats.costPerRegistrant}
              formatter={formatCurrency}
              icon={<DollarSign className="h-4 w-4" />}
              isChanged={changedFields.has("costPerRegistrant")}
            />
            <AnimatedStatCard
              title="Total Tickets Sold"
              value={stats.totalTicketsSold}
              formatter={formatNumber}
              icon={<Ticket className="h-4 w-4" />}
              isChanged={changedFields.has("totalTicketsSold")}
            />
            <AnimatedStatCard
              title="Ticket Sales Revenue"
              value={stats.ticketSalesRevenue}
              formatter={formatCurrency}
              icon={<DollarSign className="h-4 w-4" />}
              isChanged={changedFields.has("ticketSalesRevenue")}
            />
            <AnimatedStatCard
              title="Cost Per Ticket"
              value={stats.costPerTicket}
              formatter={formatCurrency}
              icon={<DollarSign className="h-4 w-4" />}
              isChanged={changedFields.has("costPerTicket")}
            />
            <AnimatedStatCard
              title="Bridge Sales"
              value={stats.bridgeSales}
              formatter={formatCurrency}
              icon={<DollarSign className="h-4 w-4" />}
              isChanged={changedFields.has("bridgeSales")}
            />
            <AnimatedStatCard
              title="Net Profit"
              value={stats.netProfit}
              formatter={formatCurrency}
              icon={
                stats.netProfit >= 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )
              }
              variant={stats.netProfit >= 0 ? "positive" : "negative"}
              isChanged={changedFields.has("netProfit")}
            />
          </>
        ) : (
          Array.from({ length: 8 }).map((_, i) => <StatCardSkeleton key={i} />)
        )}
      </div>

      <LiveFeedWidget />
    </div>
  )
}
