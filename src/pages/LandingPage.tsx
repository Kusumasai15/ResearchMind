import {
  ArrowRight,
  BookOpen,
  Compass,
  FileSearch,
  FileText,
  GitCompare,
  UploadCloud,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

interface LandingPageProps {
  onGetStarted: () => void;
  onUploadPaper: () => void;
  onSignIn: () => void;
}

export function LandingPage({
  onGetStarted,
  onUploadPaper,
  onSignIn,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 clean zones */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-700 text-white">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
            ResearchMind
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#capabilities"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#architecture"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Grounding
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Button size="md" onClick={onGetStarted}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="border-b border-slate-200 bg-slate-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-indigo-700">
                Academic Research Workspace
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] text-balance">
                Your AI Research Assistant
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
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

              <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    Page-level
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Exact citation provenance
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    8 Sections
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Structured PDF summaries
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    Cached
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Zero redundant AI calls
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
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
        <section id="capabilities" className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Built for rigorous literature review and comparative synthesis
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every module separates verifiable evidence inside your PDFs from AI-generated
              hypotheses while keeping token usage compact.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-indigo-700">01</span>
                  <FileSearch className="w-5 h-5 text-indigo-700" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-slate-900">
                  Three-Panel Grounded Research Chat
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">
                  Switch effortlessly across uploaded papers on the left, converse in the
                  center, and verify exact page numbers alongside verbatim extracted passages
                  on the right. When an answer is missing from a paper, ResearchMind states
                  so explicitly.
                </p>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                Top-k passage retrieval · Preserved PDF page indices · Conversation persistence
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-indigo-700">02</span>
                  <FileText className="w-5 h-5 text-indigo-700" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                  Structured Paper Summarizer
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Distills Objective, Problem Statement, Methodology, Dataset, Algorithms,
                  Results, Limitations, and Future Scope into an exportable PDF brief.
                </p>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                Cached by content hash · PDF export
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-violet-700">03</span>
                  <GitCompare className="w-5 h-5 text-violet-700" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                  Multi-Paper Comparison Matrix
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Select two or more papers to align objectives, algorithms, datasets,
                  benchmarks, limitations, and core contributions side by side.
                </p>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                7 structured criteria · Compact context
              </p>
            </div>

            <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-violet-700">04</span>
                  <Compass className="w-5 h-5 text-violet-700" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-slate-900">
                  Epistemic Research Gap Analysis
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">
                  Identifies common themes, underexplored topics, and missing methodologies
                  while strictly separating direct evidence cited in your papers from
                  AI-generated research hypotheses.
                </p>
              </div>
              <p className="mt-6 text-xs text-slate-500">
                Direct paper evidence vs. AI hypotheses · Page-verified observations
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              How It Works
            </h2>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="border-t-2 border-indigo-700 pt-5">
                <p className="font-mono text-xs font-semibold text-indigo-700">Step 01</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                  Upload PDF Manuscripts
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Drop academic papers into your Document Library. PDF.js extracts text page
                  by page inside your browser and preserves your files in local IndexedDB.
                </p>
              </div>
              <div className="border-t-2 border-indigo-700 pt-5">
                <p className="font-mono text-xs font-semibold text-indigo-700">Step 02</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                  Retrieve Relevant Context
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Instead of resending entire 40-page documents on every query, ResearchMind
                  scores and selects only the most relevant page passages before calling Gemini.
                </p>
              </div>
              <div className="border-t-2 border-indigo-700 pt-5">
                <p className="font-mono text-xs font-semibold text-indigo-700">Step 03</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                  Synthesize & Revisit
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Inspect grounded citations, export structured summaries to PDF, compare
                  methodologies, and revisit saved conversations anytime in Chat History.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Grounding & Optimization CTA */}
        <section id="architecture" className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900 text-white rounded-xl p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Ready to analyze your literature library?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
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

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-display font-semibold text-slate-900">
            <BookOpen className="w-4 h-4 text-indigo-700" aria-hidden="true" />
            ResearchMind
          </div>
          <p>Academic Research Paper Analyzer · Grounded Page Citations & Synthesis</p>
          <div className="flex items-center gap-5">
            <a href="#capabilities" className="hover:text-slate-900">
              Capabilities
            </a>
            <a href="#how-it-works" className="hover:text-slate-900">
              How It Works
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hover:text-slate-900 cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
