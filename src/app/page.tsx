import { ThemeSwitch } from "@/components/theme/switch";
import { DbStatusCard } from "@/components/database/db-status-card";
import { Badge } from "@/components/ui/badge";
import { Database, Layers, Sparkles, Zap, Shield, Globe } from "lucide-react";
import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-background via-background to-muted/30 px-4 py-8 sm:px-8 sm:py-12">
      {/* Top Navigation / Header */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between pb-8 border-b border-border/40">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Image
              className="dark:invert"
              src="/next.svg"
              alt="Next.js logo"
              width={85}
              height={18}
              priority
            />
            <span className="text-muted-foreground font-light text-sm">+</span>
            <span className="font-bold tracking-tight text-sm flex items-center gap-1.5 text-foreground">
              <Layers className="size-4 text-emerald-500" />
              TanStack Query
            </span>
            <span className="text-muted-foreground font-light text-sm">+</span>
            <span className="font-bold tracking-tight text-sm flex items-center gap-1.5 text-foreground">
              <Database className="size-4 text-blue-500" />
              MySQL2 (Raw)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeSwitch />
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-5xl mx-auto my-8 flex flex-col items-center gap-10">
        {/* Hero Section */}
        <div className="text-center space-y-3 max-w-2xl">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 gap-1 py-1">
              <Zap className="size-3" /> TanStack Query v5
            </Badge>
            <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 gap-1 py-1">
              <Database className="size-3" /> Raw MySQL2 Pool
            </Badge>
            <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 gap-1 py-1">
              <Shield className="size-3" /> Cloud & Dev Ready
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Next.js + TanStack + Raw MySQL2
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            A production-ready starter template configured with <code className="font-mono bg-muted px-1.5 py-0.5 rounded text-foreground text-xs font-semibold">mysql2/promise</code> connection pooling, hot-reloading preservation, type-safe query helpers, and TanStack React Query.
          </p>
        </div>

        {/* Database Status & Quickstart Component */}
        <DbStatusCard />

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-4xl text-left">
          <div className="p-4 rounded-xl border border-border/50 bg-card/60 space-y-1.5">
            <div className="font-semibold text-sm flex items-center gap-2">
              <Zap className="size-4 text-amber-500" />
              Zero ORM Overhead
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Full control over raw SQL execution with parameterized queries, preventing SQL injection while maintaining raw database speed.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/50 bg-card/60 space-y-1.5">
            <div className="font-semibold text-sm flex items-center gap-2">
              <Sparkles className="size-4 text-emerald-500" />
              Dev & HMR Resilient
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Global connection pool caching prevents duplicate connections during Next.js fast-refresh and dev server reloads.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/50 bg-card/60 space-y-1.5">
            <div className="font-semibold text-sm flex items-center gap-2">
              <Globe className="size-4 text-blue-500" />
              Cloud Deployment Ready
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Compatible with Railway, TiDB Cloud, Aiven, AWS RDS, and PlanetScale with automatic SSL and URL/discrete env support.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto pt-8 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <div>
          <span>TanStack Template &bull; Ready for Dev &amp; Deployment</span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://tanstack.com/query/latest"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline hover:text-foreground transition-colors"
          >
            TanStack Docs
          </a>
          <span>&bull;</span>
          <a
            href="https://github.com/sidorares/node-mysql2"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline hover:text-foreground transition-colors"
          >
            MySQL2 Docs
          </a>
          <span>&bull;</span>
          <a
            href="https://nextjs.org/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline hover:text-foreground transition-colors"
          >
            Next.js Docs
          </a>
        </div>
      </footer>
    </div>
  );
}
