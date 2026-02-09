"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  CreditCard,
  FileSignature,
  ExternalLink,
  Sheet,
  Copy,
  Check,
  Loader2,
  Send,
} from "lucide-react"

// Payment link placeholders - will be replaced with actual Stripe links
const PAYMENT_LINKS: { amount: number; link: string }[] = [
  { amount: 1000, link: "#" },
  { amount: 2000, link: "#" },
  { amount: 3000, link: "#" },
  { amount: 4000, link: "#" },
  { amount: 5000, link: "#" },
  { amount: 6000, link: "#" },
  { amount: 7000, link: "#" },
  { amount: 8000, link: "#" },
  { amount: 9000, link: "#" },
  { amount: 10000, link: "#" },
  { amount: 11000, link: "#" },
  { amount: 12000, link: "#" },
]

const MASTER_SALES_SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1ksbvs1GOyyS_0HAVXlfF-JLr3a1gIN78z1GvjZpxoNw/edit?usp=sharing"

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

interface PaymentLinkButtonProps {
  amount: number
  link: string
}

function PaymentLinkButton({ amount, link }: PaymentLinkButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (link === "#") {
      // Placeholder - show coming soon
      return
    }
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isPlaceholder = link === "#"

  return (
    <div className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500/10">
          <CreditCard className="h-5 w-5 text-green-500" />
        </div>
        <div>
          <p className="font-semibold">{formatCurrency(amount)}</p>
          <p className="text-xs text-muted-foreground">Payment Link</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
          disabled={isPlaceholder}
          className="h-8"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 mr-1" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 mr-1" />
              Copy
            </>
          )}
        </Button>
        <Button
          variant="default"
          size="sm"
          asChild
          disabled={isPlaceholder}
          className="h-8"
        >
          {isPlaceholder ? (
            <span className="cursor-not-allowed opacity-50">
              <ExternalLink className="h-3 w-3 mr-1" />
              Open
            </span>
          ) : (
            <a href={link} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3 w-3 mr-1" />
              Open
            </a>
          )}
        </Button>
      </div>
    </div>
  )
}

export function CloserResources() {
  const [contractType, setContractType] = useState<string>("")
  const [clientName, setClientName] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [clientPhone, setClientPhone] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleSendContract = async () => {
    if (!contractType || !clientName || !clientEmail) {
      return
    }

    setIsSending(true)
    // TODO: Implement actual contract sending API
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSending(false)
    setDialogOpen(false)

    // Reset form
    setContractType("")
    setClientName("")
    setClientEmail("")
    setClientPhone("")
  }

  const isFormValid = contractType && clientName && clientEmail

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Closer Resources</h2>
        <p className="text-sm text-muted-foreground">
          Payment links, contracts, and sales resources
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Send Contract Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5" />
              Send Contract
            </CardTitle>
            <CardDescription>
              Send a contract to a new client for signature
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Send a Contract
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Send Contract</DialogTitle>
                  <DialogDescription>
                    Fill in the client details and select the contract type to send.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="contract-type">Contract Type</Label>
                    <Select value={contractType} onValueChange={setContractType}>
                      <SelectTrigger id="contract-type">
                        <SelectValue placeholder="Select contract type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mastermind">Mastermind</SelectItem>
                        <SelectItem value="12-week">12 Week</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="client-name">Client Name</Label>
                    <Input
                      id="client-name"
                      placeholder="Enter client's full name"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="client-email">Client Email</Label>
                    <Input
                      id="client-email"
                      type="email"
                      placeholder="Enter client's email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="client-phone">Client Phone Number</Label>
                    <Input
                      id="client-phone"
                      type="tel"
                      placeholder="Enter client's phone number"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="submit"
                    onClick={handleSendContract}
                    disabled={!isFormValid || isSending}
                  >
                    {isSending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Contract
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              API integration coming soon
            </p>
          </CardContent>
        </Card>

        {/* Master Sales Sheet Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sheet className="h-5 w-5" />
              Master Sales Sheet
            </CardTitle>
            <CardDescription>
              Access the master sales tracking spreadsheet
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" variant="outline" asChild>
              <a
                href={MASTER_SALES_SHEET_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Sales Sheet
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Payment Links */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-green-500" />
            Payment Links
          </CardTitle>
          <CardDescription>
            Stripe payment links for different amounts ($1k - $12k)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {PAYMENT_LINKS.map((item) => (
              <PaymentLinkButton
                key={item.amount}
                amount={item.amount}
                link={item.link}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-4 text-center">
            Payment links will be added soon - contact admin for links
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
