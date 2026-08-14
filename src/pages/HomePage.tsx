import { Link } from "react-router-dom";
import heroBar from "@/assets/hero-bar.png";
import heroMobile from "@/assets/hero-mobile.jpg";
import cacaoPod from "@/assets/cacao-pod-hands.png";
import cacaoBeans from "@/assets/cacao-beans.jpg";
import cacaoButter from "@/assets/cacao-butter.jpg";
import monkFruit from "@/assets/monk-fruit.jpg";
import fruit from "@/assets/logo/icons8-fruit-50(brown).png";
import leaf from "@/assets/logo/icons8-leaf-30(brown).png";
import mission from "@/assets/logo/icons8-mission-50 (brown).png";
import tree from "@/assets/logo/icons8-tree-48 (brown).png";
import earth from "@/assets/logo/icons8-earth-50 (brown).png";
import sustainable from "@/assets/logo/icons8-recycling-64(brown).png";
import clean from "@/assets/logo/icons8-plant-48 (brown).png";
import eye from "@/assets/logo/icons8-vision-50(brown).png";
import barFlatlay from "@/assets/idexcy-bar-flatlay.png.asset.json";
import ClaimBadge, { CLAIMS } from "@/components/ClaimBadge";
import { Icon } from "@radix-ui/react-select";
import { icons } from "lucide-react";


const ingredients = [
  {
    img: cacaoBeans,
    name: "Real Cacao",
    desc: "Single-origin Indian cacao, rich in antioxidants and crafted for true taste.",
  },
  {
    img: cacaoButter,
    name: "Pure Cacao Butter",
    desc: "The purest form of fat, extracted from cacao beans. No oils. No shortcuts.",
  },
  {
    img: monkFruit,
    name: "Monk Fruit Extract",
    desc: "A natural sweetener that doesn't spike your blood sugar.",
  },
];

