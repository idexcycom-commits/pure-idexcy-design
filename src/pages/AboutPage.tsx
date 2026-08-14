import aboutImage from "@/assets/about-chocolate.jpg";

const AboutPage = () => {
  return (
    <main className="lg:pt-10">
      {/* Hero */}
      <section className="relative py-32 lg:py-40 px-6 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${aboutImage})` }}
        />
        <div className="absolute inset-0 bg-background/80" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <div className="divider-gold mx-auto mb-8" />
          <h1 className="text-4xl md:text-6xl font-serif mb-6">
            About <span className="text-gold-gradient">IDEXCY</span>
          </h1>
          <p className="text-xl text-muted-foreground italic font-serif">
            Ideal That Exceeds the Cycle
          </p>
        </div>
      </section>

      {/* Meaning */}
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif mb-8">
            The <span className="text-gold-gradient">Meaning</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            IDEXCY stands for <em className="text-foreground font-medium">Ideal That Exceeds the Cycle</em>. 
            It's a philosophy. The cycle of processed food, artificial sweeteners, and empty promises — we break it.
          </p>
          <p className="text-muted-foreground text-lg leading-relaxed">
            We believe premium chocolate shouldn't come with a list of ingredients you can't pronounce. 
            Simple. Clean. Honest. That's the ideal we exceed for.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24 lg:py-32 px-6 bg-secondary">
        <div className="max-w-3xl mx-auto">
          <div className="divider-gold mb-8" />
          <h2 className="text-3xl md:text-4xl font-serif mb-8">
            Our <span className="text-gold-gradient">Mission</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            To create the finest dark chocolate using only clean, traceable ingredients. 
            No refined sugar. No preservatives. No artificial anything.
          </p>
          <p className="text-muted-foreground text-lg leading-relaxed">
            We want you to enjoy chocolate without guilt, without compromise, and without fine print.
          </p>
        </div>
      </section>

      {/* Quality */}
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="divider-gold mb-8" />
          <h2 className="text-3xl md:text-4xl font-serif mb-8">
            Small-Batch <span className="text-gold-gradient">Quality</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            Every batch is crafted with precision. We don't mass-produce. We don't rush. 
            Each bar is made in small quantities to ensure consistency, flavor depth, and quality you can taste.
          </p>
        </div>
      </section>

      {/* No Chemicals */}
      <section className="py-24 lg:py-32 px-6 bg-secondary">
        <div className="max-w-3xl mx-auto">
          <div className="divider-gold mb-8" />
          <h2 className="text-3xl md:text-4xl font-serif mb-8">
            No <span className="text-gold-gradient">Chemicals</span> Policy
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              "No artificial sweeteners",
              "No preservatives",
              "No emulsifiers",
              "No refined sugar",
              "No artificial flavors",
              "No soy lecithin",
            ].map((item) => (
              <div key={item} className="flex items-center gap-4 p-5 border border-border bg-card">
                <span className="text-primary">✦</span>
                <p className="text-foreground text-sm">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
