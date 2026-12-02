/* =====================================================================
   admin-schedules.js – Quản lý lịch học
   Kiểm tra trùng phòng và trùng lớp trong cùng thứ, cùng khung giờ.
   ===================================================================== */

(function () {
  "use strict";

  var KEY = "lichHoc";
  var ID = "maLichHoc";

  var THU = {
    "2": "Thứ 2",
    "3": "Thứ 3",
    "4": "Thứ 4",
    "5": "Thứ 5",
    "6": "Thứ 6",
    "7": "Thứ 7",
    "8": "Chủ nhật"
  };

  var tbody = document.getElementById("rows");
  var empty = document.getElementById("empty");
  var count = document.getElementById("result-count");
  var form = document.getElementById("form-lich-hoc");
  var formTitle = document.getElementById("form-title");
  var search = document.getElementById("search");
  var filterLop = document.getElementById("filter-lop");
  var filterThu = document.getElementById("filter-thu");
  var confirmText = document.getElementById("confirm-text");
  var editing = null;
  var pendingDelete = null;

  function loadOptions() {
    BP.fillOptions(filterLop, BP.list("lopHoc"), "maLop", function (item) {
      return item.maLop + " – " + item.tenLop;
    }, "Tất cả lớp");

    BP.fillOptions(form.elements.maLop, BP.list("lopHoc"), "maLop", function (item) {
      return item.maLop + " – " + item.tenLop;
    }, "— Chọn lớp học —");

    BP.fillOptions(form.elements.maPhongHoc, BP.list("phongHoc"), "maPhongHoc", function (item) {
      return item.tenPhong;
    }, "— Chọn phòng học —");
  }

  function matches(item) {
    var keyword = search.value.trim().toLowerCase();
    var tenLop = BP.lookup("lopHoc", "maLop", item.maLop, "tenLop");
    var text = item.maLichHoc + " " + item.maLop + " " + tenLop;
    if (keyword && text.toLowerCase().indexOf(keyword) === -1) return false;
    if (filterLop.value && item.maLop !== filterLop.value) return false;
    if (filterThu.value && String(item.thu) !== filterThu.value) return false;
    return true;
  }

  function rowHtml(item) {
    var id = BP.esc(item[ID]);
    var tenLop = BP.lookup("lopHoc", "maLop", item.maLop, "tenLop");
    var phong = BP.lookup("phongHoc", "maPhongHoc", item.maPhongHoc, "tenPhong");
    return (
      "<tr>" +
      '<th scope="row">' + id + "</th>" +
      "<td>" + BP.esc(tenLop || item.maLop) + "</td>" +
      "<td>" + BP.esc(phong || item.maPhongHoc) + "</td>" +
      "<td>" + BP.badge(THU[String(item.thu)] || item.thu, "blue") + "</td>" +
      "<td>" + BP.esc(item.gioBatDau) + " – " + BP.esc(item.gioKetThuc) + "</td>" +
      "<td>" + BP.date(item.ngayBatDau) + " – " + BP.date(item.ngayKetThuc) + "</td>" +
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
    count.textContent = items.length + " / " + all.length + " buổi học";
  }

  function openView(item) {
    var rows = [
      ["Mã lịch học", item.maLichHoc],
      ["Lớp học", BP.lookup("lopHoc", "maLop", item.maLop, "tenLop") || item.maLop],
      ["Phòng học", BP.lookup("phongHoc", "maPhongHoc", item.maPhongHoc, "tenPhong") || item.maPhongHoc],
      ["Thứ", THU[String(item.thu)] || item.thu],
      ["Thời gian học", item.gioBatDau + " – " + item.gioKetThuc],
      ["Ngày bắt đầu áp dụng", BP.date(item.ngayBatDau)],
      ["Ngày kết thúc áp dụng", BP.date(item.ngayKetThuc)],
      ["Ghi chú", item.ghiChu]
    ];
    document.getElementById("view-title").textContent = "Chi tiết lịch " + item.maLichHoc;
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
      formTitle.textContent = "Chỉnh sửa lịch " + item[ID];
    } else {
      form.elements[ID].value = BP.nextCode(KEY, ID, "LICH", 2);
      formTitle.textContent = "Thêm lịch học";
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
      confirmText.textContent =
        "Bạn có chắc muốn xóa buổi học " + item[ID] + " (" + (THU[String(item.thu)] || "") + ", " +
        item.gioBatDau + " – " + item.gioKetThuc + ")?";
      BP.open("dlg-confirm");
    }
  });

  /* Hai khung giờ trùng nhau khi giờ bắt đầu của buổi này nằm trong buổi kia */
  function isOverlap(first, second) {
    return first.gioBatDau < second.gioKetThuc && second.gioBatDau < first.gioKetThuc;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = BP.validate(form, [
      { name: "maLichHoc", required: true, message: "Vui lòng nhập mã lịch học." },
      { name: "maLop", required: true, message: "Vui lòng chọn lớp học." },
      { name: "maPhongHoc", required: true, message: "Vui lòng chọn phòng học." },
      { name: "gioBatDau", required: true, pattern: "time", message: "Giờ bắt đầu chưa đúng định dạng HH:MM." },
      { name: "gioKetThuc", required: true, pattern: "time", message: "Giờ kết thúc chưa đúng định dạng HH:MM." }
    ]);
    if (!valid) return;

    var data = BP.read(form);
    data.thu = Number(data.thu);

    if (data.gioKetThuc <= data.gioBatDau) {
      BP.error(form.elements.gioKetThuc, "Giờ kết thúc phải sau giờ bắt đầu.");
      return;
    }

    var duplicated = BP.list(KEY).some(function (item) {
      return item[ID] === data[ID] && item[ID] !== editing;
    });
    if (duplicated) {
      BP.error(form.elements[ID], "Mã lịch học này đã tồn tại.");
      return;
    }

    /* Kiểm tra trùng phòng và trùng lớp trong cùng thứ */
    var conflictRoom = null;
    var conflictClass = null;
    BP.list(KEY).forEach(function (item) {
      if (item[ID] === editing) return;
      if (Number(item.thu) !== data.thu) return;
      if (!isOverlap(item, data)) return;
      if (item.maPhongHoc === data.maPhongHoc && !conflictRoom) conflictRoom = item;
      if (item.maLop === data.maLop && !conflictClass) conflictClass = item;
    });

    if (conflictRoom) {
      BP.error(
        form.elements.maPhongHoc,
        "Phòng này đã có lịch " + conflictRoom[ID] + " (" + conflictRoom.gioBatDau + " – " + conflictRoom.gioKetThuc + ")."
      );
      return;
    }
    if (conflictClass) {
      BP.error(
        form.elements.maLop,
        "Lớp này đã có lịch " + conflictClass[ID] + " (" + conflictClass.gioBatDau + " – " + conflictClass.gioKetThuc + ")."
      );
      return;
    }

    if (editing !== null && editing !== data[ID]) BP.remove(KEY, ID, editing);
    BP.upsert(KEY, data, ID);
    BP.close("dlg-form");
    render();
    BP.toast(editing !== null ? "Đã cập nhật lịch " + data[ID] : "Đã thêm lịch " + data[ID]);
    editing = null;
  });

  document.getElementById("confirm-ok").addEventListener("click", function () {
    if (pendingDelete === null) return;
    BP.remove(KEY, ID, pendingDelete);
    pendingDelete = null;
    BP.close("dlg-confirm");
    render();
    BP.toast("Đã xóa lịch học.");
  });

  search.addEventListener("input", render);
  filterLop.addEventListener("change", render);
  filterThu.addEventListener("change", render);
  document.getElementById("filter-form").addEventListener("reset", function () {
    window.setTimeout(render, 0);
  });

  loadOptions();
  BP.bindDialogs();
  BP.skeleton(tbody, 5, 7);
  window.setTimeout(render, 260);
})();
