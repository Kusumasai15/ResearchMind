import {
  ArrowRight,
  BookOpen,
  Compass,
  FileSearch,
  FileText,
  GitCompare,
  UploadCloud,
} from 'lucide-react';
import type { ScreenRoute } from '../types/research';
import { Button } from '../components/ui/Button';
import { ThemeToggle } from '../components/ui/ThemeToggle';

interface LandingPageProps {
  onGetStarted: () => void;
  onUploadPaper: () => void;
  onSignIn: () => void;
  onSelectFeature?: (route: ScreenRoute) => void;
}

export function LandingPage({
  onGetStarted,
  onUploadPaper,
  onSignIn,
  onSelectFeature,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col">
      {/* Top Bar Contract: 3 clean zones */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xs border-b border-[#E2E8F0] dark:border-[#263244]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#6366F1] text-white">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
            ResearchMind
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">
            <a
              href="#capabilities"
              className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:underline underline-offset-4 transition-colors duration-200 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
            >
              Capabilities
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:underline underline-offset-4 transition-colors duration-200 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
            >
              How It Works
            </a>
            <a
              href="#architecture"
              className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:underline underline-offset-4 transition-colors duration-200 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
            >
              Grounding
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:underline underline-offset-4 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
            >
              Sign In
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Button size="md" onClick={onGetStarted}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="border-b border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#0B1120]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#6366F1] dark:text-[#818CF8]">
                Academic Research Workspace
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-[1.12] text-balance">
                Your AI Research Assistant
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#64748B] dark:text-[#94A3B8] leading-relaxed max-w-xl">
                Upload full-length academic PDFs, extract page-indexed text, ask questions
                with verbatim page citations, generate structured 8-part summaries, and
                synthesize research gaps across papers without fabricating sources.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button
                  size="lg"
                  icon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
                  onClick={onGetStarted}
                >
                  Get Started
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  icon={<UploadCloud className="w-4 h-4" aria-hidden="true" />}
                  onClick={onUploadPaper}
                >
                  Upload Research Paper
                </Button>
              </div>

              <div className="mt-10 pt-8 border-t border-[#E2E8F0] dark:border-[#263244] grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="font-mono text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                    Page-level
                  </p>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Exact citation provenance
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                    8 Sections
                  </p>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Structured PDF summaries
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                    Cached
                  </p>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Zero redundant AI calls
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#111827]">
                <img
                  src="/src/assets/images/hero_research_workspace_1796628601291.jpg"
                  alt="Researcher reviewing academic papers and digital annotations on a desk"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Feature Cards: Asymmetric Bento */}
        <section
          id="capabilities"
          className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] text-balance">
              Built for rigorous literature review and comparative synthesis
            </h2>
            <p className="mt-3 text-base text-[#64748B] dark:text-[#94A3B8]">
              Every module separates verifiable evidence inside your PDFs from AI-generated
              hypotheses while keeping token usage compact.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <button
              type="button"
              onClick={() => (onSelectFeature ? onSelectFeature('chat') : onGetStarted())}
              className="md:col-span-2 text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-7 flex flex-col justify-between rm-interactive-card cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-[#6366F1] dark:text-[#818CF8]">
                    01
                  </span>
                  <FileSearch
                    className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8] transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#4F46E5] dark:group-hover:text-[#818CF8] transition-colors duration-200">
                  Three-Panel Grounded Research Chat
                </h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed max-w-2xl">
                  Switch effortlessly across uploaded papers on the left, converse in the
                  center, and verify exact page numbers alongside verbatim extracted passages
                  on the right. When an answer is missing from a paper, ResearchMind states
                  so explicitly.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-4 text-xs">
                <span className="text-[#64748B] dark:text-[#94A3B8]">
                  Top-k passage retrieval · Preserved PDF page indices · Conversation persistence
                </span>
                <span className="font-medium text-[#6366F1] dark:text-[#818CF8] inline-flex items-center gap-1 shrink-0">
                  Open Chat
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => (onSelectFeature ? onSelectFeature('summarizer') : onGetStarted())}
              className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-7 flex flex-col justify-between rm-interactive-card cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-[#6366F1] dark:text-[#818CF8]">
                    02
                  </span>
                  <FileText
                    className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#4F46E5] dark:group-hover:text-[#818CF8] transition-colors duration-200">
                  Structured Paper Summarizer
                </h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                  Distills Objective, Problem Statement, Methodology, Dataset, Algorithms,
                  Results, Limitations, and Future Scope into an exportable PDF brief.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-3 text-xs">
                <span className="text-[#64748B] dark:text-[#94A3B8]">
                  Cached by content hash · PDF export
                </span>
                <span className="font-medium text-[#6366F1] dark:text-[#818CF8] inline-flex items-center gap-1 shrink-0">
                  Summarize
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => (onSelectFeature ? onSelectFeature('compare') : onGetStarted())}
              className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-7 flex flex-col justify-between rm-interactive-card cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-[#6366F1] dark:text-[#818CF8]">
                    03
                  </span>
                  <GitCompare
                    className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#4F46E5] dark:group-hover:text-[#818CF8] transition-colors duration-200">
                  Multi-Paper Comparison Matrix
                </h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                  Select two or more papers to align objectives, algorithms, datasets,
                  benchmarks, limitations, and core contributions side by side.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-3 text-xs">
                <span className="text-[#64748B] dark:text-[#94A3B8]">
                  7 structured criteria · Compact context
                </span>
                <span className="font-medium text-[#6366F1] dark:text-[#818CF8] inline-flex items-center gap-1 shrink-0">
                  Compare
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => (onSelectFeature ? onSelectFeature('gaps') : onGetStarted())}
              className="md:col-span-2 text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-7 flex flex-col justify-between rm-interactive-card cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-[#6366F1] dark:text-[#818CF8]">
                    04
                  </span>
                  <Compass
                    className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#4F46E5] dark:group-hover:text-[#818CF8] transition-colors duration-200">
                  Epistemic Research Gap Analysis
                </h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed max-w-2xl">
                  Identifies common themes, underexplored topics, and missing methodologies
                  while strictly separating direct evidence cited in your papers from
                  AI-generated research hypotheses.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-4 text-xs">
                <span className="text-[#64748B] dark:text-[#94A3B8]">
                  Direct paper evidence vs. AI hypotheses · Page-verified observations
                </span>
                <span className="font-medium text-[#6366F1] dark:text-[#818CF8] inline-flex items-center gap-1 shrink-0">
                  Analyze Gaps
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="py-16 lg:py-20 bg-white dark:bg-[#0F172A] border-y border-[#E2E8F0] dark:border-[#263244]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              How It Works
            </h2>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="border-t-2 border-[#6366F1] dark:border-[#818CF8] pt-5">
                <p className="font-mono text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]">
                  Step 01
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Upload PDF Manuscripts
                </h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                  Drop academic papers into your Document Library. PDF.js extracts text page
                  by page inside your browser and preserves your files in local IndexedDB.
                </p>
              </div>
              <div className="border-t-2 border-[#6366F1] dark:border-[#818CF8] pt-5">
                <p className="font-mono text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]">
                  Step 02
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Retrieve Relevant Context
                </h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                  Instead of resending entire 40-page documents on every query, ResearchMind
                  scores and selects only the most relevant page passages before calling Gemini.
                </p>
              </div>
              <div className="border-t-2 border-[#6366F1] dark:border-[#818CF8] pt-5">
                <p className="font-mono text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]">
                  Step 03
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Synthesize & Revisit
                </h3>
                <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                  Inspect grounded citations, export structured summaries to PDF, compare
                  methodologies, and revisit saved conversations anytime in Chat History.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section
          id="architecture"
          className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="bg-[#0F172A] dark:bg-[#111827] border border-[#263244] text-[#F8FAFC] rounded-xl p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Ready to analyze your literature library?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#94A3B8] leading-relaxed">
                Start immediately in the local workspace with three preloaded academic papers
                or upload your own research PDFs.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button size="lg" onClick={onGetStarted}>
                Launch Workspace
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#0F172A] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <div className="flex items-center gap-2 font-display font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            <BookOpen
              className="w-4 h-4 text-[#6366F1] dark:text-[#818CF8]"
              aria-hidden="true"
            />
            ResearchMind
          </div>
          <p>Academic Research Paper Analyzer · Grounded Page Citations & Synthesis</p>
          <div className="flex items-center gap-5">
            <a href="#capabilities" className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]">
              Capabilities
            </a>
            <a href="#how-it-works" className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC]">
              How It Works
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hover:text-[#0F172A] dark:hover:text-[#F8FAFC] cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
