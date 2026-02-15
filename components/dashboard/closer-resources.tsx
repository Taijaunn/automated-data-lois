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
  Info,
} from "lucide-react"

// Payment link placeholders - will be replaced with actual links
const PAYMENT_AMOUNTS = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 13000]

const FANBASIS_LINKS: Record<number, string> = {
  1000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/QkvpZ",
  2000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/VvlMO",
  3000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/XQnOo",
  4000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/Z8pQ8",
  5000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/28OBW",
  6000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/36OD9",
  7000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/4640k",
  8000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/08Oz3",
  9000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/jYL4B",
  10000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/k2D4K",
  11000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/mqG4n",
  12000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/oZ74k",
  13000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/NOX0m",
}
const SHOPPAY_LINKS: Record<number, string> = {
  1000: "https://19pppm-wj.myshopify.com/products/salon-suite-mastermind-1000?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  2000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  3000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-1?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  4000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-2?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  5000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-3?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  6000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-4?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  7000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-5?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  8000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-6?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  9000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-7?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  10000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-8?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  11000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-9?utm_source=copyToPasteBoard&utm_medium=product-links&utm_content=web",
  12000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-10",
  13000: "https://19pppm-wj.myshopify.com/products/yfss-salon-suite-mastermind-11",
}
const STRIPE_LINKS: Record<number, string> = {
  1000: "https://buy.stripe.com/5kQ8wPgKFeJh2El3hmdQQ0v",
  2000: "https://buy.stripe.com/4gM4gz3XT0Sra6N7xCdQQ0w",
  3000: "https://buy.stripe.com/bJe28ramhfNla6N6tydQQ0x",
  4000: "https://buy.stripe.com/dRm4gzamhgRpdiZ6tydQQ0y",
  5000: "https://buy.stripe.com/dRm14n0LHfNl0wd6tydQQ0z",
  6000: "https://buy.stripe.com/9B65kDcupfNlceV4lqdQQ0A",
  7000: "https://buy.stripe.com/5kQ00jeCx58H7YF2didQQ0B",
  8000: "https://buy.stripe.com/8x200jamhbx5diZdW0dQQ0C",
  9000: "https://buy.stripe.com/3cIaEX66158H92J4lqdQQ0D",
  10000: "https://buy.stripe.com/cNi7sL8e91Wven3cRWdQQ0E",
  11000: "https://buy.stripe.com/eVq7sL7a558Hfr7g48dQQ0F",
  12000: "https://buy.stripe.com/aFa9ATfGBat14MtcRWdQQ0G",
  13000: "#",
}
const PAYPAL_LINKS: Record<number, string> = {
  10000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/Y7r79",
  12000: "https://www.fanbasis.com/agency-checkout/TheSalonSuiteModel/Z8v8E",
}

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
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors gap-2">
      <div className="flex items-center gap-3">
        <div className={`flex items-center justify-center w-10 h-10 shrink-0 rounded-full ${bgColor}`}>
          <CreditCard className={`h-5 w-5 ${accentColor}`} />
        </div>
        <div>
          <p className="font-semibold">{formatCurrency(amount)}</p>
          <p className="text-xs text-muted-foreground">Payment Link</p>
        </div>
      </div>
      <div className="flex items-center gap-2 ml-[52px] sm:ml-0">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
          disabled={isPlaceholder}
          className="h-8 flex-1 sm:flex-none"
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
          className="h-8 flex-1 sm:flex-none"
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
  amounts?: number[]
}

