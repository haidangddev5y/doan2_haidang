/* =====================================================================
   dashboard.js – Đổ dữ liệu dùng chung vào trang Tổng quan.
   Số liệu và danh sách lấy từ BP (js/admin-store.js) để Dashboard luôn
   khớp với dữ liệu trong các phân hệ quản lý.
   ===================================================================== */

(function () {
  "use strict";

  if (!window.BP) return;

  var THU = { "2": "Thứ 2", "3": "Thứ 3", "4": "Thứ 4", "5": "Thứ 5", "6": "Thứ 6", "7": "Thứ 7", "8": "Chủ nhật" };
  var CLASS_STATUS = {
    dangHoc: { label: "Đang học", color: "green" },
    sapKhaiGiang: { label: "Sắp khai giảng", color: "yellow" },
    ketThuc: { label: "Đã kết thúc", color: "gray" }
  };

  function setText(id, value) {
    var element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  /* Cập nhật số lượng hiển thị cạnh tiêu đề từng khối (vd: "4 lớp", "5 buổi"). */
  function setPanelMeta(titleId, value) {
    var title = document.getElementById(titleId);
    var meta = title && title.parentNode.querySelector(".panel__meta");
    if (meta) meta.textContent = value;
  }

  function countBy(list, field, value) {
    return list.filter(function (item) {
      return item[field] === value;
    }).length;
  }

  var khoaHoc = BP.list("khoaHoc");
  var giaoVien = BP.list("giaoVien");
  var lopHoc = BP.list("lopHoc");
  var hocVien = BP.list("hocVien");
  var lichHoc = BP.list("lichHoc");
  var phongHoc = BP.list("phongHoc");
  var tinTuc = BP.list("tinTuc");

  /* ---------- Thẻ thống kê ---------- */
  setText("stat-courses", khoaHoc.length);
  setText("hint-courses", countBy(khoaHoc, "trangThai", "dangMo") + " khóa đang mở tuyển sinh");

  setText("stat-classes", countBy(lopHoc, "trangThai", "dangHoc"));
  setText("hint-classes", lopHoc.length + " lớp · " + giaoVien.length + " giáo viên");

  setText("stat-students", countBy(hocVien, "trangThai", "dangHoc"));
  setText("hint-students", hocVien.length + " hồ sơ học viên");

  setText("stat-schedules", lichHoc.length);
  setText("hint-schedules", phongHoc.length + " phòng học đang quản lý");

  /* ---------- Lớp học đang hoạt động ---------- */
  var activeClasses = lopHoc.filter(function (item) {
    return item.trangThai === "dangHoc";
  });
  setPanelMeta("class-title", activeClasses.length + " lớp");

  var classRows = document.getElementById("dash-class-rows");
  if (classRows) {
    classRows.innerHTML =
      activeClasses
        .map(function (item) {
          var status = CLASS_STATUS[item.trangThai] || { label: item.trangThai, color: "gray" };
          return (
            "<tr>" +
            '<th scope="row">' + BP.esc(item.maLop) + "</th>" +
            "<td>" + BP.esc(BP.lookup("khoaHoc", "maKhoaHoc", item.maKhoaHoc, "tenKhoaHoc") || "—") + "</td>" +
            "<td>" + BP.esc(BP.lookup("giaoVien", "maGiaoVien", item.maGiaoVien, "hoTen") || "—") + "</td>" +
            "<td>" + BP.esc(BP.lookup("phongHoc", "maPhongHoc", item.maPhongHoc, "tenPhong") || "—") + "</td>" +
            '<td><meter min="0" max="' + BP.esc(item.siSoToiDa) + '" value="' + BP.esc(item.siSoHienTai) + '">' +
            item.siSoHienTai + "/" + item.siSoToiDa + "</meter> " + item.siSoHienTai + "/" + item.siSoToiDa + "</td>" +
            "<td>" + BP.badge(status.label, status.color) + "</td>" +
            "</tr>"
          );
        })
        .join("") || '<tr><td colspan="6">Chưa có lớp nào đang hoạt động.</td></tr>';
  }

  /* ---------- Lịch học sắp tới ---------- */
  var dashSchedules = document.getElementById("dash-schedules");
  if (dashSchedules) {
    var sessions = lichHoc
      .slice()
      .sort(function (a, b) {
        return Number(a.thu) - Number(b.thu);
      })
      .slice(0, 5);

    setPanelMeta("schedule-title", sessions.length + " buổi");

    dashSchedules.innerHTML =
      sessions
        .map(function (item) {
          var tenLop = BP.lookup("lopHoc", "maLop", item.maLop, "tenLop") || item.maLop;
          var phong = BP.lookup("phongHoc", "maPhongHoc", item.maPhongHoc, "tenPhong") || item.maPhongHoc;
          return (
            '<li class="list__item">' +
            '<div class="list__when">' +
            '<p class="list__day">' + BP.esc(THU[String(item.thu)] || "") + "</p>" +
            '<p class="list__time">' + BP.esc(item.gioBatDau) + "–" + BP.esc(item.gioKetThuc) + "</p>" +
            "</div>" +
            "<div>" +
            '<p class="list__title">' + BP.esc(tenLop) + "</p>" +
            '<p class="list__sub">' + BP.esc(phong) + " · " + BP.esc(item.maLop) + "</p>" +
            "</div>" +
            "</li>"
          );
        })
        .join("") || '<li class="list__item">Chưa có lịch học nào được xếp.</li>';
  }

  /* ---------- Tin tức mới nhất ---------- */
  var dashNews = document.getElementById("dash-news");
  if (dashNews) {
    var latest = tinTuc
      .slice()
      .sort(function (a, b) {
        return String(b.ngayDang).localeCompare(String(a.ngayDang));
      })
      .slice(0, 3);

    setPanelMeta("news-title", tinTuc.length + " tin");

    dashNews.innerHTML =
      latest
        .map(function (item) {
          var published = item.trangThai === "daDang";
          return (
            '<li class="list__item">' +
            '<div class="list__row">' +
            "<div>" +
            '<p class="list__title">' + BP.esc(item.tieuDe) + "</p>" +
            '<p class="list__sub">' + BP.esc(item.danhMuc) + " · " + BP.date(item.ngayDang) + "</p>" +
            "</div>" +
            BP.badge(published ? "Đã đăng" : "Bản nháp", published ? "green" : "gray") +
            "</div>" +
            "</li>"
          );
        })
        .join("") || '<li class="list__item">Chưa có tin tức nào.</li>';
  }
})();
