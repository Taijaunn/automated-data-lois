"use client"

import { useEffect, useRef, useState } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Users,
  UserCheck,
  UserX,
  Percent,
  RefreshCw,
  AlertCircle,
  DollarSign,
  Ticket,
  TrendingUp,
  Calendar,
  Loader2,
} from "lucide-react"

interface Webinar {
  webinar_id: string
  name: string
  schedule_date?: string
}

interface SalesMetrics {
  bridgeSalesAmount: number
  bridgeSalesCount: number
  ticketSalesAmount: number
  ticketSalesCount: number
  adSpend: number
  adSpendDays: number
}

interface WebinarStats {
  webinarId: string
  webinarName: string
  scheduleDate: string | null
  totalRegistrants: number
  totalAttendees: number
  noShows: number
  showRate: number
  salesMetrics: SalesMetrics | null
}

interface WebinarListResponse {
  success: boolean
  data: { webinars: Webinar[] } | null
  error: string | null
}

interface WebinarStatsResponse {
  success: boolean
  data: WebinarStats | null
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

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(value))
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value))
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "N/A"
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

interface AnimatedStatCardProps {
  title: string
  value: number
  formatter: (value: number) => string
  icon: React.ReactNode
  subtitle?: string
  isChanged?: boolean
  variant?: "default" | "positive"
}

function AnimatedStatCard({
  title,
  value,
  formatter,
  icon,
  subtitle,
  isChanged = false,
  variant = "default",
}: AnimatedStatCardProps) {
  const animatedValue = useAnimatedNumber(value)
  const valueColor = variant === "positive" ? "text-green-500" : ""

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
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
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
        <Skeleton className="h-8 w-20" />
      </CardContent>
    </Card>
  )
}

