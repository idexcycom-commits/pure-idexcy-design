const ReturnPolicyPage = () => {
  return (
    <main className="lg:pt-10">
      {/* Hero */}
      <section className="relative py-32 lg:py-40 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-secondary" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <div className="divider-gold mx-auto mb-8" />
          <h1 className="text-4xl md:text-6xl font-serif mb-6">
            Return <span className="text-gold-gradient">Policy</span>
          </h1>
          <p className="text-xl text-muted-foreground italic font-serif">
            Simple. Clear. Final.
          </p>
        </div>
      </section>

      {/* Policy */}
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif mb-8">
            No <span className="text-gold-gradient">Returns</span> After Delivery
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            At IDEXCY, we take quality seriously. Every bar is inspected, packed, and sealed before it leaves us.
          </p>
          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            For hygiene and food-safety reasons, we do not accept returns once the package has been received and opened.
          </p>
          <p className="text-muted-foreground text-lg leading-relaxed mb-10">
            If your order arrives damaged or incorrect, contact us within 24 hours of delivery with photos. We will review and resolve it directly.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              "No returns after opening",
              "Report damage within 24 hours",
              "Photos required for review",
              "Refunds only for verified issues",
            ].map((item) => (
              <div key={item} className="flex items-center gap-4 p-5 border border-border bg-card">
                <span className="text-primary">✦</span>
                <p className="text-foreground text-sm">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 pt-8 border-t border-border">
            <p className="text-muted-foreground text-sm leading-relaxed">
              Questions? Reach out at{" "}
              <a
                href="mailto:idexcy.com@gmail.com?subject=IDEXCY%20Return%20Enquiry"
                className="text-primary hover:underline"
              >
                idexcy.com@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ReturnPolicyPage;
