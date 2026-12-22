const products = [
  { id: 1, name: "Nasi Goreng", price: 18000, category: "Makanan", emoji: "🍚", bg: "#f1eadc" },
  { id: 2, name: "Mie Goreng", price: 16000, category: "Makanan", emoji: "🍜", bg: "#f3eddf" },
  { id: 3, name: "Ayam Geprek", price: 22000, category: "Makanan", emoji: "🍗", bg: "#eee4d8" },
  { id: 4, name: "Sate Ayam", price: 25000, category: "Makanan", emoji: "🍢", bg: "#efe3ce" },
  { id: 5, name: "Es Teh Manis", price: 6000, category: "Minuman", emoji: "🧋", bg: "#dfeade" },
  { id: 6, name: "Es Jeruk", price: 8000, category: "Minuman", emoji: "🍹", bg: "#f4e4ca" },
  { id: 7, name: "Kopi Susu", price: 12000, category: "Minuman", emoji: "☕", bg: "#eadfd2" },
  { id: 8, name: "Air Mineral", price: 5000, category: "Minuman", emoji: "💧", bg: "#dfeaec" },
  { id: 9, name: "Kentang Goreng", price: 14000, category: "Camilan", emoji: "🍟", bg: "#f2dfad" },
  { id: 10, name: "Roti Bakar", price: 15000, category: "Camilan", emoji: "🥪", bg: "#eadabf" },
  { id: 11, name: "Donat", price: 9000, category: "Camilan", emoji: "🍩", bg: "#edd8d3" },
  { id: 12, name: "Keripik", price: 10000, category: "Camilan", emoji: "🥔", bg: "#e9dfbd" }
];

let cart = [];
let activeCategory = "Semua";
let paymentMethod = "Tunai";
let transactions = [];

const rupiah = (value) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(value);

function renderCategories() {
  const categories = ["Semua", ...new Set(products.map((item) => item.category))];
  document.querySelector("#categories").innerHTML = categories.map((category) =>
    `<button class="category-tab ${category === activeCategory ? "active" : ""}" data-category="${category}">${category}</button>`
  ).join("");
}

function renderProducts() {
  const query = document.querySelector("#search").value.toLowerCase();
  const filtered = products.filter((product) =>
    (activeCategory === "Semua" || product.category === activeCategory) &&
    (product.name.toLowerCase().includes(query) || String(product.id).includes(query))
  );

  document.querySelector("#product-grid").innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-image" style="--card-bg:${product.bg}">${product.emoji}</div>
      <div class="product-info">
        <h3 title="${product.name}">${product.name}</h3>
        <p>${rupiah(product.price)}</p>
      </div>
      <button class="add-product" data-id="${product.id}" aria-label="Tambah ${product.name}">+</button>
    </article>
  `).join("");
}

function getSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getTotal() {
  const discount = Math.min(100, Math.max(0, Number(document.querySelector("#discount").value) || 0));
  return getSubtotal() * (1 - discount / 100);
}

function renderCart() {
  const container = document.querySelector("#cart-items");
  if (!cart.length) {
    container.innerHTML = `<div class="empty-cart">Belum ada produk<br />Pilih produk untuk memulai</div>`;
  } else {
    container.innerHTML = cart.map((item) => `
      <div class="cart-item">
        <div class="cart-thumb">${item.emoji}</div>
        <div><strong>${item.name}</strong><small>${rupiah(item.price)}</small></div>
        <div class="qty-control">
          <button data-action="minus" data-id="${item.id}">−</button>
          <span>${item.qty}</span>
          <button data-action="plus" data-id="${item.id}">+</button>
        </div>
      </div>
    `).join("");
  }

  const subtotal = getSubtotal();
  const total = getTotal();
  document.querySelector("#subtotal").textContent = rupiah(subtotal);
  document.querySelector("#total").textContent = rupiah(total);
  document.querySelector("#checkout-total").textContent = rupiah(total);
  document.querySelector("#checkout").disabled = cart.length === 0;
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...product, qty: 1 });
  renderCart();
}

function updateClock() {
  document.querySelector("#clock").textContent = new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
  }).format(new Date());
}

document.querySelector("#categories").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

document.querySelector("#search").addEventListener("input", renderProducts);
document.querySelector("#product-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-id]");
  if (button) addToCart(Number(button.dataset.id));
});
document.querySelector("#cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const item = cart.find((entry) => entry.id === id);
  if (button.dataset.action === "plus") item.qty += 1;
  if (button.dataset.action === "minus") item.qty -= 1;
  cart = cart.filter((entry) => entry.qty > 0);
  renderCart();
});
document.querySelector("#clear-cart").addEventListener("click", () => {
  cart = [];
  renderCart();
});
document.querySelector("#discount").addEventListener("input", renderCart);

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active-view"));
    button.classList.add("active");
    document.querySelector(`#${button.dataset.view}-view`).classList.add("active-view");
  });
});

const modal = document.querySelector("#payment-modal");
document.querySelector("#checkout").addEventListener("click", () => {
  document.querySelector("#payment-total").textContent = rupiah(getTotal());
  document.querySelector("#change").textContent = rupiah(0);
  document.querySelector("#cash").value = "";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
});
document.querySelector("#close-modal").addEventListener("click", () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
});
document.querySelectorAll(".method").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".method").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    paymentMethod = button.dataset.method;
  });
});
document.querySelector("#cash").addEventListener("input", () => {
  const cash = Number(document.querySelector("#cash").value) || 0;
  document.querySelector("#change").textContent = rupiah(Math.max(0, cash - getTotal()));
});
document.querySelector("#complete-payment").addEventListener("click", () => {
  const cash = Number(document.querySelector("#cash").value) || 0;
  if (paymentMethod === "Tunai" && cash < getTotal()) {
    document.querySelector("#cash").focus();
    document.querySelector("#cash").style.borderColor = "#c75b5b";
    return;
  }
  transactions.unshift({
    id: `INV-${Date.now().toString().slice(-6)}`,
    total: getTotal(),
    method: paymentMethod,
    time: new Date()
  });
  document.querySelector("#history-list").innerHTML = transactions.map((item) =>
    `<div class="history-item"><div><strong>${item.id}</strong><br><small>${item.method}</small></div><strong>${rupiah(item.total)}</strong></div>`
  ).join("");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  cart = [];
  document.querySelector("#discount").value = 0;
  renderCart();
});

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }
});

renderCategories();
renderProducts();
renderCart();
updateClock();
setInterval(updateClock, 30000);
