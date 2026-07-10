
const products = [
  { id: 1, name: "Wireless Mouse", category: "Electronics", price: 799, rating: 4.3, icon: "🖱️" },
  { id: 2, name: "Mechanical Keyboard", category: "Electronics", price: 2999, rating: 4.6, icon: "⌨️" },
  { id: 3, name: "Bluetooth Headset", category: "Electronics", price: 1499, rating: 4.1, icon: "🎧" },
  { id: 4, name: "Cotton T-Shirt", category: "Clothing", price: 499, rating: 4.0, icon: "👕" },
  { id: 5, name: "Denim Jacket", category: "Clothing", price: 1899, rating: 4.4, icon: "🧥" },
  { id: 6, name: "Running Shoes", category: "Clothing", price: 2499, rating: 4.5, icon: "👟" },
  { id: 7, name: "DSA Handbook", category: "Books", price: 349, rating: 4.7, icon: "📘" },
  { id: 8, name: "Novel Collection", category: "Books", price: 599, rating: 4.2, icon: "📗" },
  { id: 9, name: "Desk Lamp", category: "Home", price: 899, rating: 4.0, icon: "💡" },
  { id: 10, name: "Ceramic Mug Set", category: "Home", price: 599, rating: 3.9, icon: "☕" }
];

let currentCategory = "all";
let currentView = "grid";

const productGrid = document.getElementById("productGrid");
const categoryTabs = document.getElementById("categoryTabs");
const sortSelect = document.getElementById("sortSelect");
const searchInput = document.getElementById("searchInput");
const resultInfo = document.getElementById("resultInfo");
const gridViewBtn = document.getElementById("gridViewBtn");
const listViewBtn = document.getElementById("listViewBtn");

const modalOverlay = document.getElementById("modalOverlay");
const modalBox = document.getElementById("modalBox");

const cartBtn = document.getElementById("cartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const drawerOverlay = document.getElementById("drawerOverlay");
const closeCart = document.getElementById("closeCart");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

const wishlistBtn = document.getElementById("wishlistBtn");
const wishlistCountEl = document.getElementById("wishlistCount");
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

function saveCart() { localStorage.setItem("cart", JSON.stringify(cart)); }
function saveWishlist() { localStorage.setItem("wishlist", JSON.stringify(wishlist)); }
categoryTabs.addEventListener("click", function (e) {
  if (!e.target.classList.contains("tab")) return;

  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  e.target.classList.add("active");
  currentCategory = e.target.dataset.category;
  updateProducts();
});
gridViewBtn.addEventListener("click", function () {
  currentView = "grid";
  productGrid.classList.remove("list-view");
  gridViewBtn.classList.add("active");
  listViewBtn.classList.remove("active");
});

listViewBtn.addEventListener("click", function () {
  currentView = "list";
  productGrid.classList.add("list-view");
  listViewBtn.classList.add("active");
  gridViewBtn.classList.remove("active");
});
function renderProducts(list) {
  productGrid.innerHTML = "";

  list.forEach(function (product) {
    const isWishlisted = wishlist.includes(product.id);
    const card = document.createElement("div");
    card.classList.add("product-card");

    card.innerHTML = `
      <button class="wishlist-icon ${isWishlisted ? "active" : ""}" data-id="${product.id}">♥</button>
      <div class="product-image" data-id="${product.id}">${product.icon}</div>
      <div class="product-info">
        <p class="product-category">${product.category}</p>
        <p class="product-name">${product.name}</p>
        <p class="product-price">₹${product.price}</p>
        <p class="product-rating">⭐ ${product.rating}</p>
        <button class="add-cart-btn" data-id="${product.id}">Add to Cart</button>
      </div>
    `;

    productGrid.appendChild(card);
  });

  resultInfo.textContent = `${list.length} product${list.length !== 1 ? "s" : ""} found`;
}
function updateProducts() {
  let filtered = products;

  if (currentCategory !== "all") {
    filtered = filtered.filter(p => p.category === currentCategory);
  }

  const searchTerm = searchInput.value.toLowerCase().trim();
  if (searchTerm) {
    filtered = filtered.filter(p => p.name.toLowerCase().includes(searchTerm));
  }

  const sortValue = sortSelect.value;
  if (sortValue === "priceLowHigh") {
    filtered = filtered.slice().sort((a, b) => a.price - b.price);
  } else if (sortValue === "priceHighLow") {
    filtered = filtered.slice().sort((a, b) => b.price - a.price);
  } else if (sortValue === "ratingHighLow") {
    filtered = filtered.slice().sort((a, b) => b.rating - a.rating);
  }

  renderProducts(filtered);
}
let debounceTimer;
searchInput.addEventListener("input", function () {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(updateProducts, 300);
});

sortSelect.addEventListener("change", updateProducts);

productGrid.addEventListener("click", function (e) {
  const id = Number(e.target.dataset.id);

  if (e.target.classList.contains("wishlist-icon")) {
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter(w => w !== id);
    } else {
      wishlist.push(id);
    }
    saveWishlist();
    updateProducts();
    updateWishlistCount();
  }

  if (e.target.classList.contains("product-image")) {
    openQuickView(id);
  }

  if (e.target.classList.contains("add-cart-btn")) {
    addToCart(id);
  }
});

