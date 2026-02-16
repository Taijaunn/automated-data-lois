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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DollarSign,
  Home,
  Ticket,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Calendar,
  TrendingUp,
} from "lucide-react"
import { CLIENT_CONFIG } from "@/lib/client-config"

interface SaleRecord {
  prospectName: string
  productType: string
  proofLink: string
  saleDate: string | null
  revenue: number
}

interface ProductStats {
  productType: string
  unitsSold: number
  totalRevenue: number
}

interface DMSetterStats {
  productStats: ProductStats[]
  totalRevenue: number
  totalUnitsSold: number
  sales: SaleRecord[]
}

interface ApiResponse {
  success: boolean
  data: DMSetterStats | null
  error: string | null
}

interface MonthOption {
  value: string
  label: string
  startDate: Date
  endDate: Date
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

// Generate month options for selector (December 2025 onwards)
function generateMonthOptions(): MonthOption[] {
  const months: MonthOption[] = []
  const now = new Date()

  // Start from December 2025
  const startMonth = new Date(2025, 11, 1) // December 2025

  // Generate months from December 2025 to current month
  const currentDate = new Date(startMonth)
  while (currentDate.getFullYear() < now.getFullYear() || (currentDate.getFullYear() === now.getFullYear() && currentDate.getMonth() <= now.getMonth())) {
    const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
    startDate.setHours(0, 0, 0, 0)

    const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
    endDate.setHours(23, 59, 59, 999)

    const label = currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })

    months.push({
      value: startDate.toISOString(),
      label,
      startDate,
      endDate,
    })

    // Move to next month
    currentDate.setMonth(currentDate.getMonth() + 1)
  }

  // Reverse so current month is first
  return months.reverse()
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "N/A"
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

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

// Get icon for product type
function getProductIcon(productType: string) {
  if (productType.toLowerCase().includes("salon")) {
    return <Home className="h-4 w-4" />
  }
  return <Ticket className="h-4 w-4" />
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
    <Card
      className={`transition-all duration-300 ${isChanged ? "ring-2 ring-primary/50" : ""}`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div
          className={`text-2xl font-bold tabular-nums transition-colors duration-300 ${valueColor}`}
        >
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
        <Skeleton className="h-3 w-16 mt-1" />
      </CardContent>
    </Card>
  )
}

export function DMSetterStats() {
  const monthOptions = generateMonthOptions()
  const [selectedMonth, setSelectedMonth] = useState<string>(monthOptions[0].value)

  // Find the selected month's dates
  const selectedMonthData = monthOptions.find((m) => m.value === selectedMonth)

  // Build API URL with date params
  const apiUrl = selectedMonthData
    ? `/api/sales-stats?startDate=${selectedMonthData.startDate.toISOString()}&endDate=${selectedMonthData.endDate.toISOString()}`
    : null

  const {
    data,
    error,
    isLoading,
    mutate: refreshStats,
  } = useSWR<ApiResponse>(apiUrl, fetcher, {
    refreshInterval: 30 * 1000, // 30-second polling
    revalidateOnFocus: true,
    revalidateOnMount: true, // Always fetch fresh on mount
    dedupingInterval: 0, // Don't deduplicate requests
  })

  const stats = data?.data
  const apiError = data?.error || (error ? "Failed to fetch stats" : null)

  // Track changed fields for highlight animation
  const previousStats = useRef<DMSetterStats | null>(null)
  const [changedFields, setChangedFields] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (stats && previousStats.current) {
      const changed = new Set<string>()

      if (stats.totalRevenue !== previousStats.current.totalRevenue) {
        changed.add("totalRevenue")
      }

      stats.productStats.forEach((ps) => {
        const prev = previousStats.current?.productStats.find(
          (p) => p.productType === ps.productType
        )
        if (
          prev &&
          (ps.unitsSold !== prev.unitsSold ||
            ps.totalRevenue !== prev.totalRevenue)
        ) {
          changed.add(ps.productType)
        }
      })

      if (changed.size > 0) {
        setChangedFields(changed)
        setTimeout(() => setChangedFields(new Set()), 1000)
      }
    }
    previousStats.current = stats ?? null
  }, [stats])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">DM Setter Stats</h2>
          <p className="text-sm text-muted-foreground">
            Sales performance tracking for the {CLIENT_CONFIG.salesSheetTab}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refreshStats()}
          disabled={isLoading}
          className="w-fit"
        >
          <RefreshCw
            className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Error Display */}
      {apiError && !isLoading && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-4 py-4">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div className="flex-1">
              <p className="text-sm font-medium">Error loading stats</p>
              <p className="text-sm text-muted-foreground">{apiError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => refreshStats()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Month Selector */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Select Month
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-full max-w-sm">
              <SelectValue placeholder="Choose a month..." />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map((month) => (
                <SelectItem key={month.value} value={month.value}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Summary Stats Cards */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Sales Summary</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : stats ? (
            <>
              {stats.productStats.map((ps) => (
                <AnimatedStatCard
                  key={ps.productType}
                  title={ps.productType}
                  value={ps.totalRevenue}
                  formatter={formatCurrency}
                  icon={getProductIcon(ps.productType)}
                  subtitle={`${ps.unitsSold} unit${ps.unitsSold !== 1 ? "s" : ""} sold`}
                  isChanged={changedFields.has(ps.productType)}
                  variant="positive"
                />
              ))}
              <AnimatedStatCard
                title="Total Revenue"
                value={stats.totalRevenue}
                formatter={formatCurrency}
                icon={<TrendingUp className="h-4 w-4" />}
                subtitle={`${stats.totalUnitsSold} total sale${stats.totalUnitsSold !== 1 ? "s" : ""}`}
                isChanged={changedFields.has("totalRevenue")}
                variant="positive"
              />
            </>
          ) : null}
        </div>
      </div>

      {/* Sales Table (Drill-down) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            Individual Sales
            {stats?.sales && (
              <Badge variant="secondary" className="text-xs">
                {stats.sales.length} record{stats.sales.length !== 1 ? "s" : ""}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Prospect Name</TableHead>
                  <TableHead>Product Type</TableHead>
                  <TableHead>Sale Date</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead>Link to Conversation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-12" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : stats?.sales && stats.sales.length > 0 ? (
                  stats.sales.map((sale, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">
                        {sale.prospectName}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{sale.productType}</Badge>
                      </TableCell>
                      <TableCell>{formatDate(sale.saleDate)}</TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        {formatCurrency(sale.revenue)}
                      </TableCell>
                      <TableCell>
                        {sale.proofLink ? (
                          sale.proofLink.toLowerCase().includes("tiktok") &&
                          !sale.proofLink.startsWith("http") ? (
                            <span className="text-muted-foreground">TikTok</span>
                          ) : sale.proofLink.startsWith("http") ? (
                            <a
                              href={sale.proofLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline inline-flex items-center gap-1"
                            >
                              View <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-muted-foreground">{sale.proofLink}</span>
                          )
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-10 text-muted-foreground"
                    >
                      No sales found for this month
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
