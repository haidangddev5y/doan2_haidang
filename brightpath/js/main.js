/* =====================================================================
   main.js – Xử lý tương tác cho toàn bộ website
   Chỉ xử lý hành vi; nội dung đã được viết sẵn bằng HTML.
   ===================================================================== */

(function () {
  /* ---------- Menu điều hướng trên thiết bị nhỏ ---------- */
  var menuToggle = document.getElementById("menu-toggle");
  var mainNav = document.getElementById("main-nav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", function () {
      var isOpen = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  /* ---------- Sidebar khu vực quản trị ---------- */
  var sidebar = document.getElementById("sidebar");
  var sidebarToggle = document.getElementById("sidebar-toggle");
  var overlay = document.getElementById("overlay");

  function closeSidebar() {
    if (!sidebar || !overlay) return;
    sidebar.classList.remove("is-open");
    overlay.hidden = true;
  }

  if (sidebar && sidebarToggle && overlay) {
    sidebarToggle.addEventListener("click", function () {
      sidebar.classList.add("is-open");
      overlay.hidden = false;
    });
    overlay.addEventListener("click", closeSidebar);
  }
})();
