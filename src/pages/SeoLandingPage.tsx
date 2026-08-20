import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

const PAGES = {
  "/monk-fruit-chocolate": {
    title: "Monk Fruit Chocolate | IDEXCY",
    description: "Discover IDEXCY monk fruit chocolate: 90% dark chocolate sweetened with monk fruit extract, made with cacao and cocoa butter without refined sugar.",
    eyebrow: "Monk Fruit Chocolate",
    heading: "Monk Fruit Chocolate",
    intro: "IDEXCY 90% dark chocolate is sweetened with monk fruit extract for a bold cocoa experience without refined sugar. Discover what's in our three-ingredient chocolate and why monk fruit is part of the recipe.",
    sections: [
      ["What Is Monk Fruit Chocolate?", "Monk fruit chocolate uses monk fruit extract as the sweetening ingredient instead of refined sugar. IDEXCY combines monk fruit extract with cacao and cocoa butter in its 90% dark chocolate."],
      ["Why IDEXCY Uses Monk Fruit", "We wanted the sweetness to complement the deep cocoa character without making refined sugar the centerpiece of the recipe. The result is a dark chocolate with a focused, simple ingredient list."],
      ["Three Ingredients", "IDEXCY is made with cacao nibs, cocoa butter and monk fruit extract. The product label is the best source for the latest ingredient and nutrition information."],
    ],
    related: [["90% Dark Chocolate", "/90-percent-dark-chocolate"], ["Sugar Free Chocolate", "/sugar-free-dark-chocolate"]],
  },
  "/90-percent-dark-chocolate": {
    title: "90% Dark Chocolate | IDEXCY",
    description: "Explore IDEXCY 90% dark chocolate with monk fruit. High-cocoa chocolate made in India with cacao, cocoa butter and monk fruit extract.",
    eyebrow: "90% Dark Chocolate",
    heading: "90% Dark Chocolate",
    intro: "IDEXCY 90% Dark Chocolate delivers a deep, intense cocoa profile with a simple three-ingredient recipe. It is sweetened with monk fruit extract and made in India.",
    sections: [
      ["What Does 90% Dark Chocolate Mean?", "90% dark chocolate has a very high cocoa content, giving it a pronounced cocoa flavor and a less sweet character than conventional chocolate. IDEXCY pairs its high-cocoa profile with monk fruit extract."],
      ["IDEXCY 90% Dark Chocolate", "Our bar is crafted in small batches using cacao, cocoa butter and monk fruit extract. It is designed for people who enjoy a bold, high-cocoa dark chocolate experience."],
      ["A Simple Ingredient List", "Cacao nibs, cocoa butter and monk fruit extract. No refined sugar, preservatives or artificial flavors are added to the recipe described on this site. Check the package for current product information."],
    ],
    related: [["Monk Fruit Chocolate", "/monk-fruit-chocolate"], ["Sugar Free Chocolate", "/sugar-free-dark-chocolate"]],
  },
  "/sugar-free-dark-chocolate": {
    title: "Sugar Free Chocolate | IDEXCY",
    description: "Discover IDEXCY sugar free chocolate: 90% dark chocolate sweetened with monk fruit and made without refined sugar.",
    eyebrow: "Sugar Free Chocolate",
    heading: "Sugar Free Chocolate with Monk Fruit",
    intro: "Looking for sugar free chocolate? IDEXCY 90% dark chocolate is sweetened with monk fruit extract and made without refined sugar, using cacao, cocoa butter and monk fruit extract.",
    sections: [
      ["What Does Sugar Free Mean Here?", "IDEXCY's recipe uses monk fruit extract instead of refined sugar. For the most current nutrition and ingredient details, always refer to the product packaging."],
      ["Sugar Free Dark Chocolate", "The 90% cocoa content gives IDEXCY a rich, intense dark-chocolate character while monk fruit extract provides the sweetening component."],
      ["Simple Ingredients", "The recipe is intentionally focused on cacao nibs, cocoa butter and monk fruit extract, with no refined sugar, preservatives or artificial flavors added to the recipe described on this site."],
    ],
    related: [["Monk Fruit Chocolate", "/monk-fruit-chocolate"], ["90% Dark Chocolate", "/90-percent-dark-chocolate"]],
  },
} as const;

