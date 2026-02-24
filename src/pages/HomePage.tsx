import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-chocolate.jpg";

const HomePage = () => {
  return (
    <main className="pt-20">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-background/70" />
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto animate-fade-in">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold leading-tight mb-6">
            Simple. Strong.<br />
            <span className="text-gold-gradient">Dark Chocolate.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 font-body tracking-wide">
            75% Dark Chocolate with Monk Fruit. No refined sugar.
          </p>
          <Link
            to="/product"
            className="inline-block bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase font-body font-medium hover:opacity-90 transition-opacity"
          >
            Shop Now
          </Link>
        </div>
      </section>

      {/* Why Monk Fruit */}
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="divider-gold mx-auto mb-8" />
          <h2 className="text-3xl md:text-5xl font-serif mb-8">Why <span className="text-gold-gradient">Monk Fruit</span></h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto">
            Monk fruit is a natural sweetener with zero glycemic impact. No aftertaste. No chemicals. 
            Just clean sweetness from a fruit used for centuries. We chose it because your body deserves better than refined sugar.
          </p>
        </div>
      </section>

      {/* Why Dark Chocolate */}
      <section className="py-24 lg:py-32 px-6 bg-secondary">
        <div className="max-w-4xl mx-auto text-center">
          <div className="divider-gold mx-auto mb-8" />
          <h2 className="text-3xl md:text-5xl font-serif mb-8">Why <span className="text-gold-gradient">Dark Chocolate</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            {[
              { title: "Antioxidants", desc: "Loaded with flavonoids that protect your cells." },
              { title: "Heart Health", desc: "Supports healthy blood pressure and circulation." },
              { title: "Mood Boost", desc: "Natural compounds that elevate your state of mind." },
            ].map((item) => (
              <div key={item.title} className="p-8 border border-border bg-card">
                <h3 className="text-xl font-serif text-primary mb-3">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Promise */}
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="divider-gold mx-auto mb-8" />
          <h2 className="text-3xl md:text-5xl font-serif mb-8">Our <span className="text-gold-gradient">Promise</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 text-left">
            {[
              "No refined sugar. Ever.",
              "No preservatives or artificial flavors.",
              "Small-batch crafted for quality.",
              "Only clean, traceable ingredients.",
            ].map((promise) => (
              <div key={promise} className="flex items-start gap-4 p-6 border border-border bg-card">
                <span className="text-primary text-lg mt-0.5">✦</span>
                <p className="text-foreground">{promise}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Products */}
      <section className="py-24 lg:py-32 px-6 bg-secondary">
        <div className="max-w-4xl mx-auto text-center">
          <div className="divider-gold mx-auto mb-8" />
          <h2 className="text-3xl md:text-5xl font-serif mb-8">Coming <span className="text-gold-gradient">Soon</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            {[
              { name: "85% Ultra Dark", note: "For the purists." },
              { name: "Almond & Sea Salt", note: "Crunchy. Bold." },
              { name: "Espresso Infused", note: "Chocolate meets coffee." },
            ].map((product) => (
              <div key={product.name} className="p-8 border border-border bg-card">
                <h3 className="text-lg font-serif text-primary mb-2">{product.name}</h3>
                <p className="text-muted-foreground text-sm">{product.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="divider-gold mx-auto mb-8" />
          <h2 className="text-3xl md:text-5xl font-serif mb-8">About <span className="text-gold-gradient">IDEXCY</span></h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-10">
            IDEXCY stands for <em className="text-foreground">Ideal That Exceeds the Cycle</em>. 
            We believe real indulgence doesn't need compromise. Premium dark chocolate, clean ingredients, no shortcuts.
          </p>
          <Link
            to="/about"
            className="inline-block border border-primary text-primary px-8 py-3 text-sm tracking-[0.15em] uppercase font-body hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            Learn More
          </Link>
        </div>
      </section>
    </main>
  );
};

export default HomePage;