const HomePage = () => {
  return (
    <main className="-mt-10 md:mt-0 lg:pt-20 ">
      {/* Hero — mobile */}
      <section className="md:hidden relative overflow-hidden bg-secondary">
        <img
          src={heroMobile}
          alt="IDEXCY 90% dark chocolate bar with cacao pod, beans and monk fruit"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent from-30% via-chocolate/90 via-62% to-chocolate" />
        <div className="relative z-10 px-6 pt-[105vw] pb-12 text-center">
          <p className="text-[10px] tracking-[0.28em] uppercase text-cream/80 mb-3">
            Idea that exceeds the cycle
          </p>
          <h1 className="text-4xl font-serif text-cream leading-[1.1] mb-5">
            Crafted with Purpose.
          </h1>
          <p className="text-sm leading-relaxed text-cream/85 mb-6">
            We go beyond the cycle of compromise.
            <br />
            Real ingredients. Real impact.
            <br />
            Better for you. Better for the world.
          </p>
          <p className="text-sm text-cream/90 mb-8 flex items-center justify-center gap-2">
            <img src={fruit} width={26} height={26} alt="" className="inline-block object-contain" />
            <span>Sweetened with pure monk fruit extract.</span>
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to="/product"
              className="bg-gold-gradient text-primary-foreground py-4 text-xs tracking-[0.25em] uppercase"
            >
              Shop Now
            </Link>
            <Link
              to="/about"
              className="border border-cream/60 text-cream py-4 text-xs tracking-[0.25em] uppercase"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Hero — desktop */}
      <section className="relative min-h-[86vh] hidden md:flex items-center overflow-hidden bg-secondary">
        <img
          src={heroBar}
          alt="IDEXCY 90% dark chocolate bar with cacao pod and monk fruit"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        {/* bg-gradient-to-r */}
        <div className="absolute inset-0 from-background to-transparent bg-background/70 md:bg-background/0" />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-12 py-24">
          <div className="max-w-xl animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-serif leading-[1.1] mb-5">
              Crafted with
              <br />
              <em className="text-gold-gradient not-italic md:italic">Purpose.</em>
            </h1>
            <p className="text-xl md:text-2xl font-serif text-muted-foreground mb-8">
              Idea that exceeds the cycle.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground mb-6">
              We go beyond the cycle of compromise.
              <br />
              Real ingredients. Real impact.
              <br />
              Better for you. Better for the world.
            </p>
            <p className="text-sm text-foreground mb-10 flex items-start gap-3">
              <span className="text-accent text-lg leading-none">
               <img 
      src={fruit} 
   width={50}
      height={50}
      className={`inline-block object-contain `}
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    />
              </span>
              <span>
                Sweetened with
                <br />
                pure monk fruit extract.
              </span>
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/product"
                className="bg-gold-gradient text-primary-foreground px-9 py-3.5 text-xs tracking-[0.2em] uppercase hover:opacity-90 transition-opacity"
              >
                Shop Now
              </Link>
              <Link
                to="/about"
                className="border border-primary text-primary px-9 py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* Claim strip — mobile */}
      <section className="md:hidden border-b border-border bg-background">
        <p className="px-4 py-4 text-center text-[11px] tracking-[0.08em] text-muted-foreground">
          {CLAIMS.map(({ label }) => label).join("  •  ")}
        </p>
      </section>

      {/* Claim strip — desktop */}
      <section className="hidden md:block border-y border-border bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6 flex flex-wrap items-center gap-x-12 gap-y-4">
          {CLAIMS.map(({ label, Icon }) => (
            <div key={label} className="flex items-center gap-3">
              <ClaimBadge label={label} Icon={Icon} />
              <span className="text-xs tracking-[0.1em] text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Story / Mission / Vision */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-border">
        <div className="relative min-h-[340px]">
          <img
            src={cacaoPod}
            alt="Hands holding a cacao pod filled with beans"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-background/70 lg:w-[40%] md:bg-background/0"  />
          <div className="relative z-10 p-10 lg:p-12 lg:w-[40%] text-left">
            <span className="text-accent text-xl">  <img 
      src={leaf} 
     width={30}
                height={30}
      className={`inline-block object-contain `}
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    /></span>
            <h2 className="text-2xl font-serif mt-6 mb-4 tracking-[0.05em]">Our Story</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              IDEXCY was born from a simple belief — chocolate should be honest. So we crafted a
              bar with just three real ingredients, nothing unnecessary. Because what you eat
              matters. Always.
            </p>
            <Link to="/about" className="text-xs tracking-[0.2em] uppercase text-primary hover:opacity-70 transition-opacity">
              Read More →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2">
          {[
            {
              title: "Our Mission",
              icons: mission,
              body: "To create clean, honest chocolate that fuels modern lifestyles and respects the planet.",
            },
            {
              title: "Our Vision",
              icons: eye,
              body: "A world where better ingredients lead to better choices, breaking the cycle of compromise.",
            },
          ].map((item) => (
            <div key={item.title} className="p-10 lg:p-12 border-t lg:border-t-0 lg:border-l border-border bg-background">
              <span className="text-accent text-xl"> <img
                src={item.icons}
                width={30}
                height={30}
                className="inline-block object-contain"
                style={{ display: 'inline-block', verticalAlign: 'middle' }}
              /></span>
              <h2 className="text-2xl font-serif mt-6 mb-4 tracking-[0.05em]">{item.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">{item.body}</p>
              <Link to="/about" className="text-xs tracking-[0.2em] uppercase text-primary hover:opacity-70 transition-opacity">
                Read More →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* What goes in / what doesn't */}
      <section className="bg-secondary py-20 lg:py-28 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-14 lg:gap-20">
          <div>
            <h2 className="text-xs tracking-[0.25em] uppercase text-center lg:text-left mb-10">
              What Goes Into IDEXCY
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {ingredients.map((i) => (
                <div key={i.name}>
                  <img
                    src={i.img}
                    alt={i.name}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover mb-5"
                  />
                  <h3 className="text-sm font-medium mb-2">{i.name}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{i.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:border-l lg:pl-16 border-border">
            <h2 className="text-xs tracking-[0.25em] uppercase text-center mb-10">What Doesn't</h2>
            <div className="grid grid-cols-2 gap-y-10 gap-x-6">
              {CLAIMS.map(({ label, Icon }) => (
                <div key={label} className="flex flex-col items-center text-center gap-3">
                  <ClaimBadge label={label} Icon={Icon} size="lg" />
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
              ))}

            </div>
            <p className="text-xs text-muted-foreground text-center leading-relaxed mt-12">
              That's not a marketing claim. That's the ingredient label.
              <br />
              IDEXCY — the only chocolate with nothing to hide.
            </p>
          </div>
        </div>
      </section>

      {/* Our chocolate 
      <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-border">
        <div className="p-10 lg:p-14 bg-background">
          <h2 className="text-xl font-serif tracking-[0.08em] mb-4">Our Chocolate</h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-8">
            Crafted for those who read labels and choose better.
          </p>
          <Link
            to="/product"
            className="inline-block bg-gold-gradient text-primary-foreground px-8 py-3 text-xs tracking-[0.2em] uppercase hover:opacity-90 transition-opacity"
          >
            Shop All
          </Link>
        </div>

        <div className="p-10 lg:p-14 bg-secondary border-y lg:border-y-0 lg:border-l border-border">
          <Link to="/product" className="block mb-6 overflow-hidden">
            <img
              src={barFlatlay.url}
              alt="IDEXCY 90% dark chocolate bar with monk fruit packaging and cacao beans"
              loading="lazy"
              className="w-full aspect-[4/3] object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </Link>
          <p className="font-serif text-lg mb-1">90% Dark Chocolate</p>
          <p className="text-xs text-muted-foreground mb-4">Sweetened with Monk Fruit</p>
          <p className="text-2xl font-serif mb-1">₹359</p>
          <p className="text-xs text-muted-foreground mb-6">70 g</p>
          <Link to="/product" className="text-xs tracking-[0.2em] uppercase text-primary hover:opacity-70 transition-opacity">
            View Product →
          </Link>
        </div>
      </section>
*/}

      {/* Impact */}
      <section className="bg-background grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] items-center">
        <div className="p-10 lg:p-14">
          <h2 className="text-xl font-serif tracking-[0.08em] mb-4">Our Impact</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We're not just making chocolate.
            <br />
            We're creating a positive cycle.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 p-10 lg:p-14 lg:border-l border-border">
          {[
            {
            title: "Supporting Indian Cacao Farmers",
            icons: tree
          }, 
          {
            title: "Sustainable & Ethical Practices",
            icons: sustainable
          }, {
            title: "Clean Ingredients, Better Health",
            icons: clean
          }, {
            title: "Thoughtful Choices, Stronger Planet",
            icons: earth
          }
          ].map((t) => (
            <div key={t.title} className="flex flex-col items-center text-center gap-3">
              <span className="text-accent text-2xl"><img 
      src={t.icons} 
   width={50}
      height={50}
      className={`inline-block object-contain `}
      style={{ display: 'inline-block' }}
    /></span>
              <span className="text-xs text-muted-foreground leading-relaxed">{t.title}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default HomePage;
