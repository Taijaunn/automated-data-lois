"use client"

import { useState } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { ChallengeStats } from "@/components/dashboard/challenge-stats"
import { WebinarStats } from "@/components/dashboard/webinar-stats"
import { LiveFeed } from "@/components/dashboard/live-feed"
import { SupportEmail } from "@/components/dashboard/support-email"
import { Separator } from "@/components/ui/separator"

export default function Dashboard() {
  const [activeView, setActiveView] = useState("challenge")

  const renderContent = () => {
    switch (activeView) {
      case "challenge":
        return <ChallengeStats />
      case "webinar":
        return <WebinarStats />
      case "feed":
        return <LiveFeed />
      case "email":
        return <SupportEmail />
      default:
        return <ChallengeStats />
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar activeView={activeView} onViewChange={setActiveView} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <span className="text-sm font-medium capitalize">{activeView} Stats</span>
        </header>
        <main className="flex-1 p-6">
          {renderContent()}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
