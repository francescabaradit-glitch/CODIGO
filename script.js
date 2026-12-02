const products = [
  {
    id: 1,
    name: "Colombia Sierra Nevada",
    category: "granos",
    origin: "Colombia",
    weight: "250 g",
    price: 32000,
    badge: "Más vendido",
    image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 2,
    name: "Etiopía Guji",
    category: "molido",
    origin: "Etiopía",
    weight: "250 g",
    price: 38000,
    badge: "Edición especial",
    image: "https://images.unsplash.com/photo-1610632380989-680fe40816c6?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 3,
    name: "Descanso de Tarde",
    category: "granos",
    origin: "Huila",
    weight: "250 g",
    price: 29000,
    badge: "Descaféinado",
    image: "https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 4,
    name: "Prensa Francesa",
    category: "accesorios",
    origin: "600 ml",
    weight: "Vidrio",
    price: 89000,
    badge: "Accesorio",
    image: "https://images.unsplash.com/photo-1547825407-2d060104b7f8?auto=format&fit=crop&w=700&q=85"
  }
];

let cart = JSON.parse(localStorage.getItem("cafePausaCart") || "[]");

const formatMoney = (value) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(value);

const productGrid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartFooter = document.getElementById("cartFooter");
const toast = document.getElementById("toast");

function renderProducts(items = products) {
  productGrid.innerHTML = items.map((product) => `
    <article class="product-card" data-category="${product.category}">
      <div class="product-image" style="background-image:url('${product.image}')">
        <span class="product-badge">${product.badge}</span>
        <button class="quick-add" type="button" data-id="${product.id}" aria-label="Añadir ${product.name} al carrito">+</button>
      </div>
      <div class="product-info">
        <div class="product-meta"><span>${product.origin}</span><span>${product.weight}</span></div>
        <h3>${product.name}</h3>
        <strong>${formatMoney(product.price)}</strong>
      </div>
    </article>
  `).join("");
}

function saveCart() {
  localStorage.setItem("cafePausaCart", JSON.stringify(cart));
  updateCart();
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  saveCart();
  showToast(`${product.name} añadido al carrito`);
}

function changeQuantity(id, amount) {
  const item = cart.find((product) => product.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter((product) => product.id !== id);
  saveCart();
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerCount").textContent = `(${count})`;
  document.getElementById("cartSubtotal").textContent = formatMoney(subtotal);

  if (!cart.length) {
    cartItems.innerHTML = `<div class="empty-cart"><p>Tu carrito está vacío</p><button class="primary-button" id="continueShopping" type="button">Ver cafés</button></div>`;
    cartFooter.classList.remove("visible");
  } else {
    cartItems.innerHTML = cart.map((item) => `
      <div class="cart-row">
        <img src="${item.image}" alt="">
        <div>
          <h3>${item.name}</h3>
          <p>${formatMoney(item.price)}</p>
          <div class="quantity">
            <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Quitar uno">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-action="increase" data-id="${item.id}" aria-label="Agregar uno">+</button>
          </div>
        </div>
        <button class="remove-item" type="button" data-action="remove" data-id="${item.id}">Eliminar</button>
      </div>
    `).join("");
    cartFooter.classList.add("visible");
  }
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
}

renderProducts();
updateCart();

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".quick-add");
  if (button) addToCart(Number(button.dataset.id));
});

document.getElementById("filters").addEventListener("click", (event) => {
  const button = event.target.closest(".filter");
  if (!button) return;
  document.querySelectorAll(".filter").forEach((filter) => filter.classList.remove("active"));
  button.classList.add("active");
  const category = button.dataset.filter;
  renderProducts(category === "todos" ? products : products.filter((product) => product.category === category));
});

document.getElementById("searchToggle").addEventListener("click", () => {
  document.getElementById("searchBar").classList.toggle("open");
  if (document.getElementById("searchBar").classList.contains("open")) document.getElementById("searchInput").focus();
});

document.getElementById("searchInput").addEventListener("input", (event) => {
  const term = event.target.value.toLowerCase().trim();
  const matches = products.filter((product) =>
    `${product.name} ${product.origin} ${product.category} ${product.weight}`.toLowerCase().includes(term)
  );
  renderProducts(matches);
  document.getElementById("tienda").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.id === "continueShopping") {
    closeCart();
    document.getElementById("tienda").scrollIntoView({ behavior: "smooth" });
  }
  if (!button.dataset.action) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "increase") changeQuantity(id, 1);
  if (button.dataset.action === "decrease") changeQuantity(id, -1);
  if (button.dataset.action === "remove") {
    cart = cart.filter((item) => item.id !== id);
    saveCart();
  }
});

document.getElementById("menuToggle").addEventListener("click", (event) => {
  event.currentTarget.classList.toggle("open");
  document.getElementById("mainNav").classList.toggle("open");
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.getElementById("menuToggle").classList.remove("open");
    document.getElementById("mainNav").classList.remove("open");
  });
});

document.getElementById("subscriptionButton").addEventListener("click", () => {
  showToast("Te contactaremos para crear tu Plan Pausa");
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  showToast("Pasarela de pago lista para integrar");
});
