"use client"

import { useState } from "react"
import {
  BarChart3,
  Inbox,
  Radio,
  Video,
  FolderOpen,
  TrendingUp,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  Trophy,
  Target,
  Link,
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
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
} from "@/components/ui/sidebar"
import type { LucideIcon } from "lucide-react"
import { CLIENT_CONFIG } from "@/lib/client-config"

interface NavSubItem {
  title: string
  id: string
  icon?: LucideIcon
}

interface NavItem {
  title: string
  icon: LucideIcon
  id: string
  disabled?: boolean
  badge?: string
  children?: NavSubItem[]
}

const navItems: NavItem[] = [
  {
    title: "Challenge Stats",
    icon: BarChart3,
    id: "challenge",
  },
  {
    title: "Webinar Stats",
    icon: Video,
    id: "webinar",
    disabled: true,
    badge: "Coming Soon",
  },
  {
    title: "Live Feed",
    icon: Radio,
    id: "feed",
    disabled: true,
    badge: "Coming Soon",
  },
  {
    title: "Challenge Assets",
    icon: FolderOpen,
    id: "assets",
    disabled: true,
    badge: "Coming Soon",
  },
  {
    title: "Support Email",
    icon: Inbox,
    id: "email",
    disabled: true,
    badge: "Coming Soon",
  },
  {
    title: "Sales Team",
    icon: TrendingUp,
    id: "sales",
    disabled: true,
    badge: "Coming Soon",
    children: [
      {
        title: "DM Setter Stats",
        id: "dm-setter-stats",
        icon: MessageSquare,
      },
      {
        title: "Challenge Leaderboard",
        id: "challenge-leaderboard",
        icon: Trophy,
      },
      {
        title: "Closer Stats",
        id: "closer-stats",
        icon: Target,
      },
      {
        title: "Closer Resources",
        id: "closer-resources",
        icon: Link,
      },
    ],
  },
]

interface AppSidebarProps {
  activeView: string
  onViewChange: (view: string) => void
}

export function AppSidebar({ activeView, onViewChange }: AppSidebarProps) {
  const { setOpenMobile, setOpen, isMobile } = useSidebar()
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["sales"])
  )

  const handleNavClick = (itemId: string) => {
    onViewChange(itemId)
    // Close mobile menu after navigation
    if (isMobile) {
      setOpenMobile(false)
    }
    // Auto-collapse sidebar when Support Email is clicked (for more screen space)
    if (itemId === "email" && !isMobile) {
      setOpen(false)
    }
  }

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(sectionId)) {
        next.delete(sectionId)
      } else {
        next.add(sectionId)
      }
      return next
    })
  }

  const isChildActive = (item: NavItem): boolean => {
    return item.children?.some((child) => child.id === activeView) ?? false
  }

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-6 py-4">
        <h1 className="text-lg font-semibold">{CLIENT_CONFIG.dashboardTitle}</h1>
        <p className="text-xs text-muted-foreground">{CLIENT_CONFIG.dashboardSubtitle}</p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  {item.children && !item.disabled ? (
                    // Parent with children - collapsible (only when not disabled)
                    <>
                      <SidebarMenuButton
                        onClick={() => toggleSection(item.id)}
                        isActive={isChildActive(item)}
                        className="cursor-pointer"
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                        {expandedSections.has(item.id) ? (
                          <ChevronDown className="ml-auto h-4 w-4" />
                        ) : (
                          <ChevronRight className="ml-auto h-4 w-4" />
                        )}
                      </SidebarMenuButton>
                      {expandedSections.has(item.id) && (
                        <SidebarMenuSub>
                          {item.children.map((child) => (
                            <SidebarMenuSubItem key={child.id}>
                              <SidebarMenuSubButton
                                onClick={() => handleNavClick(child.id)}
                                isActive={activeView === child.id}
                                className="cursor-pointer"
                              >
                                {child.icon && (
                                  <child.icon className="h-3 w-3 mr-1" />
                                )}
                                <span>{child.title}</span>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      )}
                    </>
                  ) : (
                    // Regular nav item
                    <SidebarMenuButton
                      onClick={() =>
                        !item.disabled && handleNavClick(item.id)
                      }
                      isActive={activeView === item.id}
                      className={
                        item.disabled
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }
                      disabled={item.disabled}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <span className="ml-auto text-xs text-muted-foreground">
                          {item.badge}
                        </span>
                      )}
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
