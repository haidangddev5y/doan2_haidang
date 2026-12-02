/* =====================================================================
   admin-news.js – Quản lý tin tức
   Bài viết ở trạng thái "Bản nháp" không hiển thị trên website công khai.
   ===================================================================== */

(function () {
  "use strict";

  var KEY = "tinTuc";
  var ID = "maTinTuc";

  var TRANG_THAI = {
    daDang: { label: "Đã đăng", color: "green" },
    nhap: { label: "Bản nháp", color: "gray" }
  };

  var tbody = document.getElementById("rows");
  var empty = document.getElementById("empty");
  var count = document.getElementById("result-count");
  var form = document.getElementById("form-tin-tuc");
  var formTitle = document.getElementById("form-title");
  var search = document.getElementById("search");
  var filterDanhMuc = document.getElementById("filter-danh-muc");
  var filterTrangThai = document.getElementById("filter-trang-thai");
  var confirmText = document.getElementById("confirm-text");
  var editing = null;
  var pendingDelete = null;

  function statusOf(code) {
    return TRANG_THAI[code] || { label: code, color: "gray" };
  }

  function loadFilters() {
    var seen = [];
    BP.list(KEY).forEach(function (item) {
      if (item.danhMuc && seen.indexOf(item.danhMuc) === -1) seen.push(item.danhMuc);
    });
    var html = '<option value="">Tất cả danh mục</option>';
    seen.forEach(function (value) {
      html += '<option value="' + BP.esc(value) + '">' + BP.esc(value) + "</option>";
    });
    filterDanhMuc.innerHTML = html;
  }

  function matches(item) {
    var keyword = search.value.trim().toLowerCase();
    var text = item.maTinTuc + " " + item.tieuDe;
    if (keyword && text.toLowerCase().indexOf(keyword) === -1) return false;
    if (filterDanhMuc.value && item.danhMuc !== filterDanhMuc.value) return false;
    if (filterTrangThai.value && item.trangThai !== filterTrangThai.value) return false;
    return true;
  }

  function rowHtml(item) {
    var status = statusOf(item.trangThai);
    var id = BP.esc(item[ID]);
    return (
      "<tr>" +
      '<th scope="row">' + id + "</th>" +
      "<td>" + BP.esc(item.tieuDe) + "</td>" +
      "<td>" + BP.esc(item.danhMuc) + "</td>" +
      "<td>" + BP.date(item.ngayDang) + "</td>" +
      "<td>" + BP.esc(item.tacGia) + "</td>" +
      "<td>" + BP.badge(status.label, status.color) + "</td>" +
      '<td><div class="table__actions">' +
      '<button class="link-btn" type="button" data-action="view" data-id="' + id + '">Xem trước</button>' +
      '<button class="link-btn" type="button" data-action="edit" data-id="' + id + '">Sửa</button>' +
      '<button class="link-btn link-btn--danger" type="button" data-action="delete" data-id="' + id + '">Xóa</button>' +
      "</div></td>" +
      "</tr>"
    );
  }

  function render() {
    var all = BP.list(KEY);
    var items = all.filter(matches);
    var published = all.filter(function (item) {
      return item.trangThai === "daDang";
    }).length;
    tbody.innerHTML = items.map(rowHtml).join("");
    empty.hidden = items.length > 0;
    count.textContent = items.length + " / " + all.length + " bài viết · " + published + " đã đăng công khai";
  }

  function openView(item) {
    var status = statusOf(item.trangThai);
    document.getElementById("view-title").textContent = "Xem trước " + item.maTinTuc;
    document.getElementById("view-body").innerHTML =
      '<p class="preview__meta">' +
      BP.badge(status.label, status.color) +
      "<span>" + BP.esc(item.danhMuc) + "</span>" +
      "<span>" + BP.date(item.ngayDang) + "</span>" +
      "<span>" + BP.esc(item.tacGia) + "</span>" +
      "</p>" +
      '<h3 class="preview__title">' + BP.esc(item.tieuDe) + "</h3>" +
      '<p class="preview__text"><strong>Tóm tắt: </strong>' + BP.esc(item.tomTat) + "</p>" +
      "<p>" + BP.esc(item.noiDung) + "</p>" +
      (item.trangThai === "nhap"
        ? '<p class="preview__text"><em>Bài viết đang ở trạng thái Bản nháp nên chưa hiển thị trên website.</em></p>'
        : "");
    BP.open("dlg-view");
  }

  function openForm(item) {
    editing = item ? item[ID] : null;
    form.reset();
    BP.clearErrors(form);
    if (item) {
      BP.fill(form, item);
      formTitle.textContent = "Chỉnh sửa tin " + item[ID];
    } else {
      form.elements[ID].value = BP.nextCode(KEY, ID, "TT", 2);
      formTitle.textContent = "Thêm tin tức";
    }
    BP.open("dlg-form");
  }

  document.getElementById("btn-add").addEventListener("click", function () {
    openForm(null);
  });

  tbody.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-action]");
    if (!button) return;
    var item = BP.find(KEY, ID, button.getAttribute("data-id"));
    if (!item) return;
    var action = button.getAttribute("data-action");
    if (action === "view") openView(item);
    else if (action === "edit") openForm(item);
    else if (action === "delete") {
      pendingDelete = item[ID];
      confirmText.textContent = 'Bạn có chắc muốn xóa bài viết "' + item.tieuDe + '" (' + item[ID] + ")?";
      BP.open("dlg-confirm");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = BP.validate(form, [
      { name: "maTinTuc", required: true, message: "Vui lòng nhập mã tin tức." },
      { name: "tieuDe", required: true, message: "Vui lòng nhập tiêu đề bài viết." },
      { name: "ngayDang", required: true, message: "Vui lòng chọn ngày đăng." },
      { name: "noiDung", required: true, message: "Vui lòng nhập nội dung bài viết." }
    ]);
    if (!valid) return;

    var data = BP.read(form);
    var duplicated = BP.list(KEY).some(function (item) {
      return item[ID] === data[ID] && item[ID] !== editing;
    });
    if (duplicated) {
      BP.error(form.elements[ID], "Mã tin tức này đã tồn tại.");
      return;
    }

    if (editing !== null && editing !== data[ID]) BP.remove(KEY, ID, editing);
    BP.upsert(KEY, data, ID);
    BP.close("dlg-form");
    loadFilters();
    render();
    BP.toast(editing !== null ? "Đã cập nhật tin " + data[ID] : "Đã thêm tin " + data[ID]);
    editing = null;
  });

  document.getElementById("confirm-ok").addEventListener("click", function () {
    if (pendingDelete === null) return;
    BP.remove(KEY, ID, pendingDelete);
    pendingDelete = null;
    BP.close("dlg-confirm");
    loadFilters();
    render();
    BP.toast("Đã xóa tin tức.");
  });

  search.addEventListener("input", render);
  filterDanhMuc.addEventListener("change", render);
  filterTrangThai.addEventListener("change", render);
  document.getElementById("filter-form").addEventListener("reset", function () {
    window.setTimeout(render, 0);
  });

  loadFilters();
  BP.bindDialogs();
  BP.skeleton(tbody, 5, 7);
  window.setTimeout(render, 260);
})();
