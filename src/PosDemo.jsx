import { useEffect, useRef, useState } from "react";
import { ShoppingCart, ArrowLeft, Search, Image as ImageIcon } from "lucide-react";
import "./PosDemo.css";

// Prices are stored as integer centavos, avoiding floating-point money errors.
// Sample products only — this demo does not connect to Firestore or payments.
const products = [
  { id: "americano", name: "Americano", category: "Coffee", price: 9000, image: "americano.webp" },
  { id: "latte", name: "Café Latte", category: "Coffee", price: 13000, image: "latte.webp" },
  { id: "cappuccino", name: "Cappuccino", category: "Coffee", price: 12500, image: "cappuccino.webp" },
  { id: "mocha", name: "Iced Mocha", category: "Coffee", price: 15000, image: "mocha.webp" },
  { id: "matcha", name: "Matcha Latte", category: "Drinks", price: 15500, image: "matcha.webp" },
  { id: "tea", name: "Lemon Iced Tea", category: "Drinks", price: 8500, image: "tea.webp" },
  { id: "croissant", name: "Butter Croissant", category: "Pastries", price: 9500, image: "croissant.webp" },
  { id: "muffin", name: "Chocolate Muffin", category: "Pastries", price: 7500, image: "muffin.webp" },
];

const categories = ["All", "Coffee", "Drinks", "Pastries"];
const formatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 2,
});
const money = (centavos) => formatter.format(centavos / 100);
const clampDiscount = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number)) : 0;
};

export function calculateTotals(items, percent) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = Math.round(subtotal * clampDiscount(percent) / 100);
  return { subtotal, discount, total: subtotal - discount };
}

