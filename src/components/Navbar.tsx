import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { Home, Package, Info, Mail, User as UserIcon, LogIn, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import CartIcon from "./CartIcon";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  const links = [
    { to: "/", label: "Home", Icon: Home },
    { to: "/product", label: "Product", Icon: Package },
    { to: "/about", label: "About", Icon: Info },
    { to: "/contact", label: "Contact", Icon: Mail },
  ];

  const iconClass = (active: boolean) =>
    `inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
      active ? "text-primary" : "text-muted-foreground hover:text-primary"
    }`;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="text-2xl font-serif font-bold tracking-[0.2em] text-gold-gradient">
            IDEXCY
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-3">
            {links.map(({ to, label, Icon }) => (
              <Link
                key={to}
                to={to}
                aria-label={label}
                title={label}
                className={iconClass(location.pathname === to)}
              >
                <Icon size={20} />
              </Link>
            ))}
            <CartIcon />
            <Link
              to={user ? "/profile" : "/auth"}
              aria-label={user ? "Profile" : "Login"}
              title={user ? "Profile" : "Login"}
              className={iconClass(
                location.pathname === "/profile" || location.pathname === "/auth"
              )}
            >
              {user ? <UserIcon size={20} /> : <LogIn size={20} />}
            </Link>
          </div>

          {/* Mobile actions */}
          <div className="md:hidden flex items-center gap-4">
            <CartIcon />
            <Link
              to={user ? "/profile" : "/auth"}
              aria-label={user ? "Profile" : "Login"}
              className="text-muted-foreground hover:text-primary"
            >
              {user ? <UserIcon size={20} /> : <LogIn size={20} />}
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-foreground"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden pb-6 animate-fade-in flex justify-around">
            {links.map(({ to, label, Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setIsOpen(false)}
                aria-label={label}
                className={iconClass(location.pathname === to)}
              >
                <Icon size={22} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
