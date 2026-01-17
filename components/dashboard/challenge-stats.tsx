"use client"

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

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value)
}

interface StatCardProps {
  title: string
  value: string
  icon: React.ReactNode
  variant?: "default" | "positive" | "negative"
}

function StatCard({ title, value, icon, variant = "default" }: StatCardProps) {
  const valueColor =
    variant === "positive"
      ? "text-green-500"
      : variant === "negative"
        ? "text-red-500"
        : "text-foreground"

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${valueColor}`}>{value}</div>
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
      refreshInterval: 5 * 60 * 1000, // Refresh every 5 minutes
      revalidateOnFocus: false,
    }
  )

  const stats = data?.data
  const apiError = data?.error || (error ? "Failed to fetch data" : null)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Challenge Stats</h2>
          <p className="text-muted-foreground">
            Campaign performance metrics from Google Sheets
          </p>
        </div>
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
            <StatCard
              title="Total Ad Spend"
              value={formatCurrency(stats.totalAdSpend)}
              icon={<DollarSign className="h-4 w-4" />}
            />
            <StatCard
              title="Total Registrants"
              value={formatNumber(stats.totalRegistrants)}
              icon={<Users className="h-4 w-4" />}
            />
            <StatCard
              title="Cost per Registrant"
              value={formatCurrency(stats.costPerRegistrant)}
              icon={<DollarSign className="h-4 w-4" />}
            />
            <StatCard
              title="Total Tickets Sold"
              value={formatNumber(stats.totalTicketsSold)}
              icon={<Ticket className="h-4 w-4" />}
            />
            <StatCard
              title="Ticket Sales Revenue"
              value={formatCurrency(stats.ticketSalesRevenue)}
              icon={<DollarSign className="h-4 w-4" />}
            />
            <StatCard
              title="Cost Per Ticket"
              value={formatCurrency(stats.costPerTicket)}
              icon={<DollarSign className="h-4 w-4" />}
            />
            <StatCard
              title="Bridge Sales"
              value={formatCurrency(stats.bridgeSales)}
              icon={<DollarSign className="h-4 w-4" />}
            />
            <StatCard
              title="Net Profit"
              value={formatCurrency(stats.netProfit)}
              icon={
                stats.netProfit >= 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )
              }
              variant={stats.netProfit >= 0 ? "positive" : "negative"}
            />
          </>
        ) : (
          Array.from({ length: 8 }).map((_, i) => <StatCardSkeleton key={i} />)
        )}
      </div>
    </div>
  )
}
