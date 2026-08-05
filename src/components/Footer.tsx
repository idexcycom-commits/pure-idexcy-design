import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const Footer = () => {
  const { user } = useAuth();
  const isAdmin = user?.is_admin === true || user?.is_admin === 1 || user?.is_admin === "1";

  return (
    <footer className="bg-secondary border-t border-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-2xl font-serif tracking-[0.3em] text-gold-gradient mb-1">IDEXCY</h3>
            <p className="text-[9px] tracking-[0.22em] uppercase text-muted-foreground mb-4">
              Idea that exceeds the cycle
            </p>

            <p className="text-muted-foreground text-sm leading-relaxed">
              Simple. Strong. Dark Chocolate.<br />
              Sweetened with monk fruit. No refined sugar.
            </p>
          </div>

          <div>
            <h4 className="text-sm tracking-[0.15em] uppercase text-foreground mb-4">Navigate</h4>
            <div className="flex flex-col gap-3">
              <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Home</Link>
              <Link to="/product" className="text-sm text-muted-foreground hover:text-primary transition-colors">Product</Link>
              <Link to="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">About</Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm tracking-[0.15em] uppercase text-foreground mb-4">Connect</h4>
            <div className="flex flex-col gap-3">
              <a
                href="https://www.instagram.com/idexcy.co?igsh=ZjRqMGdobDhjdms1"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Instagram
              </a>
              <a
                href="mailto:idexcy.com@gmail.com?subject=IDEXCY%20Enquiry"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                idexcy.com@gmail.com
              </a>

            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground tracking-widest">
            © 2026 IDEXCY. All rights reserved.
          </p>
          {isAdmin && (
            <Link
              to="/admin"
              className="text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-primary transition-colors"
            >
              Admin
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
