/* =====================================================================
   admin-courses.js – Quản lý khóa học (thêm, sửa, xóa, xem chi tiết)
   Dữ liệu đọc/ghi qua BP (admin-store.js), lưu trong localStorage.
   ===================================================================== */

(function () {
  "use strict";

  var KEY = "khoaHoc";
  var ID = "maKhoaHoc";

  var TRANG_THAI = {
    dangMo: { label: "Đang mở", color: "green" },
    tamDung: { label: "Tạm ngưng", color: "yellow" },
    ngung: { label: "Đã ngừng", color: "gray" }
  };

  var tbody = document.getElementById("rows");
  var empty = document.getElementById("empty");
  var count = document.getElementById("result-count");
  var form = document.getElementById("form-khoa-hoc");
  var formTitle = document.getElementById("form-title");
  var search = document.getElementById("search");
  var filterTrinhDo = document.getElementById("filter-trinh-do");
  var filterTrangThai = document.getElementById("filter-trang-thai");
  var confirmText = document.getElementById("confirm-text");
  var editing = null;
  var pendingDelete = null;

  function statusOf(code) {
    return TRANG_THAI[code] || { label: code, color: "gray" };
  }

  function matches(item) {
    var keyword = search.value.trim().toLowerCase();
    if (keyword && (item.maKhoaHoc + " " + item.tenKhoaHoc).toLowerCase().indexOf(keyword) === -1) return false;
    if (filterTrinhDo.value && item.trinhDo !== filterTrinhDo.value) return false;
    if (filterTrangThai.value && item.trangThai !== filterTrangThai.value) return false;
    return true;
  }

  function rowHtml(item) {
    var status = statusOf(item.trangThai);
    var id = BP.esc(item[ID]);
    return (
      "<tr>" +
      '<th scope="row">' + id + "</th>" +
      "<td>" + BP.esc(item.tenKhoaHoc) + "</td>" +
      "<td>" + BP.esc(item.ngonNgu) + "</td>" +
      "<td>" + BP.esc(item.trinhDo) + "</td>" +
      "<td>" + BP.esc(item.thoiLuong) + " buổi</td>" +
      "<td>" + BP.money(item.hocPhi) + "</td>" +
      "<td>" + BP.badge(status.label, status.color) + "</td>" +
      '<td><div class="table__actions">' +
      '<button class="link-btn" type="button" data-action="view" data-id="' + id + '">Chi tiết</button>' +
      '<button class="link-btn" type="button" data-action="edit" data-id="' + id + '">Sửa</button>' +
      '<button class="link-btn link-btn--danger" type="button" data-action="delete" data-id="' + id + '">Xóa</button>' +
      "</div></td>" +
      "</tr>"
    );
  }

  function render() {
    var all = BP.list(KEY);
    var items = all.filter(matches);
    tbody.innerHTML = items.map(rowHtml).join("");
    empty.hidden = items.length > 0;
    count.textContent = items.length + " / " + all.length + " khóa học";
  }

  function openView(item) {
    var rows = [
      ["Mã khóa học", item.maKhoaHoc],
      ["Tên khóa học", item.tenKhoaHoc],
      ["Ngôn ngữ", item.ngonNgu],
      ["Trình độ", item.trinhDo],
      ["Thời lượng", item.thoiLuong + " buổi"],
      ["Học phí", BP.money(item.hocPhi)],
      ["Trạng thái", statusOf(item.trangThai).label],
      ["Mô tả", item.moTa]
    ];
    document.getElementById("view-title").textContent = "Chi tiết khóa học " + item.maKhoaHoc;
    document.getElementById("view-body").innerHTML = rows
      .map(function (row) {
        return "<dt>" + BP.esc(row[0]) + "</dt><dd>" + BP.esc(row[1]) + "</dd>";
      })
      .join("");
    BP.open("dlg-view");
  }

  function openForm(item) {
    editing = item ? item[ID] : null;
    form.reset();
    BP.clearErrors(form);
    if (item) {
      BP.fill(form, item);
      formTitle.textContent = "Chỉnh sửa khóa học " + item[ID];
    } else {
      form.elements[ID].value = BP.nextCode(KEY, ID, "KH", 2);
      formTitle.textContent = "Thêm khóa học";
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
      confirmText.textContent = 'Bạn có chắc muốn xóa khóa học "' + item.tenKhoaHoc + '" (' + item[ID] + ")?";
      BP.open("dlg-confirm");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = BP.validate(form, [
      { name: "maKhoaHoc", required: true, message: "Vui lòng nhập mã khóa học." },
      { name: "tenKhoaHoc", required: true, message: "Vui lòng nhập tên khóa học." },
      { name: "thoiLuong", required: true, number: true, message: "Thời lượng phải lớn hơn 0 buổi." },
      { name: "hocPhi", required: true, number: true, message: "Học phí phải lớn hơn 0." }
    ]);
    if (!valid) return;

    var data = BP.read(form);
    var duplicated = BP.list(KEY).some(function (item) {
      return item[ID] === data[ID] && item[ID] !== editing;
    });
    if (duplicated) {
      BP.error(form.elements[ID], "Mã khóa học này đã tồn tại.");
      return;
    }

    if (editing !== null && editing !== data[ID]) BP.remove(KEY, ID, editing);
    BP.upsert(KEY, data, ID);
    BP.close("dlg-form");
    render();
    BP.toast(editing !== null ? "Đã cập nhật khóa học " + data[ID] : "Đã thêm khóa học " + data[ID]);
    editing = null;
  });

  document.getElementById("confirm-ok").addEventListener("click", function () {
    if (pendingDelete === null) return;
    BP.remove(KEY, ID, pendingDelete);
    pendingDelete = null;
    BP.close("dlg-confirm");
    render();
    BP.toast("Đã xóa khóa học.");
  });

  search.addEventListener("input", render);
  filterTrinhDo.addEventListener("change", render);
  filterTrangThai.addEventListener("change", render);
  document.getElementById("filter-form").addEventListener("reset", function () {
    window.setTimeout(render, 0);
  });

  BP.bindDialogs();
  BP.skeleton(tbody, 5, 8);
  window.setTimeout(render, 260);
})();
