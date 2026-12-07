"use strict";

/* ---------- 1. DATA (prices are numbers; formatted only when displayed) ---------- */
const products = [
  { id: 1,  name: "Notebook",         price: 120,  category: "Stationery",  image: "📓" },
  { id: 2,  name: "Pen Pack",         price: 80,   category: "Stationery",  image: "🖊️" },
  { id: 3,  name: "Desk Lamp",        price: 650,  category: "Furniture",   image: "💡" },
  { id: 4,  name: "Backpack",         price: 1299, category: "Accessories", image: "🎒" },
  { id: 5,  name: "Water Bottle",     price: 349,  category: "Accessories", image: "🍶" },
  { id: 6,  name: "Sticky Notes",     price: 60,   category: "Stationery",  image: "🗒️" },
  { id: 7,  name: "Study Chair",      price: 2499, category: "Furniture",   image: "🪑" },
  { id: 8,  name: "Headphones",       price: 899,  category: "Electronics", image: "🎧" },
  { id: 9,  name: "Scientific Calculator", price: 575, category: "Electronics", image: "🧮" },
  { id: 10, name: "Highlighter Set",  price: 150,  category: "Stationery",  image: "🖍️" }
];

/* Business rules */
const STORAGE_KEY = "miniShopCart";
const DELIVERY_FEE = 40;              // charged when 0 < subtotal < FREE_DELIVERY_FROM
const FREE_DELIVERY_FROM = 500;
const DISCOUNT_THRESHOLD = 2000;      // 10% off when subtotal >= 2000
const DISCOUNT_RATE = 0.10;

/* ---------- 2. STATE: cart is { productId: quantity } ---------- */
let cart = loadCart();
let activeCategory = "All";

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const clean = {};
    Object.keys(saved).forEach(function (id) {
      const qty = Number(saved[id]);
      // Keep only real products with sensible quantities (guards against corrupt data)
      if (findProduct(Number(id)) && Number.isInteger(qty) && qty > 0) {
        clean[id] = qty;
      }
    });
    return clean;
  } catch (e) {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (e) { /* storage unavailable: app still works for this session */ }
}

function findProduct(id) {
  return products.find(function (p) { return p.id === id; });
}

/* ---------- 3. CART ACTIONS (always use product id, never array position) ---------- */
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  update();
  showToast(findProduct(id).name + " added to cart");
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  update();
}

function removeItem(id) {
  delete cart[id];
  update();
}

function clearCart() {
  cart = {};
  update();
}

/* ---------- 4. TOTALS ---------- */
function itemCount() {
  return Object.keys(cart).reduce(function (sum, id) { return sum + cart[id]; }, 0);
}

function totals() {
  const subtotal = Object.keys(cart).reduce(function (sum, id) {
    const p = findProduct(Number(id));
    return sum + p.price * cart[id];
  }, 0);
  const discount = subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0;
  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
  return { subtotal: subtotal, discount: discount, delivery: delivery, total: subtotal - discount + delivery };
}

