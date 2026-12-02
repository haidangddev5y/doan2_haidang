/* =====================================================================
   admin-teachers.js – Quản lý giáo viên
   Hồ sơ chuyên môn và trạng thái công khai hồ sơ trên website.
   ===================================================================== */

(function () {
  "use strict";

  var KEY = "giaoVien";
  var ID = "maGiaoVien";

  var tbody = document.getElementById("rows");
  var empty = document.getElementById("empty");
  var count = document.getElementById("result-count");
  var form = document.getElementById("form-giao-vien");
  var formTitle = document.getElementById("form-title");
  var search = document.getElementById("search");
  var filterChuyenMon = document.getElementById("filter-chuyen-mon");
  var filterCongKhai = document.getElementById("filter-cong-khai");
  var confirmText = document.getElementById("confirm-text");
  var editing = null;
  var pendingDelete = null;

  function loadFilters() {
    var seen = [];
    BP.list(KEY).forEach(function (item) {
      if (item.chuyenMon && seen.indexOf(item.chuyenMon) === -1) seen.push(item.chuyenMon);
    });
    var html = '<option value="">Tất cả chuyên môn</option>';
    seen.forEach(function (value) {
      html += '<option value="' + BP.esc(value) + '">' + BP.esc(value) + "</option>";
    });
    filterChuyenMon.innerHTML = html;
  }

  function matches(item) {
    var keyword = search.value.trim().toLowerCase();
    var text = item.maGiaoVien + " " + item.hoTen + " " + item.chuyenMon;
    if (keyword && text.toLowerCase().indexOf(keyword) === -1) return false;
    if (filterChuyenMon.value && item.chuyenMon !== filterChuyenMon.value) return false;
    if (filterCongKhai.value && String(Boolean(item.congKhai)) !== filterCongKhai.value) return false;
    return true;
  }

  function rowHtml(item) {
    var id = BP.esc(item[ID]);
    return (
      "<tr>" +
      '<th scope="row">' + id + "</th>" +
      "<td>" + BP.esc(item.hoTen) + "</td>" +
      "<td>" + BP.esc(item.chuyenMon) + "</td>" +
      "<td>" + BP.esc(item.trinhDo) + "</td>" +
      "<td>" + BP.esc(item.soNamKinhNghiem) + " năm</td>" +
      "<td>" + BP.esc(item.soDienThoai) + "<br />" + BP.esc(item.email) + "</td>" +
      "<td>" + (item.congKhai ? BP.badge("Công khai", "purple") : BP.badge("Đang ẩn", "gray")) + "</td>" +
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
    count.textContent = items.length + " / " + all.length + " giáo viên";
  }

  function openView(item) {
    var classes = BP.list("lopHoc").filter(function (lop) {
      return lop.maGiaoVien === item.maGiaoVien;
    }).length;
    var rows = [
      ["Mã giáo viên", item.maGiaoVien],
      ["Họ và tên", item.hoTen],
      ["Giới tính", item.gioiTinh],
      ["Năm sinh", item.namSinh],
      ["Email", item.email],
      ["Số điện thoại", item.soDienThoai],
      ["Chuyên môn", item.chuyenMon],
      ["Trình độ chuyên môn", item.trinhDo],
      ["Số năm kinh nghiệm", item.soNamKinhNghiem + " năm"],
      ["Lớp đang phụ trách", classes + " lớp"],
      ["Giới thiệu", item.gioiThieu],
      ["Hiển thị website", item.congKhai ? "Công khai" : "Đang ẩn"]
    ];
    document.getElementById("view-title").textContent = "Chi tiết giáo viên " + item.maGiaoVien;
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
      formTitle.textContent = "Chỉnh sửa giáo viên " + item[ID];
    } else {
      form.elements[ID].value = BP.nextCode(KEY, ID, "GV", 2);
      form.elements.congKhai.checked = true;
      formTitle.textContent = "Thêm giáo viên";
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
      confirmText.textContent = 'Bạn có chắc muốn xóa giáo viên "' + item.hoTen + '" (' + item[ID] + ")?";
      BP.open("dlg-confirm");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = BP.validate(form, [
      { name: "maGiaoVien", required: true, message: "Vui lòng nhập mã giáo viên." },
      { name: "hoTen", required: true, message: "Vui lòng nhập họ và tên." },
      { name: "chuyenMon", required: true, message: "Vui lòng nhập chuyên môn." },
      { name: "email", pattern: "email", message: "Email chưa đúng định dạng." },
      { name: "soDienThoai", pattern: "phone", message: "Số điện thoại chưa đúng định dạng." },
      { name: "namSinh", number: true, message: "Năm sinh không hợp lệ." }
    ]);
    if (!valid) return;

    var data = BP.read(form);
    var duplicated = BP.list(KEY).some(function (item) {
      return item[ID] === data[ID] && item[ID] !== editing;
    });
    if (duplicated) {
      BP.error(form.elements[ID], "Mã giáo viên này đã tồn tại.");
      return;
    }

    if (editing !== null && editing !== data[ID]) BP.remove(KEY, ID, editing);
    BP.upsert(KEY, data, ID);
    BP.close("dlg-form");
    loadFilters();
    render();
    BP.toast(editing !== null ? "Đã cập nhật giáo viên " + data[ID] : "Đã thêm giáo viên " + data[ID]);
    editing = null;
  });

  document.getElementById("confirm-ok").addEventListener("click", function () {
    if (pendingDelete === null) return;
    BP.remove(KEY, ID, pendingDelete);
    pendingDelete = null;
    BP.close("dlg-confirm");
    loadFilters();
    render();
    BP.toast("Đã xóa giáo viên.");
  });

  search.addEventListener("input", render);
  filterChuyenMon.addEventListener("change", render);
  filterCongKhai.addEventListener("change", render);
  document.getElementById("filter-form").addEventListener("reset", function () {
    window.setTimeout(render, 0);
  });

  loadFilters();
  BP.bindDialogs();
  BP.skeleton(tbody, 5, 8);
  window.setTimeout(render, 260);
})();