type PageKey = keyof typeof PAGES;

const SeoLandingPage = () => {
  const { pathname } = useLocation();
  const page = PAGES[pathname as PageKey] ?? PAGES["/monk-fruit-chocolate"];

  useEffect(() => {
    document.title = page.title;
    const setMeta = (name: string, content: string) => { let meta = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`); if (!meta) { meta = document.createElement("meta"); meta.name = name; document.head.appendChild(meta); } meta.content = content; };
    setMeta("description", page.description); setMeta("twitter:title", page.title); setMeta("twitter:description", page.description);
    const setProperty = (property: string, content: string) => { let meta = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`); if (!meta) { meta = document.createElement("meta"); meta.setAttribute("property", property); document.head.appendChild(meta); } meta.content = content; };
    setProperty("og:title", page.title); setProperty("og:description", page.description); setProperty("og:url", `https://idexcy.com${pathname}`); setProperty("og:image", "https://idexcy.com/og-image.png");
    let twitterImage = document.head.querySelector<HTMLMetaElement>('meta[name="twitter:image"]'); if (!twitterImage) { twitterImage = document.createElement("meta"); twitterImage.name = "twitter:image"; document.head.appendChild(twitterImage); } twitterImage.content = "https://idexcy.com/og-image.png";
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]'); if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); } canonical.href = `https://idexcy.com${pathname}`;
    return () => { document.title = "90% Dark Chocolate with Monk Fruit | IDEXCY"; };
  }, [page, pathname]);

  return <main className="lg:pt-10">
    <section className="py-24 lg:py-32 px-6 bg-secondary border-b border-border"><div className="max-w-4xl mx-auto"><Link to="/" className="text-xs tracking-[0.2em] uppercase text-primary hover:opacity-70">IDEXCY Home</Link><div className="divider-gold mt-8 mb-8" /><p className="text-xs tracking-[0.25em] uppercase text-muted-foreground mb-5">{page.eyebrow}</p><h1 className="text-4xl md:text-6xl font-serif leading-tight mb-7">{page.heading}</h1><p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl">{page.intro}</p><div className="flex flex-wrap gap-4 mt-10"><Link to="/product" className="bg-gold-gradient text-primary-foreground px-8 py-3.5 text-xs tracking-[0.2em] uppercase hover:opacity-90">Shop 90% Dark Chocolate</Link><Link to="/about" className="border border-primary text-primary px-8 py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-primary hover:text-primary-foreground">Our Story</Link></div></div></section>
    <section className="py-24 lg:py-32 px-6"><div className="max-w-4xl mx-auto grid gap-14">{page.sections.map(([heading, body]) => <article key={heading}><div className="divider-gold mb-6" /><h2 className="text-3xl md:text-4xl font-serif mb-5">{heading}</h2><p className="text-lg text-muted-foreground leading-relaxed">{body}</p></article>)}</div></section>
    <section className="py-20 px-6 bg-secondary border-y border-border"><div className="max-w-4xl mx-auto"><h2 className="text-xs tracking-[0.25em] uppercase mb-4">Explore IDEXCY Chocolate</h2><p className="text-sm text-muted-foreground mb-8 max-w-2xl">Learn about each part of the IDEXCY chocolate range, then visit the product page to shop the 90% dark chocolate bar.</p><div className="grid md:grid-cols-3 gap-4"><Link to="/product" className="p-6 border border-border bg-background hover:border-primary transition-colors"><span className="font-serif text-lg">Shop 90% Dark Chocolate</span><span className="block text-xs text-muted-foreground mt-2">View the product</span></Link>{page.related.map(([label, href]) => <Link key={href} to={href} className="p-6 border border-border bg-background hover:border-primary transition-colors"><span className="font-serif text-lg">{label}</span><span className="block text-xs text-muted-foreground mt-2">Learn more</span></Link>)}</div></div></section>
  </main>;
};
export default SeoLandingPage;
