import { useEffect, useRef, useState } from "react";
import { Package, X, Plus, Minus, Search, AlertTriangle } from "lucide-react";
import "./InventoryDemo.css";

const initialProducts = [
  { id: 1, name: "Coffee Beans", category: "Ingredients", unit: "bags", stock: 24, threshold: 5, image: "coffee-beans.webp" },
  { id: 2, name: "Fresh Milk", category: "Ingredients", unit: "cartons", stock: 3, threshold: 5, image: "fresh-milk.webp" },
  { id: 3, name: "Paper Cups", category: "Packaging", unit: "pcs", stock: 120, threshold: 20, image: "paper-cups.webp" },
  { id: 4, name: "Chocolate Syrup", category: "Ingredients", unit: "bottles", stock: 0, threshold: 3, image: "chocolate-syrup.webp" },
  { id: 5, name: "Bottled Water", category: "Beverages", unit: "bottles", stock: 8, threshold: 10, image: "bottled-water.webp" },
  { id: 6, name: "Takeaway Bags", category: "Packaging", unit: "pcs", stock: 45, threshold: 10, image: "takeaway-bags.webp" },
];

const MAX_STOCK = 1000000;
const numberFormat = new Intl.NumberFormat("en-PH");
const emptyProduct = { name: "", category: "", unit: "pcs", stock: "0", threshold: "5", image: null };
const statusLabels = { in: "In stock", low: "Low stock", out: "Out of stock" };

export function getStockStatus(product) {
  if (product.stock === 0) return "out";
  return product.stock <= product.threshold ? "low" : "in";
}

export function adjustStock(product, direction, rawAmount) {
  const amount = Number(rawAmount);
  if (!String(rawAmount).trim() || !Number.isSafeInteger(amount) || amount < 1 || amount > MAX_STOCK) {
    throw new Error("Enter a valid whole-number quantity greater than zero.");
  }
  if (direction !== "in" && direction !== "out") throw new Error("Invalid stock adjustment.");
  const stock = product.stock + (direction === "in" ? amount : -amount);
  if (stock < 0) throw new Error("Cannot remove more than the available stock.");
  if (stock > MAX_STOCK) throw new Error("Stock cannot exceed 1,000,000 units.");
  return { ...product, stock };
}

// Sample file names resolve to public/inventory-products/.
// Newly added products can use a local File without uploading to a server.
function ProductThumbnail({ product }) {
  const image = product.image;
  const [localUrl, setLocalUrl] = useState("");
  const [failedSrc, setFailedSrc] = useState("");

  useEffect(() => {
    if (image instanceof File) {
      const url = URL.createObjectURL(image);
      setLocalUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setLocalUrl("");
  }, [image]);

  const src = typeof image === "string" && image
    ? `${import.meta.env.BASE_URL}inventory-products/${encodeURIComponent(image)}`
    : localUrl;

  return (
    <span className="inventory-demo-product-icon inventory-demo-thumbnail">
      {src && failedSrc !== src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Package size={22} aria-hidden="true" />
      )}
    </span>
  );
}