// Put your product photos in public/pos-products/ with the filenames above.
// Missing photos show a neutral placeholder without breaking the demo.
function ProductPhoto({ product }) {
  const [failed, setFailed] = useState(false);
  const src = `${import.meta.env.BASE_URL}pos-products/${product.image}`;

  return (
    <div className="pos-demo-product-photo">
      {failed || !product.image ? (
        <span className="pos-demo-photo-placeholder" aria-hidden="true">
          <ImageIcon size={28} strokeWidth={1.4} />
        </span>
      ) : (
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export default function PosDemo({ onClose }) {
  const dialogRef = useRef(null);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState({});
  const [discountPercent, setDiscountPercent] = useState("0");
  const [receipt, setReceipt] = useState(null);
  const [mobileView, setMobileView] = useState("products");
  const productsRef = useRef(null);
  const cartRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Only mobile changes the visible panel. Desktop keeps both panels.
  useEffect(() => {
    if (!window.matchMedia("(max-width: 760px)").matches) return;

    const panel = mobileView === "cart" ? cartRef.current : productsRef.current;
    dialogRef.current?.scrollTo({ top: 0, behavior: "instant" });
    panel?.focus({ preventScroll: true });
  }, [mobileView]);

  const items = products
    .filter((product) => cart[product.id] > 0)
    .map((product) => ({ ...product, quantity: cart[product.id] }));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const { subtotal, discount, total } = calculateTotals(items, discountPercent);
  const filteredProducts = products.filter((product) =>
    (category === "All" || product.category === category) &&
    product.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  function changeQuantity(id, change) {
    if (receipt) return;
    setCart((previous) => {
      const next = { ...previous };
      const quantity = Math.max(0, Math.min(99, (next[id] || 0) + change));
      if (quantity === 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }

  function newSale() {
    setReceipt(null);
    setCart({});
    setDiscountPercent("0");
  }

  function checkout() {
    if (!items.length || receipt) return;
    setMobileView("cart");
    setReceipt({
      items: items.map((item) => ({ ...item })),
      subtotal,
      discount,
      total,
      discountPercent: clampDiscount(discountPercent),
      date: new Date().toLocaleString("en-PH"),
    });
  }

  function close() {
    dialogRef.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="pos-demo-dialog"
      aria-labelledby="pos-demo-title"
      onCancel={(event) => {
        event.preventDefault();
        if (window.matchMedia("(max-width: 760px)").matches && mobileView === "cart" && !receipt) {
          setMobileView("products");
        } else {
          close();
        }
      }}
    >
      <div className="pos-demo-shell">
        <header className="pos-demo-header">
          <div className="pos-demo-heading">
            <h2 id="pos-demo-title">
              <span className="pos-demo-desktop-title">Point of Sale Demo</span>
              <span className="pos-demo-mobile-title">
                {mobileView === "products" ? "Point of Sale Demo" : receipt ? "Checkout Receipt" : "Your Cart"}
              </span>
            </h2>
            <p>Sample coffee shop · No real payments or saved transactions</p>
          </div>
          <div className="pos-demo-header-actions">
            {mobileView === "products" ? (
              <button
                type="button"
                className="pos-demo-mobile-cart-toggle"
                aria-label={`Open cart, ${itemCount} items`}
                aria-controls="pos-demo-cart-panel"
                onClick={() => setMobileView("cart")}
              >
                <ShoppingCart size={21} aria-hidden="true" />
                <span className="pos-demo-cart-count">{itemCount}</span>
              </button>
            ) : !receipt ? (
              <button
                type="button"
                className="pos-demo-mobile-back"
                aria-label="Back to products"
                onClick={() => setMobileView("products")}
              >
                <ArrowLeft size={21} aria-hidden="true" />
              </button>
            ) : null}
            <button type="button" className="pos-demo-close" onClick={close} aria-label="Close POS demo">×</button>
          </div>
        </header>

        <div className="pos-demo-layout" data-mobile-view={mobileView}>
          <section
            className="pos-demo-products"
            aria-label="Products"
            ref={productsRef}
            tabIndex={-1}
          >
            <div className="pos-demo-section-title">
              <h3>Products</h3>
              <span>{products.length} items</span>
            </div>
            <div className="pos-demo-search-wrap">
              <Search size={17} aria-hidden="true" />
              <input
                className="pos-demo-search"
                type="search"
                placeholder="Search products..."
                aria-label="Search products"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="pos-demo-categories" aria-label="Product categories">
              {categories.map((name) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="pos-demo-product-grid">
              {filteredProducts.map((product) => (
                <button
                  type="button"
                  className="pos-demo-product"
                  key={product.id}
                  onClick={() => changeQuantity(product.id, 1)}
                  disabled={Boolean(receipt) || (cart[product.id] || 0) >= 99}
                  aria-label={`Add ${product.name} to cart`}
                >
                  <ProductPhoto product={product} />
                  <div className="pos-demo-product-info">
                    <strong>{product.name}</strong>
                    <span className="pos-demo-product-bottom">
                      <span>{money(product.price)}</span>
                      <span className="pos-demo-add" aria-hidden="true">+</span>
                    </span>
                    <span className="pos-demo-category">
                      {cart[product.id] ? `${cart[product.id]} in cart` : product.category}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            {!filteredProducts.length && <p className="pos-demo-empty">No products found.</p>}
          </section>

          <section
            id="pos-demo-cart-panel"
            className="pos-demo-cart"
            aria-label={receipt ? "Demo receipt" : "Shopping cart"}
            ref={cartRef}
            tabIndex={-1}
          >
            {receipt ? (
              <>
                <div className="pos-demo-success" role="status">
                  <span aria-hidden="true">✓</span>
                  <h3>Checkout complete</h3>
                </div>
                <p className="pos-demo-receipt-date">{receipt.date}</p>
                <div className="pos-demo-cart-list">
                  {receipt.items.map((item) => (
                    <div className="pos-demo-receipt-item" key={item.id}>
                      <span>{item.quantity} × {item.name}</span>
                      <strong>{money(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>
                <div className="pos-demo-summary">
                  <div><span>Subtotal</span><strong>{money(receipt.subtotal)}</strong></div>
                  <div><span>Discount ({receipt.discountPercent}%)</span><strong>−{money(receipt.discount)}</strong></div>
                  <div className="pos-demo-total"><span>Total</span><strong>{money(receipt.total)}</strong></div>
                </div>
                <button type="button" className="pos-demo-checkout" onClick={() => {
                  newSale();
                  setMobileView("products");
                }}>Start New Sale</button>
              </>
            ) : (
              <>
                <div className="pos-demo-section-title">
                  <h3>Current Order <span>({itemCount})</span></h3>
                  <button type="button" className="pos-demo-clear" onClick={newSale} disabled={!items.length && !Number(discountPercent)}>Clear</button>
                </div>
                <div className="pos-demo-cart-list">
                  {!items.length && (
                    <div className="pos-demo-empty pos-demo-empty-cart">
                      <ShoppingCart size={32} strokeWidth={1.4} aria-hidden="true" />
                      <strong>Cart is empty</strong>
                      <span>Tap a product to add it here.</span>
                    </div>
                  )}
                  {items.map((item) => (
                    <div className="pos-demo-cart-row" key={item.id}>
                      <div className="pos-demo-cart-item">
                        <strong>{item.name}</strong>
                        <span>{money(item.price)} each</span>
                      </div>
                      <strong className="pos-demo-line-total">{money(item.price * item.quantity)}</strong>
                      <div className="pos-demo-quantity">
                        <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={`Decrease ${item.name} quantity`}>−</button>
                        <span aria-label="Quantity">{item.quantity}</span>
                        <button type="button" onClick={() => changeQuantity(item.id, 1)} disabled={item.quantity >= 99} aria-label={`Increase ${item.name} quantity`}>+</button>
                      </div>
                      <button type="button" className="pos-demo-remove" onClick={() => changeQuantity(item.id, -item.quantity)} aria-label={`Remove ${item.name}`}>Remove</button>
                    </div>
                  ))}
                </div>

                <label className="pos-demo-discount">
                  Discount (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={discountPercent}
                    onChange={(event) => {
                      const value = event.target.value;
                      setDiscountPercent(value === "" ? "" : String(clampDiscount(value)));
                    }}
                    onBlur={() => setDiscountPercent(String(clampDiscount(discountPercent)))}
                  />
                </label>
                <div className="pos-demo-summary" aria-live="polite">
                  <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
                  <div><span>Discount</span><strong>−{money(discount)}</strong></div>
                  <div className="pos-demo-total"><span>Total</span><strong>{money(total)}</strong></div>
                </div>
                <button type="button" className="pos-demo-checkout" onClick={checkout} disabled={!items.length}>Checkout · {money(total)}</button>
              </>
            )}
          </section>
        </div>
      </div>
    </dialog>
  );
}
