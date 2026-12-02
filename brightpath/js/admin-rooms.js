/* =====================================================================
   admin-rooms.js – Quản lý phòng học
   ===================================================================== */

(function () {
  "use strict";

  var KEY = "phongHoc";
  var ID = "maPhongHoc";

  var TRANG_THAI = {
    dangSuDung: { label: "Đang sử dụng", color: "green" },
    trong: { label: "Đang trống", color: "blue" },
    baoTri: { label: "Bảo trì", color: "yellow" }
  };

  var tbody = document.getElementById("rows");
  var empty = document.getElementById("empty");
  var count = document.getElementById("result-count");
  var form = document.getElementById("form-phong-hoc");
  var formTitle = document.getElementById("form-title");
  var search = document.getElementById("search");
  var filterTrangThai = document.getElementById("filter-trang-thai");
  var confirmText = document.getElementById("confirm-text");
  var editing = null;
  var pendingDelete = null;

  function statusOf(code) {
    return TRANG_THAI[code] || { label: code, color: "gray" };
  }

  function matches(item) {
    var keyword = search.value.trim().toLowerCase();
    var text = item.maPhongHoc + " " + item.tenPhong + " " + item.viTri;
    if (keyword && text.toLowerCase().indexOf(keyword) === -1) return false;
    if (filterTrangThai.value && item.trangThai !== filterTrangThai.value) return false;
    return true;
  }

  function rowHtml(item) {
    var status = statusOf(item.trangThai);
    var id = BP.esc(item[ID]);
    return (
      "<tr>" +
      '<th scope="row">' + id + "</th>" +
      "<td>" + BP.esc(item.tenPhong) + "</td>" +
      "<td>" + BP.esc(item.sucChua) + " chỗ</td>" +
      "<td>" + BP.esc(item.viTri) + "</td>" +
      "<td>" + BP.esc(item.trangBi) + "</td>" +
      "<td>" + BP.badge(status.label, status.color) + "</td>" +
      '<td><div class="table__actions">' +
      '<button class="link-btn" type="button" data-action="view" data-id="' + id + '">Xem</button>' +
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
    count.textContent = items.length + " / " + all.length + " phòng học";
  }

  function openView(item) {
    var classes = BP.list("lopHoc").filter(function (lop) {
      return lop.maPhongHoc === item.maPhongHoc;
    }).length;
    var rows = [
      ["Mã phòng", item.maPhongHoc],
      ["Tên phòng", item.tenPhong],
      ["Sức chứa", item.sucChua + " học viên"],
      ["Vị trí", item.viTri],
      ["Trang thiết bị", item.trangBi],
      ["Trạng thái", statusOf(item.trangThai).label],
      ["Lớp đang gán", classes + " lớp"]
    ];
    document.getElementById("view-title").textContent = "Thông tin " + item.tenPhong;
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
      formTitle.textContent = "Chỉnh sửa " + item.tenPhong;
    } else {
      form.elements[ID].value = BP.nextCode(KEY, ID, "P", 3);
      formTitle.textContent = "Thêm phòng học";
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
      var classes = BP.list("lopHoc").filter(function (lop) {
        return lop.maPhongHoc === item[ID];
      }).length;
      confirmText.textContent =
        'Bạn có chắc muốn xóa "' + item.tenPhong + '" (' + item[ID] + ")?" +
        (classes ? " Hiện có " + classes + " lớp đang gán vào phòng này." : "");
      BP.open("dlg-confirm");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = BP.validate(form, [
      { name: "maPhongHoc", required: true, message: "Vui lòng nhập mã phòng." },
      { name: "tenPhong", required: true, message: "Vui lòng nhập tên phòng." },
      { name: "sucChua", required: true, number: true, message: "Sức chứa phải lớn hơn 0." },
      { name: "viTri", required: true, message: "Vui lòng nhập vị trí phòng." }
    ]);
    if (!valid) return;

    var data = BP.read(form);
    var duplicated = BP.list(KEY).some(function (item) {
      return item[ID] === data[ID] && item[ID] !== editing;
    });
    if (duplicated) {
      BP.error(form.elements[ID], "Mã phòng này đã tồn tại.");
      return;
    }

    if (editing !== null && editing !== data[ID]) BP.remove(KEY, ID, editing);
    BP.upsert(KEY, data, ID);
    BP.close("dlg-form");
    render();
    BP.toast(editing !== null ? "Đã cập nhật phòng " + data[ID] : "Đã thêm phòng " + data[ID]);
    editing = null;
  });

  document.getElementById("confirm-ok").addEventListener("click", function () {
    if (pendingDelete === null) return;
    BP.remove(KEY, ID, pendingDelete);
    pendingDelete = null;
    BP.close("dlg-confirm");
    render();
    BP.toast("Đã xóa phòng học.");
  });

  search.addEventListener("input", render);
  filterTrangThai.addEventListener("change", render);
  document.getElementById("filter-form").addEventListener("reset", function () {
    window.setTimeout(render, 0);
  });

  BP.bindDialogs();
  BP.skeleton(tbody, 5, 7);
  window.setTimeout(render, 260);
})();
