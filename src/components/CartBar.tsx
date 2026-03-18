import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Minus, Plus, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";

const CartBar = () => {
  const { items, totalPrice, totalItems, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  const [showCart, setShowCart] = useState(false);

  if (totalItems === 0) return null;

  return (
    <>
      {/* Floating cart bar */}
      <motion.div
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        className="fixed bottom-16 left-0 right-0 z-40 px-4 md:bottom-4"
      >
        <div
          className="flex items-center justify-between rounded-2xl bg-primary px-4 py-3 shadow-lg cursor-pointer"
          onClick={() => setShowCart(true)}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingCart className="h-5 w-5 text-primary-foreground" />
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary-foreground text-[10px] font-bold text-primary">
                {totalItems}
              </span>
            </div>
            <div className="text-primary-foreground">
              <p className="text-xs opacity-80">{totalItems} item{totalItems > 1 ? "s" : ""}</p>
              <p className="text-sm font-bold">₹{totalPrice}</p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="rounded-full font-semibold"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/book");
            }}
          >
            View Cart →
          </Button>
        </div>
      </motion.div>

      {/* Cart detail sheet */}
      <Sheet open={showCart} onOpenChange={setShowCart}>
        <SheetContent side="bottom" className="h-[70vh] overflow-y-auto rounded-t-2xl p-0">
          <SheetHeader className="border-b px-5 py-4">
            <SheetTitle className="text-base font-bold">Your Cart</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col divide-y px-5">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  exit={{ opacity: 0, x: -100 }}
                  className="flex items-center gap-3 py-4"
                >
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="h-14 w-14 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-muted text-lg">🔧</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{item.name}</p>
                    <p className="text-sm font-bold text-primary">₹{item.price * item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border text-muted-foreground hover:bg-secondary"
                    >
                      {item.quantity === 1 ? <Trash2 className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                    </button>
                    <span className="w-5 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border text-muted-foreground hover:bg-secondary"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="sticky bottom-0 border-t bg-background px-5 py-4">
            <div className="mb-3 flex justify-between text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="text-lg font-bold">₹{totalPrice}</span>
            </div>
            <Button
              className="w-full rounded-full"
              onClick={() => {
                setShowCart(false);
                navigate("/book");
              }}
            >
              Proceed to Book — ₹{totalPrice}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default CartBar;
