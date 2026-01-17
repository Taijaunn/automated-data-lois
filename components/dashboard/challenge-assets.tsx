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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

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

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    await navigator.clipboard.writeText(link.url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Get a shortened display version of the URL
  const displayUrl = link.url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {link.icon}
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <h3 className="font-medium text-sm">{link.label}</h3>
            <p className="text-xs text-muted-foreground">{link.description}</p>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-1 max-w-full"
                  >
                    <span className="truncate block max-w-[180px]">{displayUrl}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs">
                  <p className="break-all text-xs">{link.url}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="shrink-0 h-8 w-8"
            title="Copy URL"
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
    </div>
  )
}
