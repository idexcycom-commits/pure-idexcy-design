import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/useCart";

const CartIcon = ({ onClick }: { onClick?: () => void }) => {
  const { itemCount } = useCart();
  return (
    <Link
      to="/cart"
      onClick={onClick}
      aria-label="Cart"
      className="relative inline-flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
    >
      <ShoppingBag size={20} />
      {itemCount > 0 && (
        <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-gold-gradient text-primary-foreground text-[10px] font-medium flex items-center justify-center">
          {itemCount}
        </span>
      )}
    </Link>
  );
};

export default CartIcon;
