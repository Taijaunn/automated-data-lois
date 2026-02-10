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
  ChevronDown,
  ChevronRight,
  ShoppingBag,
  Banknote,
  Building2,
  Smartphone,
  Mail,
  DollarSign,
} from "lucide-react"

// Payment link placeholders - will be replaced with actual links
const PAYMENT_AMOUNTS = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000]

const FANBASIS_LINKS: Record<number, string> = Object.fromEntries(PAYMENT_AMOUNTS.map(a => [a, "#"]))
const SHOPPAY_LINKS: Record<number, string> = Object.fromEntries(PAYMENT_AMOUNTS.map(a => [a, "#"]))
const STRIPE_LINKS: Record<number, string> = Object.fromEntries(PAYMENT_AMOUNTS.map(a => [a, "#"]))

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

// Copyable text component
function CopyableText({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-muted/50 cursor-pointer transition-colors group"
      onClick={handleCopy}
    >
      <div className="min-w-0">
        <span className="text-xs text-muted-foreground">{label}: </span>
        <span className="text-sm font-medium">{value}</span>
      </div>
      <div className="ml-2 shrink-0">
        {copied ? (
          <Check className="h-3.5 w-3.5 text-green-500" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        )}
      </div>
    </div>
  )
}

interface PaymentLinkButtonProps {
  amount: number
  link: string
  accentColor: string
  bgColor: string
}

function PaymentLinkButton({ amount, link, accentColor, bgColor }: PaymentLinkButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (link === "#") return
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isPlaceholder = link === "#"

  return (
    <div className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className={`flex items-center justify-center w-10 h-10 rounded-full ${bgColor}`}>
          <CreditCard className={`h-5 w-5 ${accentColor}`} />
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

interface PaymentSectionProps {
  number: number
  title: string
  icon: React.ReactNode
  links: Record<number, string>
  accentColor: string
  bgColor: string
  borderColor: string
  sectionBg: string
}

function PaymentSection({ number, title, icon, links, accentColor, bgColor, borderColor, sectionBg }: PaymentSectionProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className={`rounded-lg border ${borderColor} ${sectionBg} overflow-hidden`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors text-left"
      >
        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${bgColor} shrink-0`}>
          <span className={`text-sm font-bold ${accentColor}`}>{number}</span>
        </div>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {icon}
          <span className="font-semibold">{title}</span>
        </div>
        {isOpen ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
        )}
      </button>
      {isOpen && (
        <div className="px-4 pb-4">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {PAYMENT_AMOUNTS.map((amount) => (
              <PaymentLinkButton
                key={amount}
                amount={amount}
                link={links[amount] || "#"}
                accentColor={accentColor}
                bgColor={bgColor}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">
            Payment links will be added soon — contact admin for links
          </p>
        </div>
      )}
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
  const [paymentLinksOpen, setPaymentLinksOpen] = useState(false)

  const handleSendContract = async () => {
    if (!contractType || !clientName || !clientEmail) return
    setIsSending(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSending(false)
    setDialogOpen(false)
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
      <div className="grid gap-4 md:grid-cols-3">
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

        {/* Completed Call Form Card - Inverted */}
        <Card className="bg-black text-white border-black dark:bg-white dark:text-black dark:border-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white dark:text-black">
              <DollarSign className="h-5 w-5" />
              Completed Call Form
            </CardTitle>
            <CardDescription className="text-gray-400 dark:text-gray-600">
              Fill out after every sale, follow-up, or downsell
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full bg-white text-black hover:bg-gray-200 dark:bg-black dark:text-white dark:hover:bg-gray-800"
              asChild
            >
              <a
                href="https://form.fillout.com/t/6V3hQYCKPHus"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Call Form
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Payment Links - Collapsible */}
      <Card>
        <button
          onClick={() => setPaymentLinksOpen(!paymentLinksOpen)}
          className="w-full text-left"
        >
          <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors rounded-t-lg">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Links
                </CardTitle>
                <CardDescription className="mt-1.5">
                  Follow the sequence below (1 → 2 → 3) when processing payments
                </CardDescription>
              </div>
              {paymentLinksOpen ? (
                <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0" />
              ) : (
                <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
              )}
            </div>
          </CardHeader>
        </button>
        {paymentLinksOpen && (
          <CardContent className="space-y-4 pt-0">
            {/* 1. Fanbasis - Pink */}
            <PaymentSection
              number={1}
              title="Fanbasis Payment Links"
              icon={
                <img src="/logos/fanbasis.webp" alt="Fanbasis" className="h-5 w-5 object-contain" />
              }
              links={FANBASIS_LINKS}
              accentColor="text-pink-500"
              bgColor="bg-pink-500/10"
              borderColor="border-pink-200 dark:border-pink-900/30"
              sectionBg="bg-pink-50/50 dark:bg-pink-950/10"
            />

            {/* 2. Shop Pay - Green */}
            <PaymentSection
              number={2}
              title="Shop Pay Payment Links"
              icon={
                <img src="/logos/shopify.jpg" alt="Shopify" className="h-5 w-5 object-contain" />
              }
              links={SHOPPAY_LINKS}
              accentColor="text-green-500"
              bgColor="bg-green-500/10"
              borderColor="border-green-200 dark:border-green-900/30"
              sectionBg="bg-green-50/50 dark:bg-green-950/10"
            />

            {/* 3. Stripe - Purple */}
            <PaymentSection
              number={3}
              title="Stripe Payment Links"
              icon={
                <img src="/logos/stripe.jpg" alt="Stripe" className="h-5 w-5 object-contain rounded" />
              }
              links={STRIPE_LINKS}
              accentColor="text-purple-500"
              bgColor="bg-purple-500/10"
              borderColor="border-purple-200 dark:border-purple-900/30"
              sectionBg="bg-purple-50/50 dark:bg-purple-950/10"
            />
          </CardContent>
        )}
      </Card>

      {/* Additional Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Banknote className="h-5 w-5" />
            Additional Payment Methods
          </CardTitle>
          <CardDescription>
            Alternative payment options — click any field to copy
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* ACH Wire Transfer */}
          <div className="rounded-lg border p-4 space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold text-sm">ACH Wire Transfer</span>
            </div>
            <CopyableText label="Name" value="The Salon Suite Model LLC" />
            <CopyableText label="Address" value="1240 W Peachtree St, #1603 Atlanta, GA 30309" />
            <CopyableText label="Account Number" value="687853880" />
            <CopyableText label="Routing Number" value="021000021" />
            <CopyableText label="Bank" value="Chase" />
          </div>

          {/* CashApp & Zelle */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2 mb-2">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="font-semibold text-sm">CashApp</span>
              </div>
              <CopyableText label="Tag" value="$SalonSuiteModel" />
            </div>
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="font-semibold text-sm">Zelle</span>
              </div>
              <CopyableText label="Email" value="info@thesalonsuitemodel.com" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
