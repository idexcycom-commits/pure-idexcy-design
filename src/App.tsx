import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import HomePage from "./pages/HomePage";
import ProductPage from "./pages/ProductPage";
import AboutPage from "./pages/AboutPage";
import BlogPage from "./pages/BlogPage";
import SeoLandingPage from "./pages/SeoLandingPage";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/AuthPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import ProfilePage from "./pages/ProfilePage";
import MyOrdersPage from "./pages/MyOrdersPage";
import ReturnPolicyPage from "./pages/ReturnPolicyPage";
import AdminPage from "./pages/AdminPage";
import { AuthProvider } from "./hooks/useAuth";
import { CartProvider } from "./hooks/useCart";

const queryClient = new QueryClient();

const NOINDEX_PATHS = new Set(["/auth", "/cart", "/checkout", "/profile", "/orders", "/admin"]);

const SeoRouteMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const shouldNoindex = NOINDEX_PATHS.has(pathname) || pathname === "/admin" || pathname.startsWith("/admin/");
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = shouldNoindex ? "noindex, nofollow" : "index, follow";

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `https://idexcy.com${pathname === "/" ? "/" : pathname}`;
  }, [pathname]);

  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <SeoRouteMeta />
            <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/product" element={<ProductPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPage />} />
              <Route path="/monk-fruit-chocolate" element={<SeoLandingPage />} />
              <Route path="/90-percent-dark-chocolate" element={<SeoLandingPage />} />
              <Route path="/sugar-free-dark-chocolate" element={<SeoLandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/orders" element={<MyOrdersPage />} />
              <Route path="/return-policy" element={<ReturnPolicyPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Footer />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