export default function InventoryDemo({ onClose }) {
  const dialogRef = useRef(null);
  const formRef = useRef(null);
  const nextId = useRef(7);
  const [products, setProducts] = useState(() => initialProducts.map((product) => ({ ...product })));
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editor, setEditor] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [newProduct, setNewProduct] = useState(emptyProduct);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  useEffect(() => {
    if (editor) {
      formRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
      formRef.current?.querySelector("input")?.focus({ preventScroll: true });
    }
  }, [editor]);

  const low = products.filter((p) => getStockStatus(p) === "low").length;
  const out = products.filter((p) => getStockStatus(p) === "out").length;
  const visibleProducts = products.filter((p) => (
    (filter === "all" || filter === getStockStatus(p)) &&
    (p.name + " " + p.category).toLowerCase().includes(search.trim().toLowerCase())
  ));
  const activeProduct = editor && products.find((p) => p.id === editor.id);

  function close() {
    dialogRef.current?.close();
    onClose();
  }

  function openAdjustment(product, mode) {
    setQuantity("1");
    setError("");
    setNotice("");
    setEditor({ mode, id: product.id });
  }

  function openNewProduct() {
    setNewProduct({ ...emptyProduct });
    setPhotoError("");
    setError("");
    setNotice("");
    setEditor({ mode: "new" });
  }

  function cancelEditor() {
    setEditor(null);
    setError("");
  }

  function saveAdjustment(event) {
    event.preventDefault();
    if (!activeProduct || !editor) return;
    try {
      const updated = adjustStock(activeProduct, editor.mode, quantity);
      setProducts((list) => list.map((p) => p.id === updated.id ? updated : p));
      setNotice(`${updated.name}: ${numberFormat.format(updated.stock)} ${updated.unit} remaining.`);
      cancelEditor();
    } catch (err) {
      setError(err.message);
    }
  }

  function saveProduct(event) {
    event.preventDefault();
    const name = newProduct.name.trim();
    const category = newProduct.category.trim();
    const unit = newProduct.unit.trim();
    const stock = Number(newProduct.stock);
    const threshold = Number(newProduct.threshold);
    if (!name || !category || !unit) {
      setError("Enter a product name, category and unit.");
      return;
    }
    if (products.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      setError("A product with this name already exists.");
      return;
    }
    if ([newProduct.stock, newProduct.threshold].some((v) => !String(v).trim()) ||
      ![stock, threshold].every((v) => Number.isSafeInteger(v) && v >= 0 && v <= MAX_STOCK)) {
      setError("Stock and low-stock threshold must be whole numbers from 0 to 1,000,000.");
      return;
    }
    const product = { id: nextId.current++, name, category, unit, stock, threshold, image: newProduct.image };
    setProducts((list) => [...list, product]);
    setFilter("all");
    setSearch("");
    setNotice(`${name} was added to your inventory.`);
    setNewProduct({ ...emptyProduct });
    cancelEditor();
  }

  function updateNewProduct(event) {
    setNewProduct((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  }

  function selectProductPhoto(event) {
    const file = event.target.files?.[0] || null;
    setPhotoError("");

    if (file && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setPhotoError("Choose a JPG, PNG or WebP image up to 5 MB.");
      event.target.value = "";
      setNewProduct((previous) => ({ ...previous, image: null }));
      return;
    }

    setNewProduct((previous) => ({ ...previous, image: file }));
  }

  function resetDemo() {
    setProducts(initialProducts.map((p) => ({ ...p })));
    nextId.current = 7;
    setNewProduct({ ...emptyProduct });
    setPhotoError("");
    setSearch("");
    setFilter("all");
    cancelEditor();
    setNotice("Demo inventory has been reset.");
  }

  return (
    <dialog
      ref={dialogRef}
      className="inventory-demo-dialog"
      aria-labelledby="inventory-demo-title"
      onCancel={(event) => {
        event.preventDefault();
        if (editor) cancelEditor();
        else close();
      }}
    >
      <div className="inventory-demo-shell">
        <header className="inventory-demo-header">
          <div className="inventory-demo-header-icon"><Package size={23} aria-hidden="true" /></div>
          <div className="inventory-demo-heading">
            <h2 id="inventory-demo-title">Inventory Management</h2>
            <p>Interactive demo · Sample data only</p>
          </div>
          <button type="button" className="inventory-demo-icon-button" onClick={close} aria-label="Close inventory demo"><X size={21} /></button>
        </header>

        <main className="inventory-demo-body">
          <div className="inventory-demo-stats">
            <div className="inventory-demo-stat">
              <span>Total products</span><strong>{products.length}</strong>
            </div>
            <div className="inventory-demo-stat inventory-demo-stat-low">
              <span>Low stock</span><strong>{low}</strong>
            </div>
            <div className="inventory-demo-stat inventory-demo-stat-out">
              <span>Out of stock</span><strong>{out}</strong>
            </div>
          </div>

          {(low + out) > 0 && (
            <div className="inventory-demo-alert" role="status">
              <AlertTriangle size={20} aria-hidden="true" />
              <span><strong>Restock needed:</strong> {low} low-stock and {out} out-of-stock product{out !== 1 ? "s" : ""}.</span>
            </div>
          )}
          {notice && <p className="inventory-demo-notice" role="status">{notice}</p>}

          <div className="inventory-demo-toolbar">
            <div className="inventory-demo-search">
              <Search size={17} aria-hidden="true" />
              <input aria-label="Search inventory" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select aria-label="Filter stock status" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All stock</option>
              <option value="in">In stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
            <button type="button" className="inventory-demo-primary" onClick={openNewProduct}><Plus size={17} aria-hidden="true" /> Add Product</button>
          </div>

          {editor && (
            <section className="inventory-demo-editor" ref={formRef} aria-labelledby="inventory-editor-title">
              <div className="inventory-demo-editor-heading">
                <h3 id="inventory-editor-title">{editor.mode === "new" ? "Add new product" : `${editor.mode === "in" ? "Add stock" : "Stock out"} — ${activeProduct?.name || ""}`}</h3>
                <button type="button" className="inventory-demo-icon-button" onClick={cancelEditor} aria-label="Cancel editing"><X size={18} /></button>
              </div>
              {editor.mode === "new" ? (
                <form onSubmit={saveProduct}>
                  <div className="inventory-demo-fields">
                    <label>Product name<input name="name" value={newProduct.name} onChange={updateNewProduct} maxLength={70} required /></label>
                    <label>Category<input name="category" value={newProduct.category} onChange={updateNewProduct} maxLength={40} required /></label>
                    <label>Unit<select name="unit" value={newProduct.unit} onChange={updateNewProduct}><option value="pcs">Pieces</option><option value="bags">Bags</option><option value="bottles">Bottles</option><option value="cartons">Cartons</option><option value="boxes">Boxes</option></select></label>
                    <label>Starting stock<input name="stock" type="number" min="0" max={MAX_STOCK} step="1" value={newProduct.stock} onChange={updateNewProduct} required /></label>
                    <label>Low-stock threshold<input name="threshold" type="number" min="0" max={MAX_STOCK} step="1" value={newProduct.threshold} onChange={updateNewProduct} required /></label>
                  </div>
                  <div className="inventory-demo-photo-field">
                    {newProduct.image && <ProductThumbnail product={newProduct} />}
                    <label>
                      Product photo (optional)
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectProductPhoto} />
                      <small>JPG, PNG or WebP · Up to 5 MB · Stored for this demo only</small>
                    </label>
                  </div>
                  {photoError && <p className="inventory-demo-error" role="alert">{photoError}</p>}
                  {error && <p className="inventory-demo-error" role="alert">{error}</p>}
                  <div className="inventory-demo-form-actions">
                    <button type="button" className="inventory-demo-secondary" onClick={cancelEditor}>Cancel</button>
                    <button type="submit" className="inventory-demo-primary">Save Product</button>
                  </div>
                </form>
              ) : (
                <form onSubmit={saveAdjustment}>
                  <p className="inventory-demo-current">Available: {activeProduct?.stock} {activeProduct?.unit}</p>
                  <label className="inventory-demo-quantity-label">Quantity ({activeProduct?.unit})<input type="number" min="1" step="1" max={MAX_STOCK} value={quantity} onChange={(e) => setQuantity(e.target.value)} required /></label>
                  {error && <p className="inventory-demo-error" role="alert">{error}</p>}
                  <div className="inventory-demo-form-actions">
                    <button type="button" className="inventory-demo-secondary" onClick={cancelEditor}>Cancel</button>
                    <button type="submit" className="inventory-demo-primary">{editor.mode === "in" ? "Confirm Restock" : "Confirm Stock Out"}</button>
                  </div>
                </form>
              )}
            </section>
          )}

          <div className="inventory-demo-list" aria-label="Inventory products">
            <div className="inventory-demo-table-head" aria-hidden="true"><span>Product</span><span>On hand</span><span>Status</span><span>Stock actions</span></div>
            {visibleProducts.map((product) => {
              const status = getStockStatus(product);
              return (
                <article className="inventory-demo-row" key={product.id}>
                  <div className="inventory-demo-product">
                    <ProductThumbnail product={product} />
                    <div><h3>{product.name}</h3><p>{product.category}</p></div>
                  </div>
                  <div className="inventory-demo-stock">
                    <strong>{numberFormat.format(product.stock)} <small>{product.unit}</small></strong>
                    <span>Alert at {numberFormat.format(product.threshold)}</span>
                  </div>
                  <div className="inventory-demo-status-wrap">
                    <span className={`inventory-demo-status inventory-demo-status-${status}`}>{statusLabels[status]}</span>
                  </div>
                  <div className="inventory-demo-actions">
                    <button type="button" className="inventory-demo-restock" onClick={() => openAdjustment(product, "in")} aria-label={`Add stock to ${product.name}`}><Plus size={15} aria-hidden="true" /> Add Stock</button>
                    <button type="button" className="inventory-demo-stockout" disabled={product.stock === 0} onClick={() => openAdjustment(product, "out")} aria-label={`Stock out ${product.name}`}><Minus size={15} aria-hidden="true" /> Stock Out</button>
                  </div>
                </article>
              );
            })}
            {!visibleProducts.length && <p className="inventory-demo-empty">No products match your search or filter.</p>}
          </div>

          <footer className="inventory-demo-footer">
            <span>{visibleProducts.length} of {products.length} products · Demo changes are temporary.</span>
            <button type="button" className="inventory-demo-secondary" onClick={resetDemo}>Reset Demo</button>
          </footer>
        </main>
      </div>
    </dialog>
  );
}
