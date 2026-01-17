"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  ExternalLink,
  Globe,
  CreditCard,
  Calendar,
  Sparkles,
  Copy,
  Check,
  Image as ImageIcon,
  Facebook,
  Users,
  CheckCircle,
} from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

interface LinkItem {
  label: string
  url: string
  description: string
  icon: React.ReactNode
}

const challengeLinks: LinkItem[] = [
  {
    label: "Main Tickets Page",
    url: "https://www.yourfirstsalonsuite.com",
    description: "Primary landing page for ticket sales",
    icon: <Globe className="h-4 w-4" />,
  },
  {
    label: "VIP Ticket",
    url: "https://www.yourfirstsalonsuite.com/go",
    description: "Direct link to VIP ticket purchase",
    icon: <Sparkles className="h-4 w-4" />,
  },
  {
    label: "Stripe (Klarna)",
    url: "https://buy.stripe.com/3cIdR92TP30zbaRg48dQQ0t",
    description: "Klarna payment option via Stripe",
    icon: <CreditCard className="h-4 w-4" />,
  },
  {
    label: "Skool Community",
    url: "https://www.skool.com/your-first-salon-suite-4678",
    description: "Challenge community on Skool",
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: "Thank You Page",
    url: "https://yourfirstsalonsuite.com/order-confirmation-page",
    description: "Post-purchase confirmation page",
    icon: <CheckCircle className="h-4 w-4" />,
  },
]

function LinkCard({ link }: { link: LinkItem }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(link.url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {link.icon}
            </div>
            <div className="space-y-1 min-w-0 flex-1">
              <h3 className="font-medium text-sm">{link.label}</h3>
              <p className="text-xs text-muted-foreground">{link.description}</p>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline flex items-center gap-1 mt-1 break-all"
              >
                <span className="truncate">{link.url}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="shrink-0 h-8 w-8"
          >
            {copied ? (
              <Check className="h-4 w-4 text-green-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function ChallengeAssets() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Challenge Assets</h2>
        <p className="text-muted-foreground">
          Quick access to challenge links and resources
        </p>
      </div>

      {/* Challenge Info Card */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl">Your First Salon Suite</CardTitle>
              <CardDescription className="mt-1">5-Day Challenge</CardDescription>
            </div>
            <Badge variant="secondary" className="text-sm w-fit">
              <Calendar className="h-3 w-3 mr-1" />
              Feb 16-20, 2026
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Links Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Important Links</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {challengeLinks.map((link) => (
            <LinkCard key={link.url} link={link} />
          ))}
        </div>
      </div>

      {/* Active Ad Creatives Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Active Ad Creatives
              </CardTitle>
              <CardDescription>View current ads running on Facebook & Instagram</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10 mb-4">
              <Facebook className="h-8 w-8 text-blue-600" />
            </div>
            <h4 className="font-medium mb-2">View in Facebook Ad Library</h4>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              See all active ads for this page in Meta's public Ad Library
            </p>
            <a
              href="https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=US&media_type=all&search_type=page&view_all_page_id=100687321910524"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button>
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Ad Library
              </Button>
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Funnel Overview Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Funnel Overview</CardTitle>
          <CardDescription>Understanding the challenge funnel top to bottom</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10 text-blue-500 font-semibold text-sm">
                1
              </div>
              <div>
                <p className="font-medium text-sm">Facebook/Meta Ads</p>
                <p className="text-xs text-muted-foreground">Traffic source driving registrations</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/10 text-purple-500 font-semibold text-sm">
                2
              </div>
              <div>
                <p className="font-medium text-sm">Registration Page</p>
                <p className="text-xs text-muted-foreground">yourfirstsalonsuite.com - Captures leads</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10 text-green-500 font-semibold text-sm">
                3
              </div>
              <div>
                <p className="font-medium text-sm">Webinar (Thu/Sun 7PM EST)</p>
                <p className="text-xs text-muted-foreground">Live presentation via WebinarJam</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10 text-amber-500 font-semibold text-sm">
                4
              </div>
              <div>
                <p className="font-medium text-sm">Ticket Sales</p>
                <p className="text-xs text-muted-foreground">VIP and standard ticket purchases</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 font-semibold text-sm">
                5
              </div>
              <div>
                <p className="font-medium text-sm">Bridge Sales</p>
                <p className="text-xs text-muted-foreground">Upsells and additional program enrollment</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
