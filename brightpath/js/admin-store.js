/* =====================================================================
   admin-store.js – Dữ liệu mô phỏng và tiện ích dùng chung cho các trang
   quản trị của BrightPath.

   - Dữ liệu mẫu lấy đúng theo Biểu đồ lớp thực thể trong báo cáo.
   - Thao tác thêm/sửa/xóa chỉ lưu trong localStorage của trình duyệt,
     không có backend, không có API, không có cơ sở dữ liệu trực tuyến.
   ===================================================================== */

(function (window) {
  "use strict";

  var STORAGE_KEY = "brightpath-admin-v1";

  /* Các đối tượng dữ liệu website sử dụng, khớp với Biểu đồ lớp thực thể. */
  var COLLECTIONS = ["khoaHoc", "giaoVien", "phongHoc", "lopHoc", "hocVien", "lichHoc", "tinTuc"];

  /* ---------- Dữ liệu mẫu ban đầu ---------- */
  var SEED = {
    khoaHoc: [
      { maKhoaHoc: "KH01", tenKhoaHoc: "Tiếng Anh Giao Tiếp Cơ Bản", ngonNgu: "Tiếng Anh", trinhDo: "Sơ cấp", thoiLuong: 24, hocPhi: 3200000, moTa: "Xây dựng nền tảng phát âm, từ vựng và mẫu câu giao tiếp hằng ngày. Phù hợp với học viên mất gốc hoặc lâu không sử dụng tiếng Anh.", trangThai: "dangMo" },
      { maKhoaHoc: "KH02", tenKhoaHoc: "Tiếng Anh Giao Tiếp Nâng Cao", ngonNgu: "Tiếng Anh", trinhDo: "Trung cấp", thoiLuong: 32, hocPhi: 4600000, moTa: "Luyện phản xạ hội thoại theo tình huống công việc và học thuật, mở rộng vốn từ theo chủ đề, rèn kỹ năng thuyết trình ngắn.", trangThai: "dangMo" },
      { maKhoaHoc: "KH03", tenKhoaHoc: "Luyện Thi IELTS 6.5+", ngonNgu: "Tiếng Anh", trinhDo: "Trung cấp", thoiLuong: 40, hocPhi: 6800000, moTa: "Hệ thống hoá bốn kỹ năng Nghe – Nói – Đọc – Viết theo cấu trúc đề thi IELTS học thuật, luyện đề và chữa bài chi tiết từng buổi.", trangThai: "dangMo" },
      { maKhoaHoc: "KH04", tenKhoaHoc: "Tiếng Nhật Sơ Cấp N5", ngonNgu: "Tiếng Nhật", trinhDo: "Sơ cấp", thoiLuong: 30, hocPhi: 3900000, moTa: "Làm quen bảng chữ Hiragana, Katakana, mẫu câu cơ bản và khoảng 800 từ vựng cần thiết cho kỳ thi JLPT N5.", trangThai: "dangMo" },
      { maKhoaHoc: "KH05", tenKhoaHoc: "Tiếng Nhật Sơ Trung Cấp N4", ngonNgu: "Tiếng Nhật", trinhDo: "Trung cấp", thoiLuong: 36, hocPhi: 4900000, moTa: "Mở rộng ngữ pháp và mẫu câu giao tiếp trình độ N4, luyện đọc hiểu đoạn văn ngắn và nghe hội thoại thường ngày.", trangThai: "tamDung" },
      { maKhoaHoc: "KH06", tenKhoaHoc: "Tiếng Anh Thiếu Nhi", ngonNgu: "Tiếng Anh", trinhDo: "Sơ cấp", thoiLuong: 20, hocPhi: 2900000, moTa: "Học tiếng Anh qua trò chơi, bài hát và hoạt động nhóm dành cho học viên 6 – 11 tuổi, chú trọng phát âm và sự tự tin khi nói.", trangThai: "dangMo" }
    ],
    giaoVien: [
      { maGiaoVien: "GV01", hoTen: "Nguyễn Thu Hà", gioiTinh: "Nữ", namSinh: 1988, email: "thuha@brightpath.edu.vn", soDienThoai: "0912 345 678", chuyenMon: "Tiếng Anh giao tiếp", trinhDo: "Thạc sĩ Ngôn ngữ Anh", soNamKinhNghiem: 8, gioiThieu: "Cô Thu Hà phụ trách các lớp giao tiếp cơ bản, chú trọng sửa phát âm và tạo thói quen nói tiếng Anh mỗi ngày cho học viên.", congKhai: true },
      { maGiaoVien: "GV02", hoTen: "Trần Minh Quân", gioiTinh: "Nam", namSinh: 1990, email: "minhquan@brightpath.edu.vn", soDienThoai: "0987 654 321", chuyenMon: "Luyện thi IELTS", trinhDo: "IELTS 8.0", soNamKinhNghiem: 6, gioiThieu: "Thầy Minh Quân phụ trách các lớp luyện thi IELTS, xây dựng lộ trình luyện đề theo từng tuần và chữa bài viết trực tiếp.", congKhai: true },
      { maGiaoVien: "GV03", hoTen: "Lê Thị Mai", gioiTinh: "Nữ", namSinh: 1992, email: "thimai@brightpath.edu.vn", soDienThoai: "0903 221 455", chuyenMon: "Tiếng Nhật", trinhDo: "JLPT N1", soNamKinhNghiem: 5, gioiThieu: "Cô Thị Mai giảng dạy tiếng Nhật sơ cấp, có kinh nghiệm học tập và làm việc tại Nhật Bản, thường lồng ghép văn hoá vào bài học.", congKhai: true },
      { maGiaoVien: "GV04", hoTen: "Phạm Anh Tuấn", gioiTinh: "Nam", namSinh: 1995, email: "anhtuan@brightpath.edu.vn", soDienThoai: "0966 118 224", chuyenMon: "Tiếng Anh thiếu nhi", trinhDo: "Cử nhân Sư phạm Tiếng Anh", soNamKinhNghiem: 4, gioiThieu: "Thầy Anh Tuấn phụ trách các lớp thiếu nhi, thiết kế hoạt động học theo nhóm để học viên nhỏ tuổi tự tin sử dụng tiếng Anh.", congKhai: true }
    ],
    phongHoc: [
      { maPhongHoc: "P101", tenPhong: "Phòng 101", sucChua: 25, viTri: "Tầng 1 – Toà A", trangBi: "Máy chiếu, bảng từ, điều hoà", trangThai: "dangSuDung" },
      { maPhongHoc: "P102", tenPhong: "Phòng 102", sucChua: 20, viTri: "Tầng 1 – Toà A", trangBi: "Tivi 65 inch, điều hoà", trangThai: "dangSuDung" },
      { maPhongHoc: "P201", tenPhong: "Phòng 201", sucChua: 30, viTri: "Tầng 2 – Toà A", trangBi: "Máy chiếu, loa, điều hoà", trangThai: "dangSuDung" },
      { maPhongHoc: "P202", tenPhong: "Phòng 202", sucChua: 18, viTri: "Tầng 2 – Toà A", trangBi: "Bảng từ, điều hoà", trangThai: "baoTri" },
      { maPhongHoc: "P301", tenPhong: "Phòng Lab 301", sucChua: 24, viTri: "Tầng 3 – Toà B", trangBi: "24 tai nghe, máy tính giảng viên", trangThai: "dangSuDung" }
    ],
    lopHoc: [
      { maLop: "LH01", tenLop: "Giao tiếp cơ bản A1 – Tối 2-4-6", maKhoaHoc: "KH01", maGiaoVien: "GV01", maPhongHoc: "P101", ngayBatDau: "2026-09-07", ngayKetThuc: "2026-12-18", siSoToiDa: 22, siSoHienTai: 18, trangThai: "dangHoc", congKhai: true },
      { maLop: "LH02", tenLop: "Giao tiếp nâng cao B1 – Tối 3-5", maKhoaHoc: "KH02", maGiaoVien: "GV01", maPhongHoc: "P102", ngayBatDau: "2026-10-06", ngayKetThuc: "2027-02-26", siSoToiDa: 18, siSoHienTai: 14, trangThai: "dangHoc", congKhai: true },
      { maLop: "LH03", tenLop: "IELTS 6.5+ – Sáng 2-4-6", maKhoaHoc: "KH03", maGiaoVien: "GV02", maPhongHoc: "P201", ngayBatDau: "2026-11-02", ngayKetThuc: "2027-04-09", siSoToiDa: 20, siSoHienTai: 16, trangThai: "dangHoc", congKhai: true },
      { maLop: "LH04", tenLop: "Tiếng Nhật N5 – Tối 2-4", maKhoaHoc: "KH04", maGiaoVien: "GV03", maPhongHoc: "P102", ngayBatDau: "2026-09-21", ngayKetThuc: "2027-01-15", siSoToiDa: 20, siSoHienTai: 15, trangThai: "dangHoc", congKhai: true },
      { maLop: "LH05", tenLop: "Tiếng Anh thiếu nhi – Sáng 7", maKhoaHoc: "KH06", maGiaoVien: "GV04", maPhongHoc: "P101", ngayBatDau: "2026-12-05", ngayKetThuc: "2027-04-24", siSoToiDa: 16, siSoHienTai: 11, trangThai: "sapKhaiGiang", congKhai: true },
      { maLop: "LH06", tenLop: "Tiếng Nhật N4 – Tối 3-5", maKhoaHoc: "KH05", maGiaoVien: "GV03", maPhongHoc: "P202", ngayBatDau: "2026-07-07", ngayKetThuc: "2026-11-13", siSoToiDa: 18, siSoHienTai: 18, trangThai: "ketThuc", congKhai: false }
    ],
    hocVien: [
      { maHocVien: "HV001", hoTen: "Nguyễn Minh Anh", gioiTinh: "Nữ", ngaySinh: "2004-03-12", soDienThoai: "0912 118 336", email: "minhanh@gmail.com", diaChi: "TP. Hưng Yên", maLop: "LH01", ngayDangKy: "2026-08-25", trangThai: "dangHoc" },
      { maHocVien: "HV002", hoTen: "Trần Đức Long", gioiTinh: "Nam", ngaySinh: "2002-07-08", soDienThoai: "0988 220 114", email: "duclong@gmail.com", diaChi: "TP. Hưng Yên", maLop: "LH03", ngayDangKy: "2026-10-18", trangThai: "dangHoc" },
      { maHocVien: "HV003", hoTen: "Phạm Thu Trang", gioiTinh: "Nữ", ngaySinh: "2005-11-21", soDienThoai: "0977 431 908", email: "thutrang@gmail.com", diaChi: "Văn Lâm, Hưng Yên", maLop: "LH01", ngayDangKy: "2026-08-30", trangThai: "dangHoc" },
      { maHocVien: "HV004", hoTen: "Lê Hoàng Nam", gioiTinh: "Nam", ngaySinh: "2001-01-30", soDienThoai: "0903 552 771", email: "hoangnam@gmail.com", diaChi: "TP. Hưng Yên", maLop: "LH04", ngayDangKy: "2026-09-12", trangThai: "dangHoc" },
      { maHocVien: "HV005", hoTen: "Đỗ Khánh Linh", gioiTinh: "Nữ", ngaySinh: "2015-05-16", soDienThoai: "0911 664 203", email: "phuhuynh.linh@gmail.com", diaChi: "TP. Hưng Yên", maLop: "LH05", ngayDangKy: "2026-11-15", trangThai: "choXepLop" },
      { maHocVien: "HV006", hoTen: "Vũ Minh Khôi", gioiTinh: "Nam", ngaySinh: "2003-09-02", soDienThoai: "0968 774 129", email: "minhkhoi@gmail.com", diaChi: "Kim Động, Hưng Yên", maLop: "LH02", ngayDangKy: "2026-09-28", trangThai: "dangHoc" }
    ],
    lichHoc: [
      { maLichHoc: "LICH01", maLop: "LH01", maPhongHoc: "P101", thu: 2, gioBatDau: "18:00", gioKetThuc: "19:30", ngayBatDau: "2026-09-07", ngayKetThuc: "2026-12-18", ghiChu: "Buổi học cố định hằng tuần" },
      { maLichHoc: "LICH02", maLop: "LH01", maPhongHoc: "P101", thu: 4, gioBatDau: "18:00", gioKetThuc: "19:30", ngayBatDau: "2026-09-09", ngayKetThuc: "2026-12-18", ghiChu: "Buổi học cố định hằng tuần" },
      { maLichHoc: "LICH03", maLop: "LH03", maPhongHoc: "P201", thu: 2, gioBatDau: "08:00", gioKetThuc: "10:00", ngayBatDau: "2026-11-02", ngayKetThuc: "2027-04-09", ghiChu: "Lớp IELTS ca sáng" },
      { maLichHoc: "LICH04", maLop: "LH03", maPhongHoc: "P201", thu: 6, gioBatDau: "08:00", gioKetThuc: "10:00", ngayBatDau: "2026-11-06", ngayKetThuc: "2027-04-09", ghiChu: "Lớp IELTS ca sáng" },
      { maLichHoc: "LICH05", maLop: "LH04", maPhongHoc: "P102", thu: 3, gioBatDau: "19:30", gioKetThuc: "21:00", ngayBatDau: "2026-09-22", ngayKetThuc: "2027-01-15", ghiChu: "Lớp tiếng Nhật N5" },
      { maLichHoc: "LICH06", maLop: "LH05", maPhongHoc: "P101", thu: 7, gioBatDau: "09:00", gioKetThuc: "10:30", ngayBatDau: "2026-12-05", ngayKetThuc: "2027-04-24", ghiChu: "Lớp thiếu nhi cuối tuần" },
      { maLichHoc: "LICH07", maLop: "LH02", maPhongHoc: "P102", thu: 5, gioBatDau: "18:30", gioKetThuc: "20:00", ngayBatDau: "2026-10-08", ngayKetThuc: "2027-02-26", ghiChu: "Lớp giao tiếp nâng cao" }
    ],
    tinTuc: [
      { maTinTuc: "TT01", tieuDe: "BrightPath khai giảng lớp IELTS 6.5+ khoá tháng 11", danhMuc: "Tuyển sinh", tomTat: "Khoá luyện thi IELTS 6.5+ khai giảng ngày 02/11/2026, sĩ số tối đa 20 học viên, học sáng thứ 2 – 4 – 6.", noiDung: "Trung tâm mở thêm lớp luyện thi IELTS 6.5+ nhằm đáp ứng nhu cầu của học viên trước các kỳ tuyển sinh. Lớp do thầy Trần Minh Quân phụ trách, học tại phòng 201, ca sáng thứ 2 – 4 – 6.", tacGia: "Phòng Tuyển sinh", ngayDang: "2026-10-20", trangThai: "daDang" },
      { maTinTuc: "TT02", tieuDe: "Lịch nghỉ Tết Dương lịch 2027 của trung tâm", danhMuc: "Thông báo", tomTat: "Trung tâm nghỉ học từ ngày 01/01/2027 và trở lại lịch học bình thường từ ngày 04/01/2027.", noiDung: "Toàn bộ các lớp tạm nghỉ trong ngày 01/01/2027. Các buổi học bị trùng sẽ được bố trí học bù theo thông báo của giáo viên phụ trách lớp.", tacGia: "Phòng Đào tạo", ngayDang: "2026-11-10", trangThai: "daDang" },
      { maTinTuc: "TT03", tieuDe: "Học viên BrightPath đạt chứng chỉ tiếng Nhật N5", danhMuc: "Hoạt động", tomTat: "15 học viên lớp tiếng Nhật N5 hoàn thành khoá học và nhận kết quả thi JLPT N5 kỳ gần nhất.", noiDung: "Lớp tiếng Nhật N5 khai giảng tháng 9/2026 đã kết thúc chương trình. Trung tâm ghi nhận 15 học viên hoàn thành đủ số buổi và tham gia kỳ thi JLPT N5.", tacGia: "Phòng Đào tạo", ngayDang: "2026-11-18", trangThai: "daDang" },
      { maTinTuc: "TT04", tieuDe: "Bổ sung thiết bị nghe nhìn cho phòng Lab 301", danhMuc: "Cơ sở vật chất", tomTat: "Phòng Lab 301 được trang bị thêm tai nghe và bộ điều khiển dành cho các lớp luyện nghe.", noiDung: "Nhằm nâng cao chất lượng giờ luyện nghe, trung tâm đã bổ sung 24 tai nghe mới cho phòng Lab 301. Nội dung này đang được cập nhật thêm hình ảnh.", tacGia: "Ban Giám đốc", ngayDang: "2026-11-22", trangThai: "nhap" }
    ]
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /* ---------- Đọc / ghi localStorage ---------- */

  /* Chuyển dữ liệu đã lưu về đúng cấu trúc hiện tại:
     - Không phải object (null, mảng, chuỗi…) → coi như chưa có dữ liệu.
     - Thiếu đối tượng nào → bổ sung từ dữ liệu mẫu.
     - Đối tượng đã có (kể cả mảng rỗng do Admin xóa hết) → giữ nguyên, không ghi đè. */
  var needsRewrite = false;

  function normalize(stored) {
    var data = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    if (data !== stored) needsRewrite = true;
    COLLECTIONS.forEach(function (name) {
      if (!Array.isArray(data[name])) {
        data[name] = clone(SEED[name]);
        needsRewrite = true;
      }
    });
    return data;
  }

  function readStorage() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? normalize(JSON.parse(raw)) : null;
    } catch (error) {
      /* JSON hỏng hoặc trình duyệt chặn localStorage → quay về dữ liệu mẫu. */
      return null;
    }
  }

  var storageWarningShown = false;

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      return true;
    } catch (error) {
      /* Hết dung lượng hoặc trình duyệt chặn: dữ liệu chỉ tồn tại trong phiên hiện tại. */
      if (!storageWarningShown && window.BP && window.BP.toast) {
        storageWarningShown = true;
        window.BP.toast("Trình duyệt không cho phép lưu dữ liệu, thay đổi sẽ mất khi tải lại trang.");
      }
      return false;
    }
  }

  var db = readStorage();
  if (!db) {
    /* Lần mở đầu tiên (hoặc dữ liệu hỏng hoàn toàn): nạp dữ liệu mẫu và lưu ngay. */
    db = normalize(null);
    persist();
  } else if (needsRewrite) {
    /* Dữ liệu cũ thiếu đối tượng: ghi lại bản đã chuẩn hoá, không đụng tới bản ghi đang có. */
    persist();
  }

  var BP = {};

  /* ---------- Đọc / ghi dữ liệu ---------- */
  BP.list = function (name) {
    return db[name] || [];
  };

  BP.find = function (name, keyField, value) {
    var list = BP.list(name);
    for (var i = 0; i < list.length; i++) {
      if (list[i][keyField] === value) return list[i];
    }
    return null;
  };

  BP.lookup = function (name, keyField, value, labelField) {
    var item = BP.find(name, keyField, value);
    return item ? item[labelField] : "";
  };

  /* Thêm bản ghi mới; trả về false nếu mã đã tồn tại. */
  BP.add = function (name, record, keyField) {
    if (BP.find(name, keyField, record[keyField])) return false;
    BP.list(name).push(record);
    persist();
    return true;
  };

  /* Cập nhật bản ghi theo mã; trả về false nếu chưa có bản ghi đó. */
  BP.update = function (name, record, keyField) {
    var list = BP.list(name);
    for (var i = 0; i < list.length; i++) {
      if (list[i][keyField] === record[keyField]) {
        list[i] = record;
        persist();
        return true;
      }
    }
    return false;
  };

  /* Thêm nếu chưa có, cập nhật nếu đã có (dùng cho biểu mẫu thêm/sửa). */
  BP.upsert = function (name, record, keyField) {
    if (!BP.update(name, record, keyField)) BP.add(name, record, keyField);
  };

  BP.remove = function (name, keyField, value) {
    db[name] = BP.list(name).filter(function (item) {
      return item[keyField] !== value;
    });
    persist();
  };

  BP.nextCode = function (name, keyField, prefix, digits) {
    var max = 0;
    BP.list(name).forEach(function (item) {
      var match = String(item[keyField] || "").match(/(\d+)$/);
      if (match) max = Math.max(max, parseInt(match[1], 10));
    });
    var next = String(max + 1);
    while (next.length < (digits || 2)) next = "0" + next;
    return prefix + next;
  };

  /* ---------- Định dạng ---------- */
  BP.esc = function (value) {
    return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  };

  BP.money = function (value) {
    return (Number(value) || 0).toLocaleString("vi-VN") + " đ";
  };

  BP.date = function (iso) {
    var parts = String(iso || "").split("-");
    if (parts.length !== 3) return iso || "—";
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  };

  BP.badge = function (label, color) {
    return '<span class="badge badge--' + (color || "gray") + '">' + BP.esc(label) + "</span>";
  };

  /* ---------- Thông báo ---------- */
  BP.toast = function (message, type) {
    var area = document.getElementById("toast-area");
    if (!area) return;
    var item = document.createElement("p");
    item.className = "toast" + (type === "info" ? " toast--info" : "");
    item.textContent = message;
    area.appendChild(item);
    window.setTimeout(function () {
      item.classList.add("is-out");
    }, 2600);
    window.setTimeout(function () {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 3000);
  };

  /* ---------- Hộp thoại ---------- */
  BP.open = function (id) {
    var dialog = document.getElementById(id);
    if (!dialog) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "open");
  };

  BP.close = function (id) {
    var dialog = document.getElementById(id);
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  };

  BP.bindDialogs = function () {
    Array.prototype.forEach.call(document.querySelectorAll("[data-close]"), function (button) {
      button.addEventListener("click", function () {
        var dialog = button.closest("dialog");
        if (dialog) dialog.close();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("dialog"), function (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
    });
  };

  /* ---------- Biểu mẫu ---------- */
  BP.read = function (form) {
    var data = {};
    Array.prototype.forEach.call(form.elements, function (field) {
      if (!field.name) return;
      if (field.type === "checkbox") data[field.name] = field.checked;
      else if (field.type === "number") data[field.name] = field.value === "" ? "" : Number(field.value);
      else data[field.name] = field.value.trim();
    });
    return data;
  };

  BP.fill = function (form, record) {
    Array.prototype.forEach.call(form.elements, function (field) {
      if (!field.name) return;
      var value = record[field.name];
      if (field.type === "checkbox") field.checked = Boolean(value);
      else field.value = value === null || value === undefined ? "" : value;
    });
  };

  function clearErrors(form) {
    Array.prototype.forEach.call(form.querySelectorAll(".field"), function (field) {
      field.classList.remove("has-error");
      var note = field.querySelector(".field__error");
      if (note) note.textContent = "";
    });
  }

  BP.clearErrors = clearErrors;

  function showError(input, message) {
    var field = input.closest(".field");
    if (!field) return;
    field.classList.add("has-error");
    var note = field.querySelector(".field__error");
    if (!note) {
      note = document.createElement("p");
      note.className = "field__error";
      field.appendChild(note);
    }
    note.textContent = message;
  }

  BP.error = showError;

  var PATTERNS = {
    email: /^[\w.+-]+@[\w-]+\.[\w.-]+$/,
    phone: /^0\d{2,3}(\s?\d{3}){2,3}$/,
    time: /^([01]\d|2[0-3]):[0-5]\d$/
  };

  BP.validate = function (form, rules) {
    clearErrors(form);
    var valid = true;
    rules.forEach(function (rule) {
      var input = form.elements[rule.name];
      if (!input) return;
      var value = input.type === "checkbox" ? input.checked : String(input.value).trim();
      var message = "";
      if (rule.required && (value === "" || value === false)) {
        message = rule.message || "Vui lòng nhập thông tin này.";
      } else if (value !== "" && rule.pattern && !PATTERNS[rule.pattern].test(value)) {
        message = rule.message || "Giá trị chưa đúng định dạng.";
      } else if (value !== "" && rule.number && !(Number(value) > 0)) {
        message = rule.message || "Giá trị phải lớn hơn 0.";
      }
      if (message) {
        valid = false;
        showError(input, message);
      }
    });
    if (!valid) {
      var first = form.querySelector(".field.has-error input, .field.has-error select, .field.has-error textarea");
      if (first) first.focus();
    }
    return valid;
  };

  /* ---------- Bảng ---------- */
  BP.skeleton = function (tbody, rowCount, colCount) {
    var html = "";
    for (var i = 0; i < rowCount; i++) {
      html += '<tr class="skeleton-row"><td colspan="' + colCount + '"><span class="skeleton"></span></td></tr>';
    }
    tbody.innerHTML = html;
  };

  BP.fillOptions = function (select, items, valueKey, labelFn, placeholder) {
    if (!select) return;
    var html = placeholder ? '<option value="">' + BP.esc(placeholder) + "</option>" : "";
    items.forEach(function (item) {
      html += '<option value="' + BP.esc(item[valueKey]) + '">' + BP.esc(labelFn(item)) + "</option>";
    });
    select.innerHTML = html;
  };

  /* ---------- Khôi phục dữ liệu mẫu ---------- */
  BP.resetData = function () {
    db = normalize(null);
    persist();
  };

  BP.STORAGE_KEY = STORAGE_KEY;

  window.BP = BP;
})(window);
