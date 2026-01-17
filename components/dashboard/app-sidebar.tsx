"use client"

import {
  BarChart3,
  Inbox,
  Radio,
  Video,
  FolderOpen,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"

const navItems = [
  {
    title: "Challenge Stats",
    icon: BarChart3,
    id: "challenge",
  },
  {
    title: "Webinar Stats",
    icon: Video,
    id: "webinar",
  },
  {
    title: "Live Feed",
    icon: Radio,
    id: "feed",
  },
  {
    title: "Challenge Assets",
    icon: FolderOpen,
    id: "assets",
  },
  {
    title: "Support Email",
    icon: Inbox,
    id: "email",
    disabled: true,
    comingSoon: true,
  },
]

interface AppSidebarProps {
  activeView: string
  onViewChange: (view: string) => void
}

export function AppSidebar({ activeView, onViewChange }: AppSidebarProps) {
  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-6 py-4">
        <h1 className="text-lg font-semibold">Automated Data</h1>
        <p className="text-xs text-muted-foreground">Internal Dashboard</p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => !item.disabled && onViewChange(item.id)}
                    isActive={activeView === item.id}
                    className={`cursor-pointer ${item.disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                    {item.comingSoon && (
                      <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0">
                        Soon
                      </Badge>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
