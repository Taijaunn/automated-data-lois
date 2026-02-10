"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import {
  Trophy,
  Target,
  Phone,
  PhoneIncoming,
  CreditCard,
  Calendar,
  DollarSign,
  Banknote,
  RefreshCw,
  Crown,
  Medal,
  Award,
  PhoneForwarded,
  BookOpen,
} from "lucide-react"

interface CloserStats {
  name: string
  bookedCalls: number
  liveCalls: number
  followUps: number
  paidInFulls: number
  paymentPlans: number
  courseDownsells: number
  totalContractedRevenue: number
  totalCashCollected: number
}

// Placeholder data - will be replaced with actual data source later
const PLACEHOLDER_CLOSERS: CloserStats[] = [
  {
    name: "Malachi",
    bookedCalls: 0,
    liveCalls: 0,
    followUps: 0,
    paidInFulls: 0,
    paymentPlans: 0,
    courseDownsells: 0,
    totalContractedRevenue: 0,
    totalCashCollected: 0,
  },
  {
    name: "Fairoza",
    bookedCalls: 0,
    liveCalls: 0,
    followUps: 0,
    paidInFulls: 0,
    paymentPlans: 0,
    courseDownsells: 0,
    totalContractedRevenue: 0,
    totalCashCollected: 0,
  },
  {
    name: "To Be Determined",
    bookedCalls: 0,
    liveCalls: 0,
    followUps: 0,
    paidInFulls: 0,
    paymentPlans: 0,
    courseDownsells: 0,
    totalContractedRevenue: 0,
    totalCashCollected: 0,
  },
]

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

function getRankIcon(rank: number) {
  switch (rank) {
    case 1:
      return <Crown className="h-5 w-5 text-yellow-500" />
    case 2:
      return <Medal className="h-5 w-5 text-gray-400" />
    case 3:
      return <Award className="h-5 w-5 text-amber-600" />
    default:
      return <span className="text-sm font-bold text-muted-foreground">{rank}</span>
  }
}

function getRankBg(rank: number): string {
  switch (rank) {
    case 1:
      return "bg-yellow-500/10 border-yellow-500/30"
    case 2:
      return "bg-gray-400/10 border-gray-500/30"
    case 3:
      return "bg-amber-600/10 border-amber-600/30"
    default:
      return ""
  }
}

interface StatCardProps {
  title: string
  value: number
  formatter: (value: number) => string
  icon: React.ReactNode
  variant?: "default" | "positive" | "negative"
}

