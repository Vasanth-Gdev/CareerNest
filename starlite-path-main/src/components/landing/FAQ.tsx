import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Is Career Advisor AI free to use?",
    a: "Yes. The Free plan includes the assessment, top career matches, an AI roadmap, and 20 chat messages per day. Premium unlocks unlimited usage and exports.",
  },
  {
    q: "How accurate are the career recommendations?",
    a: "Recommendations combine your quiz answers, profile, and skills. We always show a confidence score and the reasoning so you can decide what fits you best.",
  },
  {
    q: "Does the AI counselor know my profile?",
    a: "Yes — with your consent, the chatbot uses your profile, quiz results, saved careers, and roadmap to give personalized, context-aware guidance.",
  },
  {
    q: "Can I export my AI roadmap?",
    a: "Premium users can export any roadmap to PDF and share it with mentors, parents, or career counselors.",
  },
  {
    q: "Is my data safe?",
    a: "All data is encrypted in transit and stored securely. You can delete your account and all associated data at any time.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="relative py-24 px-4">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-primary-glow mb-3">
            FAQ
          </p>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
            Questions, <span className="text-gradient">answered</span>
          </h2>
        </div>

        <Accordion type="single" collapsible className="glass-strong rounded-2xl px-6">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-border/50">
              <AccordionTrigger className="text-left hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
