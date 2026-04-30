import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative px-4 pt-16 pb-10">
      <div className="mx-auto max-w-6xl glass-strong rounded-3xl p-10 shadow-card">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-primary grid place-items-center shadow-glow">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">Career Intelligence platform</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm">
              Your AI-powered guide to careers, colleges, and the skills that
              actually matter.
            </p>
          </div>
          <div>
            <div className="text-sm font-medium mb-3">Product</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#features" className="hover:text-foreground">Features</a></li>
              <li><a href="#faq" className="hover:text-foreground">FAQ</a></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-medium mb-3">Company</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground">About</a></li>
              <li><a href="#" className="hover:text-foreground">Privacy</a></li>
              <li><a href="#" className="hover:text-foreground">Terms</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-border/50 flex flex-col sm:flex-row justify-between gap-3 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()}Career Advisor platform by sasurie students.</div>
          <div>Built with care for students.</div>
        </div>
      </div>
    </footer>
  );
}
