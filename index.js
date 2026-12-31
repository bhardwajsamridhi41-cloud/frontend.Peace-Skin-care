function toggleMenu() {
  document.querySelector(".navbar").classList.toggle("active");
}

document.addEventListener("click", function (e) {
  const navbar = document.querySelector(".navbar");
  const menuBtn = document.getElementById("menu");

  if (!navbar.contains(e.target) && !menuBtn.contains(e.target)) {
    navbar.classList.remove("active");
  }
});

$(".header-icons a").click(function () {
  var clicked = $(this);

  clicked.addClass("pressed");

  setTimeout(function () {
    clicked.removeClass("pressed");
  }, 100);
});

const CART_KEY = "peace_cart";

function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY));
    if (!raw || Array.isArray(raw)) return {};
    return raw;
  } catch {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartBadge() {
  const cart = getCart();
  const totalQty = Object.values(cart).reduce(
    (sum, qty) => sum + (Number(qty) || 0),
    0,
  );
  $(".cart-count").text(totalQty);
}

function renderStepper($target, id, qty) {
  const stepper = $(`
    <div class="qty-stepper" data-id="${id}">
      <button type="button" class="qty-minus">-</button>
      <span class="qty-count">${qty}</span>
      <button type="button" class="qty-plus">+</button>
    </div>
  `);
  $target.replaceWith(stepper);
}

$(document).on("click", ".cart-btn", function () {
  const btn = $(this);
  const id = btn.data("id") || btn.attr("id");
  if (!id) return;

  const cart = getCart();
  cart[id] = (Number(cart[id]) || 0) + 1;
  saveCart(cart);
  updateCartBadge();

  renderStepper(btn, id, cart[id]);
});

$(document).on("click", ".qty-plus", function () {
  const btn = $(this);
  const stepper = btn.closest(".qty-stepper");
  const id = stepper.data("id");
  if (!id) return;

  btn.addClass("pressed");
  setTimeout(() => btn.removeClass("pressed"), 100);

  const cart = getCart();
  cart[id] = (Number(cart[id]) || 0) + 1;
  saveCart(cart);
  updateCartBadge();

  stepper.find(".qty-count").text(cart[id]);
});

$(document).on("click", ".qty-minus", function () {
  const btn = $(this);
  const stepper = btn.closest(".qty-stepper");
  const id = stepper.data("id");
  if (!id) return;

  btn.addClass("pressed");
  setTimeout(() => btn.removeClass("pressed"), 100);

  const cart = getCart();
  cart[id] = (Number(cart[id]) || 0) - 1;

  if (cart[id] <= 0) {
    delete cart[id];
    saveCart(cart);
    updateCartBadge();
    $(".product-action").removeClass("addtocart");
    stepper.replaceWith(
      `<button class="cart-btn" id="${id}">Add to Cart</button>`,
    );
  } else {
    saveCart(cart);
    updateCartBadge();
    stepper.find(".qty-count").text(cart[id]);
  }
});

$(document).on("click", ".addtocart-btn", function () {
  const $btn = $(this);
  const id = $btn.data("id");
  if (!id) return;

  const cart = getCart();
  cart[id] = (Number(cart[id]) || 0) + 1;
  saveCart(cart);
  updateCartBadge();

  $btn.addClass("pressed").text("Added ✓");
  setTimeout(() => {
    $btn.removeClass("pressed").text("Add To Cart");
  }, 900);
});

const WISHLIST_KEY = "peace_wishlist";

function getWishlist() {
  return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
}

function saveWishlist(list) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
}

function updateWishlistBadge() {
  const count = getWishlist().length;
  $(".wishlist-count").text(count);
}

function syncWishlistButtons() {
  const saved = new Set(getWishlist());
  $(".wishlist-btn").each(function () {
    const id = $(this).data("id");
    const isActive = saved.has(id);
    $(this)
      .toggleClass("active", isActive)
      .text(isActive ? "♥️" : "♡");
  });
}

function syncCartSteppersOnLoad() {
  const cart = getCart();
  Object.keys(cart).forEach((id) => {
    const qty = Number(cart[id]) || 0;
    if (qty <= 0) return;

    const $btn = $(
      '.cart-btn[id="' + id + '"], .cart-btn[data-id="' + id + '"]',
    ).first();
    if ($btn.length) {
      renderStepper($btn, id, qty);
    }
  });
}

$(document).on("click", ".wishlist-btn", function () {
  const btn = $(this);
  const id = btn.data("id");
  if (!id) return;

  btn.addClass("pressed");
  setTimeout(() => btn.removeClass("pressed"), 100);

  let wishlist = getWishlist();
  const isNowActive = !btn.hasClass("active");

  btn.toggleClass("active", isNowActive);
  btn.text(isNowActive ? "♥️" : "♡");

  if (isNowActive) {
    if (!wishlist.includes(id)) wishlist.push(id);
  } else {
    wishlist = wishlist.filter((item) => item !== id);
  }

  saveWishlist(wishlist);
  updateWishlistBadge();
});

$(function () {
  syncWishlistButtons();
  updateWishlistBadge();
  updateCartBadge();
  syncCartSteppersOnLoad();
});