export function WebinarStats() {
  const [selectedWebinarId, setSelectedWebinarId] = useState<string>("")

  // Fetch list of webinars
  const {
    data: webinarListData,
    error: webinarListError,
    isLoading: webinarListLoading,
  } = useSWR<WebinarListResponse>("/api/webinar-stats", fetcher, {
    revalidateOnFocus: false,
  })

  // Fetch stats for selected webinar
  const {
    data: statsData,
    error: statsError,
    isLoading: statsLoading,
    mutate: refreshStats,
  } = useSWR<WebinarStatsResponse>(
    selectedWebinarId ? `/api/webinar-stats?webinarId=${selectedWebinarId}` : null,
    fetcher,
    {
      refreshInterval: 30 * 1000, // Refresh every 30 seconds for live updates
      revalidateOnFocus: true,
    }
  )

  const webinars = webinarListData?.data?.webinars || []
  const stats = statsData?.data
  const listError = webinarListData?.error || (webinarListError ? "Failed to fetch webinars" : null)
  const statsApiError = statsData?.error || (statsError ? "Failed to fetch stats" : null)

  // Track changed fields for highlight animation
  const previousStats = useRef<WebinarStats | null>(null)
  const [changedFields, setChangedFields] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (stats && previousStats.current && stats.webinarId === previousStats.current.webinarId) {
      const changed = new Set<string>()

      // Check main stats
      const mainFields: (keyof WebinarStats)[] = ["totalRegistrants", "totalAttendees", "noShows", "showRate"]
      mainFields.forEach((field) => {
        if (stats[field] !== previousStats.current?.[field]) {
          changed.add(field)
        }
      })

      // Check sales metrics
      if (stats.salesMetrics && previousStats.current.salesMetrics) {
        const salesFields: (keyof SalesMetrics)[] = [
          "bridgeSalesAmount",
          "bridgeSalesCount",
          "ticketSalesAmount",
          "ticketSalesCount",
          "adSpend",
          "adSpendDays",
        ]
        salesFields.forEach((field) => {
          if (stats.salesMetrics![field] !== previousStats.current?.salesMetrics?.[field]) {
            changed.add(field)
          }
        })
      }

      if (changed.size > 0) {
        setChangedFields(changed)
        setTimeout(() => setChangedFields(new Set()), 1000)
      }
    }
    previousStats.current = stats ?? null
  }, [stats])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Webinar Stats</h2>
          <p className="text-sm text-muted-foreground">
            Attendance metrics from WebinarJam
          </p>
        </div>
        {selectedWebinarId && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => refreshStats()}
            disabled={statsLoading}
            className="w-fit"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${statsLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        )}
      </div>

      {/* Error for webinar list */}
      {listError && !webinarListLoading && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-4 py-4">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div className="flex-1">
              <p className="text-sm font-medium">Error loading webinars</p>
              <p className="text-sm text-muted-foreground">{listError}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Webinar Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Select Webinar</CardTitle>
        </CardHeader>
        <CardContent>
          {webinarListLoading ? (
            <Skeleton className="h-10 w-full max-w-sm" />
          ) : (
            <Select
              value={selectedWebinarId}
              onValueChange={setSelectedWebinarId}
            >
              <SelectTrigger className="w-full max-w-sm">
                <SelectValue placeholder="Choose a webinar..." />
              </SelectTrigger>
              <SelectContent>
                {webinars.map((webinar) => (
                  <SelectItem key={webinar.webinar_id} value={webinar.webinar_id}>
                    {webinar.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {statsLoading && selectedWebinarId && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
            <p className="text-sm font-medium">Loading webinar stats...</p>
            <p className="text-xs text-muted-foreground mt-1">
              This may take a moment for webinars with many registrants
            </p>
          </CardContent>
        </Card>
      )}

      {/* Stats Error */}
      {statsApiError && !statsLoading && selectedWebinarId && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-4 py-4">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div className="flex-1">
              <p className="text-sm font-medium">Error loading stats</p>
              <p className="text-sm text-muted-foreground">{statsApiError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => refreshStats()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Webinar Date Badge */}
      {stats?.scheduleDate && (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <Badge variant="outline" className="text-sm">
            {formatDate(stats.scheduleDate)}
          </Badge>
        </div>
      )}

      {/* Attendance Stats Cards */}
      {selectedWebinarId && (
        <>
          <div>
            <h3 className="text-lg font-semibold mb-3">Attendance</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {statsLoading ? (
                Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
              ) : stats ? (
                <>
                  <AnimatedStatCard
                    title="Total Registrants"
                    value={stats.totalRegistrants}
                    formatter={formatNumber}
                    icon={<Users className="h-4 w-4" />}
                    isChanged={changedFields.has("totalRegistrants")}
                  />
                  <AnimatedStatCard
                    title="Total Attendees"
                    value={stats.totalAttendees}
                    formatter={formatNumber}
                    icon={<UserCheck className="h-4 w-4" />}
                    isChanged={changedFields.has("totalAttendees")}
                  />
                  <AnimatedStatCard
                    title="No-Shows"
                    value={stats.noShows}
                    formatter={formatNumber}
                    icon={<UserX className="h-4 w-4" />}
                    isChanged={changedFields.has("noShows")}
                  />
                  <AnimatedStatCard
                    title="Show Rate"
                    value={stats.showRate}
                    formatter={(v) => `${v.toFixed(2)}%`}
                    icon={<Percent className="h-4 w-4" />}
                    subtitle={`${stats.totalAttendees} of ${stats.totalRegistrants} attended`}
                    isChanged={changedFields.has("showRate")}
                  />
                </>
              ) : null}
            </div>
          </div>

          {/* Sales Stats Cards */}
          {stats?.salesMetrics && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Sales Performance</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <AnimatedStatCard
                  title="Bridge Sales"
                  value={stats.salesMetrics.bridgeSalesAmount}
                  formatter={formatCurrency}
                  icon={<TrendingUp className="h-4 w-4" />}
                  subtitle={`${stats.salesMetrics.bridgeSalesCount} sales`}
                  isChanged={changedFields.has("bridgeSalesAmount")}
                  variant="positive"
                />
                <AnimatedStatCard
                  title="Ticket Sales"
                  value={stats.salesMetrics.ticketSalesAmount}
                  formatter={formatCurrency}
                  icon={<Ticket className="h-4 w-4" />}
                  subtitle={`${stats.salesMetrics.ticketSalesCount} tickets sold`}
                  isChanged={changedFields.has("ticketSalesAmount")}
                  variant="positive"
                />
                <AnimatedStatCard
                  title="Ad Spend"
                  value={stats.salesMetrics.adSpend ?? 0}
                  formatter={formatCurrency}
                  icon={<DollarSign className="h-4 w-4" />}
                  subtitle={`${stats.salesMetrics.adSpendDays ?? 0} day${(stats.salesMetrics.adSpendDays ?? 0) !== 1 ? "s" : ""}`}
                  isChanged={changedFields.has("adSpend")}
                />
                <AnimatedStatCard
                  title="Total Revenue"
                  value={stats.salesMetrics.bridgeSalesAmount + stats.salesMetrics.ticketSalesAmount}
                  formatter={formatCurrency}
                  icon={<DollarSign className="h-4 w-4" />}
                  subtitle="Bridge + Ticket sales"
                  isChanged={
                    changedFields.has("bridgeSalesAmount") || changedFields.has("ticketSalesAmount")
                  }
                  variant="positive"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mt-4">
                <AnimatedStatCard
                  title="Net Profit"
                  value={
                    stats.salesMetrics.bridgeSalesAmount +
                    stats.salesMetrics.ticketSalesAmount -
                    stats.salesMetrics.adSpend
                  }
                  formatter={formatCurrency}
                  icon={<TrendingUp className="h-4 w-4" />}
                  subtitle="Revenue - Ad Spend"
                  isChanged={
                    changedFields.has("bridgeSalesAmount") ||
                    changedFields.has("ticketSalesAmount") ||
                    changedFields.has("adSpend")
                  }
                  variant="positive"
                />
                <AnimatedStatCard
                  title="ROAS"
                  value={
                    stats.salesMetrics.adSpend > 0
                      ? (stats.salesMetrics.bridgeSalesAmount + stats.salesMetrics.ticketSalesAmount) /
                        stats.salesMetrics.adSpend
                      : 0
                  }
                  formatter={(v) => `${v.toFixed(2)}x`}
                  icon={<Percent className="h-4 w-4" />}
                  subtitle="Return on Ad Spend"
                  isChanged={changedFields.has("adSpend")}
                  variant="positive"
                />
                <AnimatedStatCard
                  title="Cost Per Attendee"
                  value={
                    stats.totalAttendees > 0
                      ? stats.salesMetrics.adSpend / stats.totalAttendees
                      : 0
                  }
                  formatter={formatCurrency}
                  icon={<Users className="h-4 w-4" />}
                  subtitle="Ad spend / attendees"
                  isChanged={changedFields.has("totalAttendees")}
                />
                <AnimatedStatCard
                  title="Revenue Per Attendee"
                  value={
                    stats.totalAttendees > 0
                      ? (stats.salesMetrics.bridgeSalesAmount + stats.salesMetrics.ticketSalesAmount) /
                        stats.totalAttendees
                      : 0
                  }
                  formatter={formatCurrency}
                  icon={<DollarSign className="h-4 w-4" />}
                  subtitle="Avg value per attendee"
                  isChanged={changedFields.has("totalAttendees")}
                />
              </div>
            </div>
          )}

          {/* No sales data message */}
          {stats && !stats.salesMetrics && !statsLoading && (
            <Card>
              <CardContent className="flex items-center gap-4 py-4">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Sales metrics will appear once the webinar has a scheduled date.
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Empty State */}
      {!selectedWebinarId && !webinarListLoading && webinars.length > 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <Users className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              Select a webinar above to view attendance stats
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
