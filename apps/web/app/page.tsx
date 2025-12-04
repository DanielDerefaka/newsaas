import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, MousePointerClick, Sparkles, BarChart3, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <MousePointerClick className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">OnboardFlow</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground">
              Features
            </Link>
            <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground">
              Pricing
            </Link>
            <Link href="/sign-in">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button size="sm">
                Get Started <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-8">
          <Sparkles className="w-4 h-4" />
          AI-Powered Onboarding Guides
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 max-w-4xl mx-auto">
          Create interactive product tours in{" "}
          <span className="bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            minutes
          </span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
          Record clicks on your website, and OnboardFlow automatically generates beautiful onboarding
          guides with AI-written instructions. No coding required.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/sign-up">
            <Button size="lg" className="text-lg px-8">
              Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="text-lg px-8">
            Watch Demo
          </Button>
        </div>

        {/* Hero Image Placeholder */}
        <div className="mt-16 relative">
          <div className="bg-gradient-to-r from-primary/20 to-blue-500/20 rounded-2xl p-8 max-w-5xl mx-auto">
            <div className="bg-white rounded-xl shadow-2xl p-4 border">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
                <div className="text-center">
                  <MousePointerClick className="w-12 h-12 text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">Dashboard Preview</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-24">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
          Everything you need to onboard users
        </h2>
        <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
          Powerful features that make creating product tours effortless
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
              <MousePointerClick className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Click Recording</h3>
            <p className="text-muted-foreground">
              Install our Chrome extension, hit record, and click through your app. We capture
              every interaction automatically.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-3">AI-Generated Copy</h3>
            <p className="text-muted-foreground">
              Our AI automatically writes clear, friendly instructions for each step. Edit or
              regenerate with one click.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Analytics & Insights</h3>
            <p className="text-muted-foreground">
              Track guide completions, drop-off points, and user engagement. Know exactly where
              users get stuck.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">How it works</h2>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "1", title: "Install Extension", desc: "Add our Chrome extension in one click" },
              { step: "2", title: "Record Actions", desc: "Click through your app while recording" },
              { step: "3", title: "Edit & Customize", desc: "Polish the guide in our dashboard" },
              { step: "4", title: "Embed & Go", desc: "Add one script tag to your site" },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 py-24">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">Simple, transparent pricing</h2>
        <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
          Start free, upgrade when you need more
        </p>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="bg-white p-8 rounded-2xl border">
            <h3 className="text-xl font-semibold mb-2">Free</h3>
            <p className="text-muted-foreground mb-6">Perfect for trying out</p>
            <div className="mb-6">
              <span className="text-4xl font-bold">$0</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4 text-primary" /> 3 guides
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4 text-primary" /> Basic analytics
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4 text-primary" /> OnboardFlow branding
              </li>
            </ul>
            <Button variant="outline" className="w-full">
              Get Started
            </Button>
          </div>

          {/* Pro Plan */}
          <div className="bg-primary text-primary-foreground p-8 rounded-2xl relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">
              POPULAR
            </div>
            <h3 className="text-xl font-semibold mb-2">Pro</h3>
            <p className="text-primary-foreground/80 mb-6">For growing teams</p>
            <div className="mb-6">
              <span className="text-4xl font-bold">$29</span>
              <span className="text-primary-foreground/80">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4" /> Unlimited guides
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4" /> Full analytics
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4" /> No branding
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4" /> Priority support
              </li>
            </ul>
            <Button variant="secondary" className="w-full">
              Start Free Trial
            </Button>
          </div>

          {/* Team Plan */}
          <div className="bg-white p-8 rounded-2xl border">
            <h3 className="text-xl font-semibold mb-2">Team</h3>
            <p className="text-muted-foreground mb-6">For larger organizations</p>
            <div className="mb-6">
              <span className="text-4xl font-bold">$79</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4 text-primary" /> Everything in Pro
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4 text-primary" /> 5 team members
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4 text-primary" /> Custom branding
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Zap className="w-4 h-4 text-primary" /> API access
              </li>
            </ul>
            <Button variant="outline" className="w-full">
              Contact Sales
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to improve your onboarding?
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Join thousands of companies using OnboardFlow to convert more users
          </p>
          <Link href="/sign-up">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                <MousePointerClick className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold">OnboardFlow</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 OnboardFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
