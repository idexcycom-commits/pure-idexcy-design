import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

const PAGES = {
  "/monk-fruit-chocolate": {
    title: "Monk Fruit Chocolate | IDEXCY",
    description:
      "Discover IDEXCY dark chocolate sweetened with monk fruit extract, made with cacao and pure cocoa butter and no refined sugar.",
    eyebrow: "Monk Fruit Chocolate",
    heading: "Dark Chocolate Sweetened with Monk Fruit",
    intro:
      "IDEXCY brings together high-cocoa dark chocolate and monk fruit extract for a clean, simple chocolate experience without refined sugar.",
    sections: [
      ["Why Monk Fruit?", "Monk fruit extract provides sweetness while keeping the ingredient list focused. IDEXCY uses monk fruit as part of its three-ingredient chocolate recipe."],
      ["What's in IDEXCY?", "Cacao nibs, cocoa butter and monk fruit extract. No unnecessary fillers, preservatives or artificial flavors."],
    ],
    related: [
      ["90% Dark Chocolate", "/90-percent-dark-chocolate"],
      ["Sugar-Free Dark Chocolate", "/sugar-free-dark-chocolate"],
    ],
  },
  "/90-percent-dark-chocolate": {
    title: "90% Dark Chocolate | IDEXCY",
    description:
      "Explore IDEXCY 90% dark chocolate with monk fruit. High-cocoa, small-batch chocolate made in India with a simple ingredient list.",
    eyebrow: "90% Dark Chocolate",
    heading: "90% Dark Chocolate with Monk Fruit",
    intro:
      "For chocolate lovers who prefer a deeper cocoa profile, IDEXCY 90% Dark Chocolate is crafted in small batches with cacao, cocoa butter and monk fruit extract.",
    sections: [
      ["A High-Cocoa Chocolate", "The 90% cocoa content gives this bar a bold, intense dark-chocolate character. It is designed for people who enjoy a stronger cocoa taste."],
      ["Simple Ingredients", "IDEXCY keeps the recipe focused: cacao nibs, cocoa butter and monk fruit extract. No refined sugar, preservatives or artificial flavors are added."],
    ],
    related: [
      ["Monk Fruit Chocolate", "/monk-fruit-chocolate"],
      ["Sugar-Free Dark Chocolate", "/sugar-free-dark-chocolate"],
    ],
  },
  "/sugar-free-dark-chocolate": {
    title: "Sugar-Free Dark Chocolate | IDEXCY",
    description:
      "Shop IDEXCY 90% dark chocolate sweetened with monk fruit. Made in India with no refined sugar and a simple three-ingredient recipe.",
    eyebrow: "Sugar-Free Dark Chocolate",
    heading: "Dark Chocolate Without Refined Sugar",
    intro:
      "IDEXCY is made for people looking for a dark chocolate experience without refined sugar. The 90% cocoa bar is sweetened with monk fruit extract.",
    sections: [
      ["No Refined Sugar", "IDEXCY uses monk fruit extract instead of refined sugar in its chocolate recipe. Always check the product label for the most current ingredient and nutrition information."],
      ["A Clean, Focused Recipe", "The recipe is intentionally simple, using cacao nibs, cocoa butter and monk fruit extract, with no preservatives or artificial flavors."],
    ],
    related: [
      ["Monk Fruit Chocolate", "/monk-fruit-chocolate"],
      ["90% Dark Chocolate", "/90-percent-dark-chocolate"],
    ],
  },
} as const;

type PageKey = keyof typeof PAGES;

const SeoLandingPage = () => {
  const { pathname } = useLocation();
  const page = PAGES[pathname as PageKey] ?? PAGES["/monk-fruit-chocolate"];

  useEffect(() => {
    document.title = page.title;

    const setMeta = (name: string, content: string) => {
      let meta = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = name;
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    setMeta("description", page.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `https://idexcy.com${pathname}`;

    return () => {
      document.title = "90% Dark Chocolate with Monk Fruit | IDEXCY";
    };
  }, [page, pathname]);

  return (
    <main className="lg:pt-10">
      <section className="py-24 lg:py-32 px-6 bg-secondary border-b border-border">
        <div className="max-w-4xl mx-auto">
          <Link to="/" className="text-xs tracking-[0.2em] uppercase text-primary hover:opacity-70">
            IDEXCY Home
          </Link>
          <div className="divider-gold mt-8 mb-8" />
          <p className="text-xs tracking-[0.25em] uppercase text-muted-foreground mb-5">{page.eyebrow}</p>
          <h1 className="text-4xl md:text-6xl font-serif leading-tight mb-7">{page.heading}</h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl">{page.intro}</p>
          <div className="flex flex-wrap gap-4 mt-10">
            <Link to="/product" className="bg-gold-gradient text-primary-foreground px-8 py-3.5 text-xs tracking-[0.2em] uppercase hover:opacity-90">
              Shop IDEXCY Chocolate
            </Link>
            <Link to="/about" className="border border-primary text-primary px-8 py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-primary hover:text-primary-foreground">
              Our Story
            </Link>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-4xl mx-auto grid gap-14">
          {page.sections.map(([heading, body]) => (
            <article key={heading}>
              <div className="divider-gold mb-6" />
              <h2 className="text-3xl md:text-4xl font-serif mb-5">{heading}</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="py-20 px-6 bg-secondary border-y border-border">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xs tracking-[0.25em] uppercase mb-8">Explore IDEXCY</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <Link to="/product" className="p-6 border border-border bg-background hover:border-primary transition-colors">
              <span className="font-serif text-lg">90% Dark Chocolate</span>
              <span className="block text-xs text-muted-foreground mt-2">View the product</span>
            </Link>
            {page.related.map(([label, href]) => (
              <Link key={href} to={href} className="p-6 border border-border bg-background hover:border-primary transition-colors">
                <span className="font-serif text-lg">{label}</span>
                <span className="block text-xs text-muted-foreground mt-2">Learn more</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default SeoLandingPage;