function updateWishlistCount() {
  wishlistCountEl.textContent = wishlist.length;
}

function openQuickView(id) {
  const product = products.find(p => p.id === id);
  modalBox.innerHTML = `
    <button class="modal-close" id="modalClose">✕</button>
    <div class="modal-image">${product.icon}</div>
    <p class="product-category">${product.category}</p>
    <h2>${product.name}</h2>
    <p class="product-price">₹${product.price}</p>
    <p class="product-rating">⭐ ${product.rating}</p>
    <button class="add-cart-btn" id="modalAddCart" data-id="${product.id}">Add to Cart</button>
  `;
  modalOverlay.classList.add("show");

  document.getElementById("modalClose").addEventListener("click", closeQuickView);
  document.getElementById("modalAddCart").addEventListener("click", function () {
    addToCart(id);
    closeQuickView();
  });
}

function closeQuickView() {
  modalOverlay.classList.remove("show");
}

modalOverlay.addEventListener("click", function (e) {
  if (e.target === modalOverlay) closeQuickView();
});

function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  renderCart();
  openCartDrawer();
}

function renderCart() {
  cartItemsEl.innerHTML = "";

  if (cart.length === 0) {
    cartItemsEl.innerHTML = "<p>Your cart is empty.</p>";
  }

  let total = 0;
  let count = 0;

  cart.forEach(function (item) {
    total += item.price * item.qty;
    count += item.qty;

    const div = document.createElement("div");
    div.classList.add("cart-item");
    div.innerHTML = `
      <span>${item.name} x${item.qty}</span>
      <span>₹${item.price * item.qty}</span>
      <button data-id="${item.id}">✕</button>
    `;
    cartItemsEl.appendChild(div);
  });

  cartTotalEl.textContent = total;
  cartCountEl.textContent = count;
}

cartItemsEl.addEventListener("click", function (e) {
  if (e.target.tagName === "BUTTON") {
    const id = Number(e.target.dataset.id);
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
  }
});

function openCartDrawer() {
  cartDrawer.classList.add("open");
  drawerOverlay.classList.add("show");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  drawerOverlay.classList.remove("show");
}

cartBtn.addEventListener("click", openCartDrawer);
closeCart.addEventListener("click", closeCartDrawer);
drawerOverlay.addEventListener("click", closeCartDrawer);

checkoutBtn.addEventListener("click", function () {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  alert("Order placed successfully! Total: ₹" + cartTotalEl.textContent);
  cart = [];
  saveCart();
  renderCart();
  closeCartDrawer();
});
wishlistBtn.addEventListener("click", function () {
  alert(`You have ${wishlist.length} item(s) in your wishlist.`);
});
document.getElementById("year").textContent = new Date().getFullYear();
updateProducts();
renderCart();
updateWishlistCount();