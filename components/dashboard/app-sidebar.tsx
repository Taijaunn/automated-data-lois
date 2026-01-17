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
  useSidebar,
} from "@/components/ui/sidebar"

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
  },
]

interface AppSidebarProps {
  activeView: string
  onViewChange: (view: string) => void
}

export function AppSidebar({ activeView, onViewChange }: AppSidebarProps) {
  const { setOpenMobile, setOpen, isMobile } = useSidebar()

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
                    onClick={() => handleNavClick(item.id)}
                    isActive={activeView === item.id}
                    className="cursor-pointer"
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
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