function PaymentSection({ number, title, icon, links, accentColor, bgColor, borderColor, sectionBg, amounts }: PaymentSectionProps) {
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
          <span className="font-semibold text-sm sm:text-base truncate">{title}</span>
        </div>
        {isOpen ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
        )}
      </button>
      {isOpen && (
        <div className="px-2 sm:px-4 pb-4">
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {(amounts || PAYMENT_AMOUNTS).map((amount) => (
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
  const [totalSaleAmount, setTotalSaleAmount] = useState("12000")
  const [customSaleAmount, setCustomSaleAmount] = useState("")
  const [clientName, setClientName] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [clientPhone, setClientPhone] = useState("")
  const [isPaymentPlan, setIsPaymentPlan] = useState(false)
  const [payment1Date, setPayment1Date] = useState("")
  const [payment1Amount, setPayment1Amount] = useState("")
  const [payment2Date, setPayment2Date] = useState("")
  const [payment2Amount, setPayment2Amount] = useState("")
  const [payment3Date, setPayment3Date] = useState("")
  const [payment3Amount, setPayment3Amount] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [paymentLinksOpen, setPaymentLinksOpen] = useState(false)

  const handleSendContract = async () => {
    if (!contractType || !clientName || !clientEmail) return
    setIsSending(true)
    try {
      await fetch("https://hooks.zapier.com/hooks/catch/10823980/uevfz2q/", {
        method: "POST",
        body: JSON.stringify({
          execution_date: `${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}-${new Date().getFullYear()}`,
          contractType,
          totalSaleAmount: totalSaleAmount === "other" ? Number(customSaleAmount).toLocaleString("en-US") : Number(totalSaleAmount).toLocaleString("en-US"),
          client_name: clientName,
          clientEmail,
          clientPhone,
          isPaymentPlan,
          ...(isPaymentPlan && {
            payment1Date: payment1Date ? `${payment1Date.slice(5, 7)}-${payment1Date.slice(8, 10)}-${payment1Date.slice(0, 4)}` : "",
            payment1Amount,
            payment2Date: payment2Date ? `${payment2Date.slice(5, 7)}-${payment2Date.slice(8, 10)}-${payment2Date.slice(0, 4)}` : "",
            payment2Amount,
            payment3Date: payment3Date ? `${payment3Date.slice(5, 7)}-${payment3Date.slice(8, 10)}-${payment3Date.slice(0, 4)}` : "",
            payment3Amount,
          }),
        }),
      })
      setDialogOpen(false)
      setContractType("")
      setTotalSaleAmount("12000")
      setCustomSaleAmount("")
      setClientName("")
      setClientEmail("")
      setClientPhone("")
      setIsPaymentPlan(false)
      setPayment1Date("")
      setPayment1Amount("")
      setPayment2Date("")
      setPayment2Amount("")
      setPayment3Date("")
      setPayment3Amount("")
    } catch {
      // silently handle — Zapier may not return CORS headers
    } finally {
      setIsSending(false)
    }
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
              <DialogContent className="sm:max-w-[425px] max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Send Contract</DialogTitle>
                  <DialogDescription>
                    Fill in the client details and select the contract type to send.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="contract-type">Contract Type</Label>
                    <Select value={contractType} onValueChange={(v) => { setContractType(v); setTotalSaleAmount(v === "12-week" ? "7000" : "12000"); setCustomSaleAmount(""); }}>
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
                    <Label>Total Sale Amount</Label>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="saleAmount"
                          checked={totalSaleAmount !== "other"}
                          onChange={() => { setTotalSaleAmount(contractType === "12-week" ? "7000" : "12000"); setCustomSaleAmount(""); }}
                          className="accent-primary"
                        />
                        <span className="text-sm font-medium">{contractType === "12-week" ? "$7,000" : "$12,000"}</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer flex-1">
                        <input
                          type="radio"
                          name="saleAmount"
                          checked={totalSaleAmount === "other"}
                          onChange={() => setTotalSaleAmount("other")}
                          className="accent-primary"
                        />
                        {totalSaleAmount === "other" ? (
                          <div className="relative flex-1">
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                            <Input
                              type="text"
                              placeholder="Enter amount"
                              value={customSaleAmount}
                              onChange={(e) => setCustomSaleAmount(e.target.value.replace(/[^0-9]/g, ""))}
                              className="pl-6 h-8"
                              autoFocus
                            />
                          </div>
                        ) : (
                          <span className="text-sm font-medium">Other</span>
                        )}
                      </label>
                    </div>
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
                  <div className="grid gap-2">
                    <Label>Payment Plan?</Label>
                    <Select value={isPaymentPlan ? "yes" : "no"} onValueChange={(v) => setIsPaymentPlan(v === "yes")}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">No</SelectItem>
                        <SelectItem value="yes">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {isPaymentPlan && (
                    <div className="grid gap-3 rounded-lg border p-3 bg-muted/30">
                      <p className="text-xs font-medium text-muted-foreground">Payment Schedule</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="grid gap-1">
                          <Label htmlFor="p1-date" className="text-xs">Payment 1 Date</Label>
                          <Input id="p1-date" type="date" value={payment1Date} onChange={(e) => setPayment1Date(e.target.value)} />
                        </div>
                        <div className="grid gap-1">
                          <Label htmlFor="p1-amount" className="text-xs">Payment 1 Amount</Label>
                          <Input id="p1-amount" type="text" placeholder="$0" value={payment1Amount} onChange={(e) => setPayment1Amount(e.target.value)} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="grid gap-1">
                          <Label htmlFor="p2-date" className="text-xs">Payment 2 Date</Label>
                          <Input id="p2-date" type="date" value={payment2Date} onChange={(e) => setPayment2Date(e.target.value)} />
                        </div>
                        <div className="grid gap-1">
                          <Label htmlFor="p2-amount" className="text-xs">Payment 2 Amount</Label>
                          <Input id="p2-amount" type="text" placeholder="$0" value={payment2Amount} onChange={(e) => setPayment2Amount(e.target.value)} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="grid gap-1">
                          <Label htmlFor="p3-date" className="text-xs">Payment 3 Date</Label>
                          <Input id="p3-date" type="date" value={payment3Date} onChange={(e) => setPayment3Date(e.target.value)} />
                        </div>
                        <div className="grid gap-1">
                          <Label htmlFor="p3-amount" className="text-xs">Payment 3 Amount</Label>
                          <Input id="p3-amount" type="text" placeholder="$0" value={payment3Amount} onChange={(e) => setPayment3Amount(e.target.value)} />
                        </div>
                      </div>
                    </div>
                  )}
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
              Sends contract details for processing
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
                  Follow the sequence below (1 → 2 → 3 → 4) when processing payments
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

            {/* 4. PayPal - Blue */}
            <PaymentSection
              number={4}
              title="PayPal Payment Links"
              icon={
                <img src="/logos/paypal.svg" alt="PayPal" className="h-5 w-5 object-contain" />
              }
              links={PAYPAL_LINKS}
              amounts={[10000, 12000]}
              accentColor="text-blue-500"
              bgColor="bg-blue-500/10"
              borderColor="border-blue-200 dark:border-blue-900/30"
              sectionBg="bg-blue-50/50 dark:bg-blue-950/10"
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

      {/* CreditKey / PayPal Requirements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            CreditKey / PayPal Requirements
          </CardTitle>
          <CardDescription>
            Financing eligibility details for clients
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border p-4 space-y-2">
            <p className="font-semibold text-sm">CreditKey — Business Owners Only</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Must have EIN</li>
              <li>No minimum time in business</li>
              <li>Annual revenue — looking for $40k+. Anything less won&apos;t be approved</li>
              <li>Will do soft pull on customer&apos;s credit score</li>
              <li>Minimum score 600</li>
              <li>Financing loan product</li>
              <li>They don&apos;t ask for any docs</li>
            </ul>
          </div>
          <div className="rounded-lg border p-4 space-y-2">
            <p className="font-semibold text-sm">PayPal Card / Monthly Links</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>$10k is the max</li>
              <li>24 months max</li>
              <li>Similar to getting a credit card</li>
              <li>0% APR for 6 months</li>
              <li>Typically see 640+ get approved</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
