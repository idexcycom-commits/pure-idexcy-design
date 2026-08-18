import flatlayPack from "@/assets/idexcy-flatlay-pack.jpg";
import packFront from "@/assets/idexcy-pack-front.jpg";
import packBack from "@/assets/idexcy-pack-back.jpg";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import ClaimBadge, { CLAIMS } from "@/components/ClaimBadge";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

const IMAGES = [
  { src: packFront, alt: "IDEXCY 90% Dark Chocolate with Monk Fruit — pack front" },
  { src: packBack, alt: "IDEXCY 90% Dark Chocolate with Monk Fruit — pack back with ingredients" },
];

const PRODUCT = {
  id: "idexcy-dark-monkfruit-90",
  name: "IDEXCY Dark Chocolate with Monk Fruit",
  price: 359,
  originalPrice: 499,
  image: packFront,
};

const BENEFITS = [
  "Zero refined sugar",
  "90% cocoa content",
  "Rich in antioxidants & flavonoids",
  "Zero glycemic impact sweetener",
  "No preservatives or artificial flavors",
  "Supports heart health",
  "Mood-enhancing natural compounds",
];

const DiscountBadge = ({ className = "" }: { className?: string }) => (
  <div
    data-nosnippet
    aria-label="28% discount"
    className={`h-20 w-20 rounded-full bg-destructive text-destructive-foreground flex flex-col items-center justify-center animate-slow-zoom shadow-lg shadow-destructive/20 ${className}`}
  >
    <span  data-nosnippet
  aria-label="28% discount"  className="text-xl font-bold font-serif leading-none">28%</span>
    <span className="text-[10px] uppercase tracking-wider font-medium">Discount</span>
  </div>
);

