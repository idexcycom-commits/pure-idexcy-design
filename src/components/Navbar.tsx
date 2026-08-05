import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import CartIcon from "./CartIcon";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  const links = [
    { to: "/", label: "Home" },
    { to: "/product", label: "Product" },
    { to: "/about", label: "About" },
  ];

  const linkClass = (active: boolean) =>
    `text-sm tracking-[0.15em] uppercase transition-colors duration-300 ${
      active ? "text-primary" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex flex-col leading-none">
            <span className="text-2xl font-serif font-bold tracking-[0.3em] text-gold-gradient">
              IDEXCY
            </span>
            <span className="text-[8px] tracking-[0.22em] uppercase text-muted-foreground mt-1">
              Idea that exceeds the cycle
            </span>
          </Link>


          {/* Desktop */}
          <div className="hidden md:flex items-center gap-8">
            {links.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={linkClass(location.pathname === to)}
              >
                {label}
              </Link>
            ))}
            <CartIcon />
            {user && (
              <Link
                to="/orders"
                className={linkClass(location.pathname === "/orders")}
              >
                My Orders
              </Link>
            )}
            <Link
              to={user ? "/profile" : "/auth"}
              className={linkClass(
                location.pathname === "/profile" || location.pathname === "/auth"
              )}
            >
              {user ? "Profile" : "Login"}
            </Link>
          </div>

          {/* Mobile actions */}
          <div className="md:hidden flex items-center gap-5">
            <CartIcon />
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
          <div className="md:hidden pb-6 animate-fade-in">
            {links.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setIsOpen(false)}
                className={`block py-3 ${linkClass(location.pathname === to)}`}
              >
                {label}
              </Link>
            ))}
            <div className="block py-3">
              <CartIcon onClick={() => setIsOpen(false)} />
            </div>
            {user && (
              <Link
                to="/orders"
                onClick={() => setIsOpen(false)}
                className={`block py-3 ${linkClass(location.pathname === "/orders")}`}
              >
                My Orders
              </Link>
            )}
            <Link
              to={user ? "/profile" : "/auth"}
              onClick={() => setIsOpen(false)}
              className={`block py-3 ${linkClass(
                location.pathname === "/profile" || location.pathname === "/auth"
              )}`}
            >
              {user ? "Profile" : "Login"}
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
