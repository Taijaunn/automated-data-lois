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
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Moon, Sun } from "lucide-react"

export default function Dashboard() {
  const [activeView, setActiveView] = useState("challenge")
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check for saved preference only - default to light mode
    const saved = localStorage.getItem("theme")
    const shouldBeDark = saved === "dark"
    setIsDark(shouldBeDark)
    if (shouldBeDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [])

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
