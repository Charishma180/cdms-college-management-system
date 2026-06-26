"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { ArrowRight, Building2, Users, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"

type LandingPageProps = {
  onSignIn: () => void
}

export default function LandingPage({ onSignIn }: LandingPageProps) {
  const [banner, setBanner] = useState({
    title: "Annamacharya University",
    subtitle:
      "College Department Management System for students, faculty, departments, attendance, notifications and academic reports.",
    imageUrl: "/campus-hero.png",
  })

  useEffect(() => {
    async function loadBanner() {
      try {
        const res = await fetch("/api/cms/banners", {
          cache: "no-store",
        })

        if (res.ok) {
          const data = await res.json()
          const activeBanner = data.find((b: any) => b.isActive)

          if (activeBanner) {
            setBanner({
              title: activeBanner.title || "Annamacharya University",
              subtitle:
                activeBanner.subtitle ||
                "College Department Management System for students, faculty, departments, attendance, notifications and academic reports.",
              imageUrl: activeBanner.imageUrl?.startsWith("C:")
  ? "/aits img.jpg"
  : activeBanner.imageUrl || "/campus-hero.png",
            })
          }
        }
      } catch {
        // fallback banner
      }
    }

    loadBanner()
  }, [])

  return (
    <main className="min-h-screen bg-white">
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-white p-1">
              <Image
                src="/aits logo.jpeg"
                alt="AITS Logo"
                width={34}
                height={34}
                className="rounded-full object-contain"
              />
            </div>

            <div>
              <h1 className="text-sm font-bold text-white">Annamacharya University</h1>
              <p className="text-xs text-white/60">College Department Management</p>
            </div>
          </div>

          <Button onClick={onSignIn} className="bg-white text-slate-900 hover:bg-emerald-50">
            Sign In
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </header>

      <section className="relative min-h-screen overflow-hidden bg-slate-950">
        <Image
          src={banner.imageUrl}
          alt="Annamacharya University campus"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/75 to-slate-950/20" />

        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-center px-6 pt-20">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-emerald-300">
              Smart Academic Portal
            </p>

          <h2 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
  Annamacharya University
</h2>

<p className="mt-8 text-2xl font-semibold text-white">
  College Department Management System
</p>

        <p className="mt-6 max-w-xl text-base leading-7 text-white/80">
  A centralized academic platform to manage students, faculty, departments,
  attendance and reports.
</p>
     <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={onSignIn} size="lg" className="bg-emerald-600 hover:bg-emerald-700">
                Sign In to Dashboard
                <ArrowRight className="size-4" />
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                Explore System
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">
            Campus Digital Management
          </p>

          <h3 className="mt-3 text-3xl font-bold text-slate-900">
            A modern system for Annamacharya University
          </h3>

          
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <Building2 className="mb-4 size-8 text-emerald-600" />
            <h3 className="font-bold text-slate-900">Departments</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Manage department details, HODs, programs and academic structure.
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <Users className="mb-4 size-8 text-emerald-600" />
            <h3 className="font-bold text-slate-900">Students & Faculty</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Maintain student records, faculty profiles and role-based access.
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <BarChart3 className="mb-4 size-8 text-emerald-600" />
            <h3 className="font-bold text-slate-900">Reports</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              View attendance, department summaries and academic insights.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}