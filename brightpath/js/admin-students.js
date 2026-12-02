/* =====================================================================
   admin-students.js – Quản lý hồ sơ học viên
   Chỉ quản trị viên quản lý dữ liệu; không có tài khoản đăng nhập học viên.
   ===================================================================== */

(function () {
  "use strict";

  var KEY = "hocVien";
  var ID = "maHocVien";

  var TRANG_THAI = {
    dangHoc: { label: "Đang học", color: "green" },
    choXepLop: { label: "Chờ xếp lớp", color: "yellow" },
    ketThuc: { label: "Đã kết thúc", color: "gray" }
  };

  var tbody = document.getElementById("rows");
  var empty = document.getElementById("empty");
  var count = document.getElementById("result-count");
  var form = document.getElementById("form-hoc-vien");
  var formTitle = document.getElementById("form-title");
  var search = document.getElementById("search");
  var filterLop = document.getElementById("filter-lop");
  var filterTrangThai = document.getElementById("filter-trang-thai");
  var confirmText = document.getElementById("confirm-text");
  var editing = null;
  var pendingDelete = null;

  function statusOf(code) {
    return TRANG_THAI[code] || { label: code, color: "gray" };
  }

  function loadOptions() {
    BP.fillOptions(filterLop, BP.list("lopHoc"), "maLop", function (item) {
      return item.maLop + " – " + item.tenLop;
    }, "Tất cả lớp");

    BP.fillOptions(form.elements.maLop, BP.list("lopHoc"), "maLop", function (item) {
      return item.maLop + " – " + item.tenLop;
    }, "— Chưa xếp lớp —");
  }

  function matches(item) {
    var keyword = search.value.trim().toLowerCase();
    var text = item.maHocVien + " " + item.hoTen + " " + item.soDienThoai;
    if (keyword && text.toLowerCase().indexOf(keyword) === -1) return false;
    if (filterLop.value && item.maLop !== filterLop.value) return false;
    if (filterTrangThai.value && item.trangThai !== filterTrangThai.value) return false;
    return true;
  }

  function rowHtml(item) {
    var status = statusOf(item.trangThai);
    var id = BP.esc(item[ID]);
    var lop = BP.lookup("lopHoc", "maLop", item.maLop, "tenLop");
    return (
      "<tr>" +
      '<th scope="row">' + id + "</th>" +
      "<td>" + BP.esc(item.hoTen) + "</td>" +
      "<td>" + BP.date(item.ngaySinh) + "</td>" +
      "<td>" + BP.esc(item.soDienThoai) + "<br />" + BP.esc(item.email) + "</td>" +
      "<td>" + BP.esc(lop || "Chưa xếp lớp") + "</td>" +
      "<td>" + BP.date(item.ngayDangKy) + "</td>" +
      "<td>" + BP.badge(status.label, status.color) + "</td>" +
      '<td><div class="table__actions">' +
      '<button class="link-btn" type="button" data-action="view" data-id="' + id + '">Hồ sơ</button>' +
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
    count.textContent = items.length + " / " + all.length + " học viên";
  }

  function openView(item) {
    var rows = [
      ["Mã học viên", item.maHocVien],
      ["Họ và tên", item.hoTen],
      ["Giới tính", item.gioiTinh],
      ["Ngày sinh", BP.date(item.ngaySinh)],
      ["Số điện thoại", item.soDienThoai],
      ["Email", item.email],
      ["Địa chỉ", item.diaChi],
      ["Lớp đang theo học", BP.lookup("lopHoc", "maLop", item.maLop, "tenLop") || "Chưa xếp lớp"],
      ["Ngày đăng ký", BP.date(item.ngayDangKy)],
      ["Trạng thái hồ sơ", statusOf(item.trangThai).label]
    ];
    document.getElementById("view-title").textContent = "Hồ sơ học viên " + item.maHocVien;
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
      formTitle.textContent = "Chỉnh sửa học viên " + item[ID];
    } else {
      form.elements[ID].value = BP.nextCode(KEY, ID, "HV", 3);
      formTitle.textContent = "Thêm học viên";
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
      confirmText.textContent = 'Bạn có chắc muốn xóa hồ sơ học viên "' + item.hoTen + '" (' + item[ID] + ")?";
      BP.open("dlg-confirm");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = BP.validate(form, [
      { name: "maHocVien", required: true, message: "Vui lòng nhập mã học viên." },
      { name: "hoTen", required: true, message: "Vui lòng nhập họ và tên." },
      { name: "ngaySinh", required: true, message: "Vui lòng chọn ngày sinh." },
      { name: "soDienThoai", required: true, pattern: "phone", message: "Số điện thoại chưa đúng định dạng." },
      { name: "email", pattern: "email", message: "Email chưa đúng định dạng." }
    ]);
    if (!valid) return;

    var data = BP.read(form);
    var duplicated = BP.list(KEY).some(function (item) {
      return item[ID] === data[ID] && item[ID] !== editing;
    });
    if (duplicated) {
      BP.error(form.elements[ID], "Mã học viên này đã tồn tại.");
      return;
    }

    if (editing !== null && editing !== data[ID]) BP.remove(KEY, ID, editing);
    BP.upsert(KEY, data, ID);
    BP.close("dlg-form");
    render();
    BP.toast(editing !== null ? "Đã cập nhật học viên " + data[ID] : "Đã thêm học viên " + data[ID]);
    editing = null;
  });

  document.getElementById("confirm-ok").addEventListener("click", function () {
    if (pendingDelete === null) return;
    BP.remove(KEY, ID, pendingDelete);
    pendingDelete = null;
    BP.close("dlg-confirm");
    render();
    BP.toast("Đã xóa hồ sơ học viên.");
  });

  search.addEventListener("input", render);
  filterLop.addEventListener("change", render);
  filterTrangThai.addEventListener("change", render);
  document.getElementById("filter-form").addEventListener("reset", function () {
    window.setTimeout(render, 0);
  });

  loadOptions();
  BP.bindDialogs();
  BP.skeleton(tbody, 5, 8);
  window.setTimeout(render, 260);
})();