function StatCard({ title, value, formatter, icon, variant = "default" }: StatCardProps) {
  const valueColor =
    variant === "positive"
      ? "text-green-500"
      : variant === "negative"
        ? "text-red-500"
        : ""

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold tabular-nums ${valueColor}`}>
          {formatter(value)}
        </div>
      </CardContent>
    </Card>
  )
}

export function CloserStats() {
  const [selectedPeriod, setSelectedPeriod] = useState("all-time")
  const [isLoading, setIsLoading] = useState(false)

  // TODO: Replace with actual data fetching
  const closers = PLACEHOLDER_CLOSERS

  // Sort closers by total cash collected (descending) for leaderboard
  const rankedClosers = [...closers].sort(
    (a, b) => b.totalCashCollected - a.totalCashCollected
  )

  // Calculate totals
  const totals = closers.reduce(
    (acc, closer) => ({
      bookedCalls: acc.bookedCalls + closer.bookedCalls,
      liveCalls: acc.liveCalls + closer.liveCalls,
      followUps: acc.followUps + closer.followUps,
      paidInFulls: acc.paidInFulls + closer.paidInFulls,
      paymentPlans: acc.paymentPlans + closer.paymentPlans,
      courseDownsells: acc.courseDownsells + closer.courseDownsells,
      totalContractedRevenue: acc.totalContractedRevenue + closer.totalContractedRevenue,
      totalCashCollected: acc.totalCashCollected + closer.totalCashCollected,
    }),
    {
      bookedCalls: 0,
      liveCalls: 0,
      followUps: 0,
      paidInFulls: 0,
      paymentPlans: 0,
      courseDownsells: 0,
      totalContractedRevenue: 0,
      totalCashCollected: 0,
    }
  )

  const handleRefresh = () => {
    setIsLoading(true)
    // TODO: Implement actual refresh
    setTimeout(() => setIsLoading(false), 500)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Closer Stats</h2>
          <p className="text-sm text-muted-foreground">
            Sales closer performance leaderboard and metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="all-time">All Time</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Team Totals */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Team Totals</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          <StatCard
            title="Booked Calls"
            value={totals.bookedCalls}
            formatter={formatNumber}
            icon={<Phone className="h-4 w-4" />}
          />
          <StatCard
            title="LIVE Calls"
            value={totals.liveCalls}
            formatter={formatNumber}
            icon={<PhoneIncoming className="h-4 w-4" />}
          />
          <StatCard
            title="Follow Ups"
            value={totals.followUps}
            formatter={formatNumber}
            icon={<PhoneForwarded className="h-4 w-4" />}
          />
          <StatCard
            title="Paid in Fulls"
            value={totals.paidInFulls}
            formatter={formatNumber}
            icon={<CreditCard className="h-4 w-4" />}
            variant="positive"
          />
          <StatCard
            title="Payment Plans"
            value={totals.paymentPlans}
            formatter={formatNumber}
            icon={<Calendar className="h-4 w-4" />}
          />
          <StatCard
            title="Total Contracted"
            value={totals.totalContractedRevenue}
            formatter={formatCurrency}
            icon={<DollarSign className="h-4 w-4" />}
            variant="positive"
          />
          <StatCard
            title="Cash Collected"
            value={totals.totalCashCollected}
            formatter={formatCurrency}
            icon={<Banknote className="h-4 w-4" />}
            variant="positive"
          />
        </div>
      </div>

      {/* Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Closer Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rankedClosers.map((closer, index) => (
            <div
              key={closer.name}
              className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${getRankBg(index + 1)}`}
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                {getRankIcon(index + 1)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold">{closer.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {index === 0 ? "1st Place" : index === 1 ? "2nd Place" : index === 2 ? "3rd Place" : `${index + 1}th Place`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold tabular-nums text-green-500">
                  {formatCurrency(closer.totalCashCollected)}
                </p>
                <p className="text-xs text-muted-foreground">Cash Collected</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Detailed Stats Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Detailed Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Closer</TableHead>
                <TableHead className="text-center">Booked Calls</TableHead>
                <TableHead className="text-center">LIVE Calls</TableHead>
                <TableHead className="text-center">Follow Ups</TableHead>
                <TableHead className="text-center">Paid in Fulls</TableHead>
                <TableHead className="text-center">Payment Plans</TableHead>
                <TableHead className="text-center">Course Downsells</TableHead>
                <TableHead className="text-right">Contracted Revenue</TableHead>
                <TableHead className="text-right">Cash Collected</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {closers.map((closer) => (
                <TableRow key={closer.name}>
                  <TableCell className="font-medium">{closer.name}</TableCell>
                  <TableCell className="text-center">{closer.bookedCalls}</TableCell>
                  <TableCell className="text-center">{closer.liveCalls}</TableCell>
                  <TableCell className="text-center">{closer.followUps}</TableCell>
                  <TableCell className="text-center text-green-500">{closer.paidInFulls}</TableCell>
                  <TableCell className="text-center">{closer.paymentPlans}</TableCell>
                  <TableCell className="text-center">{closer.courseDownsells}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(closer.totalContractedRevenue)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-green-500">
                    {formatCurrency(closer.totalCashCollected)}
                  </TableCell>
                </TableRow>
              ))}
              {/* Totals Row */}
              <TableRow className="bg-muted/50 font-semibold">
                <TableCell>Total</TableCell>
                <TableCell className="text-center">{totals.bookedCalls}</TableCell>
                <TableCell className="text-center">{totals.liveCalls}</TableCell>
                <TableCell className="text-center">{totals.followUps}</TableCell>
                <TableCell className="text-center text-green-500">{totals.paidInFulls}</TableCell>
                <TableCell className="text-center">{totals.paymentPlans}</TableCell>
                <TableCell className="text-center">{totals.courseDownsells}</TableCell>
                <TableCell className="text-right">
                  {formatCurrency(totals.totalContractedRevenue)}
                </TableCell>
                <TableCell className="text-right text-green-500">
                  {formatCurrency(totals.totalCashCollected)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="text-center text-xs text-muted-foreground">
        Data source coming soon - stats will update automatically once connected
      </div>
    </div>
  )
}
