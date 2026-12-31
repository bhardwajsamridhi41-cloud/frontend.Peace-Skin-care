const WISHLIST_KEY = "peace_wishlist";
const CART_KEY = "peace_cart";

function getWishlist() {
  return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
}

function saveWishlist(list) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
}

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || {};
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function normalizeImgPath(img) {
  if (!img) return "";
  if (img.startsWith("./")) return "../" + img.slice(2);
  return img;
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

function renderWishlist() {
  const wishlist = getWishlist();
  const $container = $("#wishlist-container");
  $container.empty();

  if (wishlist.length === 0) {
    $container.html(
      '<p class="empty-wishlist-msg">Your wishlist is empty right now. Go save your favorite formulas!</p>',
    );
    updateBadges();
    return;
  }

  wishlist.forEach((id) => {
    const product = PRODUCTS[id];
    if (!product) return;

    const imgSrc = normalizeImgPath(product.img);

    const card = `
      <div class="product-item">
        <img src="${imgSrc}" alt="${product.name}" />
        <h3 class="product-title">${product.name}</h3>
        <p class="price">₹${product.price}</p>
        <div class="wishlist-gap">
          <button type="button" class="remove-wishlist-btn" data-id="${id}">Remove</button>
          <button type="button" class="addtocart-btn" data-id="${id}">Add To Cart</button>
        </div>
      </div>
    `;
    $container.append(card);
  });

  updateBadges();
}

$(document).on("click", ".remove-wishlist-btn", function () {
  const id = $(this).data("id");
  const updated = getWishlist().filter((item) => item !== id);
  saveWishlist(updated);
  renderWishlist();
});

$(document).on("click", ".addtocart-btn", function () {
  const $btn = $(this);
  const id = $btn.data("id");
  if (!id || !PRODUCTS[id]) return;

  const cart = getCart();
  cart[id] = (cart[id] || 0) + 1;
  saveCart(cart);
  updateBadges();

  $btn.addClass("pressed").text("Added ✓");
  setTimeout(() => {
    $btn.removeClass("pressed").text("Add To Cart");
  }, 900);
});

$(function () {
  renderWishlist();
});

window.addEventListener("pageshow", function () {
  renderWishlist();
});