const ProductCarousel = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
    const interval = setInterval(() => api.scrollNext(), 3500);
    return () => clearInterval(interval);
  }, [api]);

  return (
    <div className="relative flex flex-col items-center gap-6 bg-card border border-border/60 px-6 py-10">
      <DiscountBadge className="absolute -top-6 -right-4 z-10 md:-top-8 md:-right-8" />

      <Carousel setApi={setApi} opts={{ loop: true }} className="w-full max-w-[340px]">
        <CarouselContent>
          {IMAGES.map((img) => (
            <CarouselItem key={img.src}>
              <div className="flex justify-center">
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="max-w-[300px] w-full object-contain"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="border-primary/40 text-primary" />
        <CarouselNext className="border-primary/40 text-primary" />
      </Carousel>

      <div className="flex gap-2">
        {IMAGES.map((_, i) => (
          <button
            key={i}
            onClick={() => api?.scrollTo(i)}
            aria-label={`Go to image ${i + 1}`}
            className={`h-1.5 w-6 transition-colors ${current === i ? "bg-primary" : "bg-primary/30"}`}
          />
        ))}
      </div>
    </div>
  );
};

const ProductPage = () => {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [readMore, setReadMore] = useState(false);

  useEffect(() => {
    const title = "IDEXCY 90% Dark Chocolate with Monk Fruit | Sugar-Free";
    const description =
      "Shop IDEXCY 90% dark chocolate sweetened with monk fruit. No refined sugar, no palm oil, and no preservatives. Premium small-batch chocolate made in India.";
    const canonicalUrl = "https://idexcy.com/product";

    document.title = title;

    const setMeta = (selector: string, attribute: "name" | "property", value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, selector.match(/=[\"']([^\"']+)[\"']/)?.[1] ?? "");
        document.head.appendChild(element);
      }
      element.setAttribute("content", value);
    };

    setMeta('meta[name="description"]', "name", description);
    setMeta('meta[property="og:title"]', "property", title);
    setMeta('meta[property="og:description"]', "property", description);
    setMeta('meta[property="og:url"]', "property", canonicalUrl);
    setMeta('meta[name="twitter:title"]', "name", title);
    setMeta('meta[name="twitter:description"]', "name", description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    return () => {
      document.title = "90% Dark Chocolate with Monk Fruit | IDEXCY";
      const homeDescription =
        "IDEXCY 90% dark chocolate sweetened with monk fruit. No refined sugar, no palm oil, clean label. Small-batch, made in India — shipping across Kolkata & West Bengal.";
      setMeta('meta[name="description"]', "name", homeDescription);
      setMeta('meta[property="og:title"]', "property", "90% Dark Chocolate with Monk Fruit | IDEXCY");
      setMeta('meta[property="og:description"]', "property", "Sugar-free 90% dark chocolate sweetened with monk fruit. Clean label, small-batch, made in India.");
      setMeta('meta[property="og:url"]', "property", "https://idexcy.com/");
      setMeta('meta[name="twitter:title"]', "name", "90% Dark Chocolate with Monk Fruit | IDEXCY");
      setMeta('meta[name="twitter:description"]', "name", "Sugar-free 90% dark chocolate with monk fruit. Clean label. Made in India.");
      if (canonical) canonical.href = "https://idexcy.com/";
    };
  }, []);

  const handleAdd = () => {
    addItem(PRODUCT);
    toast.success("Added to cart");
    navigate("/cart");
  };

  return (
    <main className="lg:pt-10 ">
      <section className="py-20 lg:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 items-start">
            {/* Image */}
            <div className="lg:sticky lg:top-28">
              <ProductCarousel />
            </div>

            {/* Details */}
            <div>
              <div className="divider-gold mb-8" />
              <h1 className="text-4xl md:text-5xl font-serif mb-3">IDEXCY</h1>
              <p className="text-xl text-muted-foreground mb-8">
                90% Dark Chocolate with Monk Fruit
              </p>

              {/* Price */}
              <div className="mb-8 pb-8 border-b border-border">
                <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] mb-2">
                  Limited Offer
                </p>
                <p className="text-3xl md:text-4xl font-serif text-foreground">
                  ₹{PRODUCT.price}
                  <span className="line-through opacity-50 text-muted-foreground ml-3 text-lg">
                    ₹{PRODUCT.originalPrice}
                  </span>
                </p>
              </div>

              {/* CTA */}
              <button
                onClick={handleAdd}
                className="bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase font-body font-medium hover:opacity-90 transition-opacity w-full md:w-auto mb-10"
              >
                Add to Cart
              </button>

              {/* Free-from claims */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 mb-10">
                {CLAIMS.map(({ label, Icon }) => (
                  <div key={label} className="flex items-center gap-3">
                    <ClaimBadge label={label} Icon={Icon} />
                    <span className="text-xs tracking-[0.1em] text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>

              {/* Ingredients */}
              <div className="mb-10">
                <h2 className="text-sm tracking-[0.15em] uppercase text-foreground mb-3">
                  Ingredients
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  Cacao nibs, cocoa butter, monk fruit extract. That's it.
                </p>
              </div>

              {/* Benefits */}
              <div className="mb-10">
                <h2 className="text-sm tracking-[0.15em] uppercase text-foreground mb-4">
                  Benefits
                </h2>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
                  {BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3 text-muted-foreground">
                      <span className="text-primary text-xs mt-1">✦</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Read More */}
              <div className="border-t border-border pt-6">
                <button
                  onClick={() => setReadMore((v) => !v)}
                  className="flex items-center gap-2 text-sm tracking-[0.15em] uppercase text-primary hover:opacity-80 transition-opacity"
                  aria-expanded={readMore}
                >
                  Read More
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${readMore ? "rotate-180" : ""}`}
                  />
                </button>
                {readMore && (
                  <div className="mt-6 space-y-4 text-muted-foreground leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300">
                    <div>
                      <h3 className="text-xs tracking-[0.15em] uppercase text-foreground mb-2">
                        Storage
                      </h3>
                      <p>Store below 25°C in a cool, dry place away from direct sunlight.</p>
                    </div>
                    <div>
                      <h3 className="text-xs tracking-[0.15em] uppercase text-foreground mb-2">
                        Shelf Life
                      </h3>
                      <p>Best consumed within 1 year of manufacture.</p>
                    </div>
                    <div>
                      <h3 className="text-xs tracking-[0.15em] uppercase text-foreground mb-2">
                        Care
                      </h3>
                      <p>Avoid contact with water and moisture — it will spoil the texture and fiber.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Story Section */}
          <div className="mt-28 max-w-3xl mx-auto text-center">
            <div className="divider-gold mx-auto mb-8" />
            <h2 className="text-3xl md:text-4xl font-serif mb-8">
              The Story of <span className="text-gold-gradient">Our Chocolate</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              Every bar starts with ethically sourced cacao beans, slow-roasted to unlock deep,
              complex flavors. We grind them in small batches, blending only with pure cocoa butter
              and monk fruit extract.
            </p>
            <p className="text-muted-foreground text-lg leading-relaxed">
              No shortcuts. No fillers. No compromise. Just chocolate the way it should be — pure,
              powerful, and honest.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProductPage;
