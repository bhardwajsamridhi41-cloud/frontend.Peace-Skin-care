const CART_KEY = "peace_cart";
const WISHLIST_KEY = "peace_wishlist";

let pendingRemoveId = null;

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || {};
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getWishlist() {
  return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
}

function saveWishlist(list) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
}

function updateBadges() {
  const cart = getCart();
  const totalQty = Object.values(cart).reduce(
    (sum, qty) => sum + (Number(qty) || 0),
    0,
  );
  $(".cart-count").text(totalQty);
  $(".wishlist-count").text(getWishlist().length);
}

function normalizeImgPath(img) {
  if (!img) return "";
  if (img.startsWith("./")) return "../" + img.slice(2);
  return img;
}

function renderCart() {
  const cart = getCart();
  const ids = Object.keys(cart).filter((id) => cart[id] > 0 && PRODUCTS[id]);
  const $container = $("#cart-container");
  $container.empty();

  if (ids.length === 0) {
    $container.html(
      '<p class="empty-cart-msg">Your bag is empty right now. Add your favorite formulas to get started.</p>',
    );
    updateBadges();
    return;
  }

  ids.forEach((id) => {
    const product = PRODUCTS[id];
    const qty = cart[id];

    const imgSrc = normalizeImgPath(product.img);

    const card = `
      <div class="product-item">
        <img src="${imgSrc}" alt="${product.name}" />
        <h3 class="product-title">${product.name}</h3>
        <p class="price">₹${product.price * qty}</p>
        <p class="qty-text">Qty: ${qty}</p>
        <div class="cart-actions">
          <button type="button" class="place-order-btn" data-id="${id}">Place Order</button>
          <button type="button" class="remove-cart-btn" data-id="${id}">Remove</button>
        </div>
      </div>
    `;
    $container.append(card);
  });

  updateBadges();
}

$(document).on("click", ".place-order-btn", function () {
  const id = $(this).data("id");
  const product = PRODUCTS[id];
  if (!product) return;

  const cart = getCart();
  delete cart[id];
  saveCart(cart);

  $("#order-toast").text(`Order placed for ${product.name}.`);
  renderCart();
});

$(document).on("click", ".remove-cart-btn", function () {
  const id = $(this).data("id");
  const product = PRODUCTS[id];
  if (!product) return;

  pendingRemoveId = id;
  $("#modal-product-name").text(
    `${product.name} — Remove or Move to Wishlist?`,
  );
  $("#remove-modal").prop("hidden", false);
});

function closeRemoveModal() {
  pendingRemoveId = null;
  $("#remove-modal").prop("hidden", true);
}

$("#cancel-modal-btn").on("click", closeRemoveModal);

$("#remove-modal").on("click", function (e) {
  if (e.target === this) closeRemoveModal();
});

$("#confirm-remove-btn").on("click", function () {
  if (!pendingRemoveId) return;

  const cart = getCart();
  delete cart[pendingRemoveId];
  saveCart(cart);

  closeRemoveModal();
  renderCart();
});

$("#move-to-wishlist-btn").on("click", function () {
  const id = pendingRemoveId;
  if (!id || !PRODUCTS[id]) return;

  const cart = getCart();
  delete cart[id];
  saveCart(cart);

  const wishlist = getWishlist();
  if (!wishlist.includes(id)) {
    wishlist.push(id);
    saveWishlist(wishlist);
  }

  $("#order-toast").text(`${PRODUCTS[id].name} moved to Wishlist.`);
  closeRemoveModal();
  renderCart();
});

$(function () {
  renderCart();
});

window.addEventListener("pageshow", function () {
  renderCart();
});
