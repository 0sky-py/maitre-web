import { MotionConfig } from "motion/react"

import { Toaster } from "@/components/ui/sonner"
import { SiteHeader } from "@/components/site-header"
import { DemoShowcase, Hero } from "@/components/hero"
import { Features } from "@/components/features"
import { Pricing } from "@/components/pricing"
import { Faq, Process } from "@/components/process-faq"
import { Contact, SiteFooter } from "@/components/contact"

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-decor" aria-hidden="true" />
      <SiteHeader />
      <main>
        <Hero />
        <DemoShowcase />
        <Features />
        <Pricing />
        <Process />
        <Faq />
        <Contact />
      </main>
      <SiteFooter />
      <Toaster position="bottom-center" />
    </MotionConfig>
  )
}
