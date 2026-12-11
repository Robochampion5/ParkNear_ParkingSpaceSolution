export default function LegalPage({ title, updated, sections, children }: { title: string; updated: string; sections: [string, string][]; children?: React.ReactNode }) {
  return (
    <article className="max-w-2xl mx-auto space-y-5">
      <h1 className="text-3xl font-bold text-foreground">{title}</h1>
      <p className="text-sm text-muted-foreground">Last updated: {updated}. Demo product: no real payments are processed.</p>
      {sections.map(([heading, body]) => (
        <section key={heading} className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground">{heading}</h2>
          <p className="text-sm text-foreground/80 leading-relaxed">{body}</p>
        </section>
      ))}
      {children}
    </article>
  );
}
