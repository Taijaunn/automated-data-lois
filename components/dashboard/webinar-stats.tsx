"use client"

import { useState } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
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
} from "lucide-react"

interface Webinar {
  webinar_id: string
  name: string
}

interface WebinarStats {
  webinarId: string
  webinarName: string
  totalRegistrants: number
  totalAttendees: number
  noShows: number
  showRate: number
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

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value)
}

interface StatCardProps {
  title: string
  value: string
  icon: React.ReactNode
  subtitle?: string
}

function StatCard({ title, value, icon, subtitle }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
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
      refreshInterval: 2 * 60 * 1000, // Refresh every 2 minutes
      revalidateOnFocus: false,
    }
  )

  const webinars = webinarListData?.data?.webinars || []
  const stats = statsData?.data
  const listError = webinarListData?.error || (webinarListError ? "Failed to fetch webinars" : null)
  const statsApiError = statsData?.error || (statsError ? "Failed to fetch stats" : null)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Webinar Stats</h2>
          <p className="text-muted-foreground">
            Attendance metrics from WebinarJam
          </p>
        </div>
        {selectedWebinarId && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => refreshStats()}
            disabled={statsLoading}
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

      {/* Stats Cards */}
      {selectedWebinarId && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : stats ? (
            <>
              <StatCard
                title="Total Registrants"
                value={formatNumber(stats.totalRegistrants)}
                icon={<Users className="h-4 w-4" />}
              />
              <StatCard
                title="Total Attendees"
                value={formatNumber(stats.totalAttendees)}
                icon={<UserCheck className="h-4 w-4" />}
              />
              <StatCard
                title="No-Shows"
                value={formatNumber(stats.noShows)}
                icon={<UserX className="h-4 w-4" />}
              />
              <StatCard
                title="Show Rate"
                value={`${stats.showRate}%`}
                icon={<Percent className="h-4 w-4" />}
                subtitle={`${stats.totalAttendees} of ${stats.totalRegistrants} attended`}
              />
            </>
          ) : null}
        </div>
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
