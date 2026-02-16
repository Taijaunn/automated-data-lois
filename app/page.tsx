"use client"

import { useState, useEffect } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { ChallengeStats } from "@/components/dashboard/challenge-stats"
import { WebinarStats } from "@/components/dashboard/webinar-stats"
import { LiveFeed } from "@/components/dashboard/live-feed"
import { SupportEmail } from "@/components/dashboard/support-email"
import { ChallengeAssets } from "@/components/dashboard/challenge-assets"
import { DMSetterStats } from "@/components/dashboard/dm-setter-stats"
import { ChallengeLeaderboard } from "@/components/dashboard/challenge-leaderboard"
import { CloserStats } from "@/components/dashboard/closer-stats"
import { CloserResources } from "@/components/dashboard/closer-resources"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Moon, Sun, Lock } from "lucide-react"
import { CLIENT_CONFIG } from "@/lib/client-config"

const CORRECT_PASSWORD = CLIENT_CONFIG.dashboardPassword
const AUTH_KEY = "dashboard_authenticated"

export default function Dashboard() {
  const [activeView, setActiveView] = useState("challenge")
  const [isDark, setIsDark] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if already authenticated
    const authenticated = localStorage.getItem(AUTH_KEY) === "true"
    setIsAuthenticated(authenticated)
    setIsLoading(false)

    // Check for saved theme preference only - default to light mode
    const saved = localStorage.getItem("theme")
    const shouldBeDark = saved === "dark"
    setIsDark(shouldBeDark)
    if (shouldBeDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === CORRECT_PASSWORD) {
      localStorage.setItem(AUTH_KEY, "true")
      setIsAuthenticated(true)
      setError("")
    } else {
      setError("Incorrect password")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-full max-w-sm p-6 space-y-6">
          <div className="flex flex-col items-center space-y-2">
            <div className="p-3 rounded-full bg-muted">
              <Lock className="h-6 w-6 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-semibold">{CLIENT_CONFIG.dashboardTitle}</h1>
            <p className="text-sm text-muted-foreground">Enter password to continue</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full"
              autoFocus
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" className="w-full">
              Enter
            </Button>
          </form>
        </div>
      </div>
    )
  }

  const toggleTheme = () => {
    const newIsDark = !isDark
    setIsDark(newIsDark)
    if (newIsDark) {
      document.documentElement.classList.add("dark")
      localStorage.setItem("theme", "dark")
    } else {
      document.documentElement.classList.remove("dark")
      localStorage.setItem("theme", "light")
    }
  }

  const renderContent = () => {
    switch (activeView) {
      case "challenge":
        return <ChallengeStats />
      case "webinar":
        return <WebinarStats />
      case "feed":
        return <LiveFeed />
      case "assets":
        return <ChallengeAssets />
      case "email":
        return <SupportEmail />
      case "dm-setter-stats":
        return <DMSetterStats />
      case "challenge-leaderboard":
        return <ChallengeLeaderboard />
      case "closer-stats":
        return <CloserStats />
      case "closer-resources":
        return <CloserResources />
      default:
        return <ChallengeStats />
    }
  }

  const getPageTitle = () => {
    switch (activeView) {
      case "challenge":
        return "Challenge Stats"
      case "webinar":
        return "Webinar Stats"
      case "feed":
        return "Live Feed"
      case "assets":
        return "Challenge Assets"
      case "email":
        return "Support Email"
      case "dm-setter-stats":
        return "DM Setter Stats"
      case "challenge-leaderboard":
        return "Challenge Leaderboard"
      case "closer-stats":
        return "Closer Stats"
      case "closer-resources":
        return "Closer Resources"
      default:
        return "Dashboard"
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar activeView={activeView} onViewChange={setActiveView} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <span className="text-sm font-medium">{getPageTitle()}</span>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto"
            onClick={toggleTheme}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </header>
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          {renderContent()}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