function money(n) {
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

/* ---------- 5. RENDERING (everything is built from the data array) ---------- */
const grid = document.getElementById("product-grid");
const filter = document.getElementById("category-filter");
const cartContent = document.getElementById("cart-content");
const countBadge = document.getElementById("cart-count");

function renderFilter() {
  const cats = ["All"].concat(
    products.map(function (p) { return p.category; })
      .filter(function (c, i, arr) { return arr.indexOf(c) === i; })
  );
  filter.innerHTML = cats.map(function (c) {
    return '<option value="' + c + '">' + c + "</option>";
  }).join("");
}

function renderCatalogue() {
  const list = products.filter(function (p) {
    return activeCategory === "All" || p.category === activeCategory;
  });
  grid.innerHTML = list.map(function (p) {
    return (
      '<article class="card">' +
        '<div class="card-image" aria-hidden="true">' + p.image + "</div>" +
        '<span class="chip">' + p.category + "</span>" +
        "<h3>" + p.name + "</h3>" +
        '<p class="price">' + money(p.price) + "</p>" +
        '<button class="btn" type="button" data-action="add" data-id="' + p.id + '">Add to cart</button>' +
      "</article>"
    );
  }).join("");
}

function renderCart() {
  const ids = Object.keys(cart);
  countBadge.textContent = itemCount();

  if (ids.length === 0) {
    cartContent.innerHTML =
      '<div class="empty"><p class="empty-icon" aria-hidden="true">🛒</p>' +
      "<p><strong>Your cart is empty.</strong></p>" +
      "<p>Pick something from the catalogue and it will show up here.</p></div>";
    return;
  }

  const t = totals();
  const rows = ids.map(function (id) {
    const p = findProduct(Number(id));
    const qty = cart[id];
    return (
      "<tr>" +
        '<td data-label="Item"><span aria-hidden="true">' + p.image + "</span> " + p.name + "</td>" +
        '<td data-label="Price">' + money(p.price) + "</td>" +
        '<td data-label="Quantity"><div class="qty">' +
          '<button type="button" class="qty-btn" data-action="dec" data-id="' + id + '" aria-label="Decrease quantity of ' + p.name + '">−</button>' +
          '<span class="qty-num">' + qty + "</span>" +
          '<button type="button" class="qty-btn" data-action="inc" data-id="' + id + '" aria-label="Increase quantity of ' + p.name + '">+</button>' +
        "</div></td>" +
        '<td data-label="Line total">' + money(p.price * qty) + "</td>" +
        '<td data-label=""><button type="button" class="link-btn" data-action="remove" data-id="' + id + '" aria-label="Remove ' + p.name + '">Remove</button></td>' +
      "</tr>"
    );
  }).join("");

  const hint = t.subtotal < FREE_DELIVERY_FROM
    ? "Add " + money(FREE_DELIVERY_FROM - t.subtotal) + " more for free delivery."
    : (t.discount === 0 ? "Spend " + money(DISCOUNT_THRESHOLD - t.subtotal) + " more to get 10% off." : "You are getting 10% off!");

  cartContent.innerHTML =
    '<table class="cart-table"><thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th><th><span class="sr-only">Remove</span></th></tr></thead>' +
    "<tbody>" + rows + "</tbody></table>" +
    '<p class="hint">' + hint + "</p>" +
    '<dl class="totals">' + totalsHTML(t) + "</dl>" +
    '<div class="cart-actions">' +
      '<button type="button" class="btn btn-secondary" data-action="clear">Clear cart</button>' +
      '<button type="button" class="btn" data-action="checkout">Checkout preview</button>' +
    "</div>";
}

function totalsHTML(t) {
  return (
    "<div><dt>Items</dt><dd>" + itemCount() + "</dd></div>" +
    "<div><dt>Subtotal</dt><dd>" + money(t.subtotal) + "</dd></div>" +
    (t.discount ? "<div><dt>Discount (10%)</dt><dd>− " + money(t.discount) + "</dd></div>" : "") +
    "<div><dt>Delivery</dt><dd>" + (t.delivery ? money(t.delivery) : "Free") + "</dd></div>" +
    '<div class="grand"><dt>Grand total</dt><dd>' + money(t.total) + "</dd></div>"
  );
}

function update() {
  saveCart();
  renderCart();
  // Keep an open dialog in sync / close it if the cart became empty
  if (dialog.open && itemCount() === 0) closeDialog();
}

/* ---------- 6. CHECKOUT PREVIEW DIALOG ---------- */
const dialog = document.getElementById("checkout-dialog");
const dialogItems = document.getElementById("dialog-items");
const dialogTotals = document.getElementById("dialog-totals");

function openDialog() {
  if (itemCount() === 0) return;
  const t = totals();
  dialogItems.innerHTML = Object.keys(cart).map(function (id) {
    const p = findProduct(Number(id));
    return "<li><span>" + p.name + " × " + cart[id] + "</span><span>" + money(p.price * cart[id]) + "</span></li>";
  }).join("");
  dialogTotals.innerHTML = totalsHTML(t);
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeDialog() {
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

document.getElementById("dialog-close").addEventListener("click", closeDialog);
document.getElementById("dialog-confirm").addEventListener("click", function () {
  closeDialog();
  clearCart();
  showToast("Demo order confirmed. No payment was taken.");
});
// Click on the dark backdrop closes the dialog
dialog.addEventListener("click", function (e) {
  if (e.target === dialog) closeDialog();
});

/* ---------- 7. EVENTS (one delegated listener for grid + cart) ---------- */
function handleClick(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);
  if (action === "add") addToCart(id);
  else if (action === "inc") changeQuantity(id, 1);
  else if (action === "dec") changeQuantity(id, -1);
  else if (action === "remove") removeItem(id);
  else if (action === "clear") clearCart();
  else if (action === "checkout") openDialog();
}
grid.addEventListener("click", handleClick);
cartContent.addEventListener("click", handleClick);

filter.addEventListener("change", function () {
  activeCategory = filter.value;
  renderCatalogue();
});

/* ---------- 8. TOAST ---------- */
const toast = document.getElementById("toast");
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1800);
}

/* ---------- 9. START ---------- */
renderFilter();
renderCatalogue();
renderCart();
