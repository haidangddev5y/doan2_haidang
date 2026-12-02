/* =====================================================================
   admin-classes.js – Quản lý lớp học
   Liên kết lớp với khóa học, giáo viên phụ trách và phòng học.
   ===================================================================== */

(function () {
  "use strict";

  var KEY = "lopHoc";
  var ID = "maLop";

  var TRANG_THAI = {
    sapKhaiGiang: { label: "Sắp khai giảng", color: "blue" },
    dangHoc: { label: "Đang học", color: "green" },
    ketThuc: { label: "Đã kết thúc", color: "gray" }
  };

  var tbody = document.getElementById("rows");
  var empty = document.getElementById("empty");
  var count = document.getElementById("result-count");
  var form = document.getElementById("form-lop-hoc");
  var formTitle = document.getElementById("form-title");
  var search = document.getElementById("search");
  var filterKhoaHoc = document.getElementById("filter-khoa-hoc");
  var filterTrangThai = document.getElementById("filter-trang-thai");
  var confirmText = document.getElementById("confirm-text");
  var editing = null;
  var pendingDelete = null;

  function statusOf(code) {
    return TRANG_THAI[code] || { label: code, color: "gray" };
  }

  function loadOptions() {
    BP.fillOptions(filterKhoaHoc, BP.list("khoaHoc"), "maKhoaHoc", function (item) {
      return item.maKhoaHoc + " – " + item.tenKhoaHoc;
    }, "Tất cả khóa học");

    BP.fillOptions(form.elements.maKhoaHoc, BP.list("khoaHoc"), "maKhoaHoc", function (item) {
      return item.maKhoaHoc + " – " + item.tenKhoaHoc;
    }, "— Chọn khóa học —");

    BP.fillOptions(form.elements.maGiaoVien, BP.list("giaoVien"), "maGiaoVien", function (item) {
      return item.hoTen + " (" + item.maGiaoVien + ")";
    }, "— Chọn giáo viên —");

    BP.fillOptions(form.elements.maPhongHoc, BP.list("phongHoc"), "maPhongHoc", function (item) {
      return item.tenPhong + " – sức chứa " + item.sucChua;
    }, "— Chọn phòng học —");
  }

  function matches(item) {
    var keyword = search.value.trim().toLowerCase();
    var text = item.maLop + " " + item.tenLop;
    if (keyword && text.toLowerCase().indexOf(keyword) === -1) return false;
    if (filterKhoaHoc.value && item.maKhoaHoc !== filterKhoaHoc.value) return false;
    if (filterTrangThai.value && item.trangThai !== filterTrangThai.value) return false;
    return true;
  }

  function rowHtml(item) {
    var status = statusOf(item.trangThai);
    var id = BP.esc(item[ID]);
    var khoaHoc = BP.lookup("khoaHoc", "maKhoaHoc", item.maKhoaHoc, "tenKhoaHoc");
    var giaoVien = BP.lookup("giaoVien", "maGiaoVien", item.maGiaoVien, "hoTen");
    var phong = BP.lookup("phongHoc", "maPhongHoc", item.maPhongHoc, "tenPhong");

    return (
      "<tr>" +
      '<th scope="row">' + id + "</th>" +
      "<td>" + BP.esc(item.tenLop) + "</td>" +
      "<td>" + BP.esc(khoaHoc || "—") + "</td>" +
      "<td>" + BP.esc(giaoVien || "—") + "</td>" +
      "<td>" + BP.esc(phong || "—") + "</td>" +
      '<td><meter min="0" max="' + BP.esc(item.siSoToiDa) + '" value="' + BP.esc(item.siSoHienTai) + '">' +
      item.siSoHienTai + "/" + item.siSoToiDa + "</meter> " + item.siSoHienTai + "/" + item.siSoToiDa + "</td>" +
      "<td>" + BP.date(item.ngayBatDau) + "</td>" +
      "<td>" + BP.badge(status.label, status.color) +
      " " + (item.congKhai ? BP.badge("Công khai", "purple") : BP.badge("Đang ẩn", "gray")) + "</td>" +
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
    count.textContent = items.length + " / " + all.length + " lớp học";
  }

  function openView(item) {
    var rows = [
      ["Mã lớp", item.maLop],
      ["Tên lớp", item.tenLop],
      ["Khóa học", BP.lookup("khoaHoc", "maKhoaHoc", item.maKhoaHoc, "tenKhoaHoc") || "—"],
      ["Giáo viên phụ trách", BP.lookup("giaoVien", "maGiaoVien", item.maGiaoVien, "hoTen") || "—"],
      ["Phòng học", BP.lookup("phongHoc", "maPhongHoc", item.maPhongHoc, "tenPhong") || "—"],
      ["Ngày bắt đầu", BP.date(item.ngayBatDau)],
      ["Ngày kết thúc", BP.date(item.ngayKetThuc)],
      ["Sĩ số", item.siSoHienTai + " / " + item.siSoToiDa + " học viên"],
      ["Trạng thái", statusOf(item.trangThai).label],
      ["Hiển thị website", item.congKhai ? "Công khai" : "Đang ẩn"]
    ];
    document.getElementById("view-title").textContent = "Thông tin lớp " + item.maLop;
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
      formTitle.textContent = "Chỉnh sửa lớp " + item[ID];
    } else {
      form.elements[ID].value = BP.nextCode(KEY, ID, "LH", 2);
      form.elements.siSoHienTai.value = 0;
      form.elements.congKhai.checked = true;
      formTitle.textContent = "Thêm lớp học";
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
      var students = BP.list("hocVien").filter(function (student) {
        return student.maLop === item[ID];
      }).length;
      var sessions = BP.list("lichHoc").filter(function (schedule) {
        return schedule.maLop === item[ID];
      }).length;
      confirmText.textContent =
        'Bạn có chắc muốn xóa lớp "' + item.tenLop + '" (' + item[ID] + ")?" +
        (students || sessions ? " Hiện có " + students + " học viên và " + sessions + " buổi học gắn với lớp này." : "");
      BP.open("dlg-confirm");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = BP.validate(form, [
      { name: "maLop", required: true, message: "Vui lòng nhập mã lớp." },
      { name: "tenLop", required: true, message: "Vui lòng nhập tên lớp." },
      { name: "maKhoaHoc", required: true, message: "Vui lòng chọn khóa học." },
      { name: "maGiaoVien", required: true, message: "Vui lòng chọn giáo viên phụ trách." },
      { name: "maPhongHoc", required: true, message: "Vui lòng chọn phòng học." },
      { name: "ngayBatDau", required: true, message: "Vui lòng chọn ngày bắt đầu." },
      { name: "siSoToiDa", required: true, number: true, message: "Sĩ số tối đa phải lớn hơn 0." }
    ]);
    if (!valid) return;

    var data = BP.read(form);

    if (data.ngayKetThuc && data.ngayBatDau && data.ngayKetThuc < data.ngayBatDau) {
      BP.error(form.elements.ngayKetThuc, "Ngày kết thúc phải sau ngày bắt đầu.");
      return;
    }
    if (Number(data.siSoHienTai) > Number(data.siSoToiDa)) {
      BP.error(form.elements.siSoHienTai, "Sĩ số hiện tại không được vượt sĩ số tối đa.");
      return;
    }

    var duplicated = BP.list(KEY).some(function (item) {
      return item[ID] === data[ID] && item[ID] !== editing;
    });
    if (duplicated) {
      BP.error(form.elements[ID], "Mã lớp này đã tồn tại.");
      return;
    }

    if (editing !== null && editing !== data[ID]) BP.remove(KEY, ID, editing);
    BP.upsert(KEY, data, ID);
    BP.close("dlg-form");
    render();
    BP.toast(editing !== null ? "Đã cập nhật lớp " + data[ID] : "Đã thêm lớp " + data[ID]);
    editing = null;
  });

  document.getElementById("confirm-ok").addEventListener("click", function () {
    if (pendingDelete === null) return;
    BP.remove(KEY, ID, pendingDelete);
    pendingDelete = null;
    BP.close("dlg-confirm");
    render();
    BP.toast("Đã xóa lớp học.");
  });

  search.addEventListener("input", render);
  filterKhoaHoc.addEventListener("change", render);
  filterTrangThai.addEventListener("change", render);
  document.getElementById("filter-form").addEventListener("reset", function () {
    window.setTimeout(render, 0);
  });

  loadOptions();
  BP.bindDialogs();
  BP.skeleton(tbody, 5, 9);
  window.setTimeout(render, 260);
})();
