const CART_KEY = "farmacia_esencia_cart";

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function formatCurrency(value) {
  return "₡" + Number(value).toLocaleString("es-CR");
}

function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;

  const cart = getCart();
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  badge.textContent = totalItems;
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(item => item.name === product.name);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      name: product.name,
      price: Number(product.price),
      image: product.image,
      quantity: 1
    });
  }

  saveCart(cart);
}

document.addEventListener("click", function (e) {
  const button = e.target.closest(".add-to-cart");
  if (!button) return;

  const card = button.closest(".product-card");
  const image = card ? card.querySelector("img") : null;

  const product = {
    name: button.dataset.name,
    price: button.dataset.price,
    image: image ? image.getAttribute("src") : "imagenes/productos/default.png"
  };

  addToCart(product);
});

function renderCart() {
  const cartContainer = document.getElementById("cartItems");
  const subtotalEl = document.getElementById("cartSubtotal");
  const totalEl = document.getElementById("cartTotal");

  if (!cartContainer || !subtotalEl || !totalEl) return;

  const cart = getCart();

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart">
        <i class="bi bi-bag-x fs-1 d-block mb-3"></i>
        <h3 class="h5">Tu carrito está vacío</h3>
        <p>Agregá productos desde la página de catálogo para verlos aquí.</p>
      </div>
    `;
    subtotalEl.textContent = "₡0";
    totalEl.textContent = "₡1,500";
    return;
  }

  cartContainer.innerHTML = cart.map((item, index) => `
    <article class="cart-item-card">
      <div class="cart-item-media">
        <img src="${item.image}" alt="${item.name}">
      </div>

      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>Precio unitario: <strong>${formatCurrency(item.price)}</strong></p>
        <p>Subtotal: <strong>${formatCurrency(item.price * item.quantity)}</strong></p>
      </div>

      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQuantity(${index}, -1)">−</button>
        <span class="qty-value">${item.quantity}</span>
        <button class="qty-btn" onclick="changeQuantity(${index}, 1)">+</button>
        <button class="remove-btn" onclick="removeFromCart(${index})">Eliminar</button>
      </div>
    </article>
  `).join("");

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  subtotalEl.textContent = formatCurrency(subtotal);
  totalEl.textContent = formatCurrency(subtotal + 1500);
}

function changeQuantity(index, change) {
  const cart = getCart();
  if (!cart[index]) return;

  cart[index].quantity += change;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveCart(cart);
  renderCart();
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}

document.addEventListener("DOMContentLoaded", function () {
  updateCartBadge();
  renderCart();

  const productModal = document.getElementById("productModal");
  if (productModal) {
    productModal.addEventListener("show.bs.modal", function (event) {
      const button = event.relatedTarget;
      if (!button) return;

      const product = button.getAttribute("data-product");
      const price = button.getAttribute("data-price");
      const description = button.getAttribute("data-description");

      const title = document.getElementById("productModalTitle");
      const priceEl = document.getElementById("productModalPrice");
      const descEl = document.getElementById("productModalDesc");

      if (title) title.textContent = product;
      if (priceEl) priceEl.textContent = price;
      if (descEl) descEl.textContent = description;
    });
  }
});