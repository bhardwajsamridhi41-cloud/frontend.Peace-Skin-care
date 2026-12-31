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
