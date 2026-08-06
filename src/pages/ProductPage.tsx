import flatlayPack from "@/assets/idexcy-flatlay-pack.png.asset.json";
import packFront from "@/assets/idexcy-pack-front.jpg.asset.json";
import packBack from "@/assets/idexcy-pack-back.png.asset.json";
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
  { src: flatlayPack.url, alt: "IDEXCY 90% Dark Chocolate bar beside its packaging" },
  { src: packFront.url, alt: "IDEXCY 90% Dark Chocolate with Monk Fruit — pack front" },
  { src: packBack.url, alt: "IDEXCY 90% Dark Chocolate with Monk Fruit — pack back with ingredients" },
];

const PRODUCT = {
  id: "idexcy-dark-monkfruit-90",
  name: "IDEXCY Dark Chocolate with Monk Fruit",
  price: 359,
  originalPrice: 499,
  image: packFront.url,
};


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
    <div className="flex flex-col items-center gap-6">
      <Carousel setApi={setApi} opts={{ loop: true }} className="w-full max-w-[320px]">
        <CarouselContent>
          {IMAGES.map((img) => (
            <CarouselItem key={img.src}>
              <div className="flex justify-center">
                <img
                  src={img.src}
                  alt={img.alt}
                  className="max-w-[280px] w-full object-contain"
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
            className={`h-1.5 w-6 transition-colors ${
              current === i ? "bg-primary" : "bg-primary/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const ProductPage = () => {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [zoomOpen, setZoomOpen] = useState(false);
  const [readMore, setReadMore] = useState(false);

  const handleAdd = () => {
    addItem(PRODUCT);
    toast.success("Added to cart");
    navigate("/cart");
  };

  return (
    <main className="pt-20">
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Image Carousel */}
            <ProductCarousel />


            {/* Details */}
            <div>
              <div className="divider-gold mb-8" />
              <h1 className="text-4xl md:text-5xl font-serif mb-4">
                IDEXCY 
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Dark Chocolate with Monk Fruit
              </p>

              {/* Clean Label 
              <div className="inline-flex items-center gap-2 px-4 py-2 border border-primary text-primary text-xs tracking-[0.15em] uppercase mb-8">
                <span>✦</span> Clean Label Certified
              </div>*/}

              {/* Free-from claims */}
              <div className="flex flex-wrap gap-x-8 gap-y-4 mb-10">
                {CLAIMS.map(({ label, Icon }) => (
                  <div key={label} className="flex items-center gap-3">
                    <ClaimBadge label={label} Icon={Icon} />
                    <span className="text-xs tracking-[0.1em] text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>


              {/* Ingredients */}
              <div className="mb-10">
                <h3 className="text-sm tracking-[0.15em] uppercase text-foreground mb-4">Ingredients</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Cacao nibs, cocoa butter, monk fruit extract. That's it.
                </p>
              </div>

              {/* Benefits */}
              <div className="mb-10">
                <h3 className="text-sm tracking-[0.15em] uppercase text-foreground mb-4">Benefits</h3>
                <ul className="space-y-3">
                  {[
                    "Zero refined sugar",
                    "90% cocoa content",
                    "Rich in antioxidants & flavonoids",
                    "Zero glycemic impact sweetener",
                    "No preservatives or artificial flavors",
                    "Supports heart health",
                    "Mood-enhancing natural compounds",
                  ].map((benefit) => (
                    <li key={benefit} className="flex items-center gap-3 text-muted-foreground">
                      <span className="text-primary text-xs">✦</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Read More */}
              <div className="mb-10 border-t border-primary/20 pt-6">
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
                      <h4 className="text-xs tracking-[0.15em] uppercase text-foreground mb-2">Storage</h4>
                      <p>Store below 25°C in a cool, dry place away from direct sunlight.</p>
                    </div>
                    <div>
                      <h4 className="text-xs tracking-[0.15em] uppercase text-foreground mb-2">Shelf Life</h4>
                      <p>Best consumed within 1 year of manufacture.</p>
                    </div>
                    <div>
                      <h4 className="text-xs tracking-[0.15em] uppercase text-foreground mb-2">Care</h4>
                      <p>Avoid contact with water and moisture — it will spoil the texture and fiber.</p>
                    </div>
                    
                  </div>
                )}
              </div>

              {/* Price & Discount */}
              <div className="mb-6 flex items-center gap-5">
                <div className="h-20 w-20 rounded-full bg-destructive text-destructive-foreground flex flex-col items-center justify-center animate-slow-zoom shadow-lg shadow-destructive/20">
                  <span className="text-xl font-bold font-serif leading-none">28%</span>
                  <span className="text-[10px] uppercase tracking-wider font-medium">Discount</span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">Limited Offer</p>
                  <p className="text-2xl md:text-3xl font-serif text-foreground">
                    <span className="line-through opacity-50 text-muted-foreground mr-2 text-lg">₹{PRODUCT.originalPrice}</span>
                    ₹{PRODUCT.price}
                  </p>
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={handleAdd}
                className="bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase font-body font-medium hover:opacity-90 transition-opacity w-full md:w-auto"
              >
                Add to Cart
              </button>
            </div>
          </div>

          {/* Story Section */}
          <div className="mt-32 max-w-3xl mx-auto text-center">
            <div className="divider-gold mx-auto mb-8" />
            <h2 className="text-3xl md:text-4xl font-serif mb-8">The Story of <span className="text-gold-gradient">Our Chocolate</span></h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              Every bar starts with ethically sourced cacao beans, slow-roasted to unlock deep, complex flavors. 
              We grind them in small batches, blending only with pure cocoa butter and monk fruit extract.
            </p>
            <p className="text-muted-foreground text-lg leading-relaxed">
              No shortcuts. No fillers. No compromise. Just chocolate the way it should be — 
              pure, powerful, and honest.
            </p>
          </div>
{/*
          
          <div className="mt-32 max-w-5xl mx-auto text-center">
            <div className="divider-gold mx-auto mb-8" />
            <h2 className="text-3xl md:text-4xl font-serif mb-4">The <span className="text-gold-gradient">Packaging</span></h2>
            <p className="text-muted-foreground mb-10">Click the image to zoom in.</p>
            <button
              onClick={() => setZoomOpen(true)}
              className="block w-full group cursor-zoom-in"
              aria-label="Zoom packaging image"
            >
              <img
                src={packagingImage}
                alt="IDEXCY 90% Dark Chocolate with Monk Fruit packaging — front and back"
                className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>
          </div>   */}
        </div>
      </section>
{/*
      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-[95vw] w-full p-0 bg-background border-primary/20">
          <img
            src={packagingImage}
            alt="IDEXCY packaging zoomed"
            className="w-full h-auto"
          />
        </DialogContent>
      </Dialog>*/}
    </main>
  );
};

export default ProductPage;
