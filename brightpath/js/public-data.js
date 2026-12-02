/* =====================================================================
   public-data.js – Hiển thị dữ liệu dùng chung cho các trang công khai.

   Dữ liệu được đọc từ BP (js/admin-store.js) nên trang công khai và trang
   quản trị luôn dùng cùng một nguồn dữ liệu.

   Chỉ hiển thị những bản ghi được phép công khai:
   - Khóa học đang ở trạng thái "Đang mở"
   - Lớp học có bật công khai
   - Giáo viên có bật công khai
   - Tin tức ở trạng thái "Đã đăng"
   ===================================================================== */

(function () {
  "use strict";

  if (!window.BP) return;

  var THU = { "2": "Thứ 2", "3": "Thứ 3", "4": "Thứ 4", "5": "Thứ 5", "6": "Thứ 6", "7": "Thứ 7", "8": "Chủ nhật" };
  var LEVEL_SLUG = { "Sơ cấp": "so-cap", "Trung cấp": "trung-cap", "Cao cấp": "cao-cap" };
  var GROUP_SLUG = { "Tiếng Anh": "tieng-anh", "Tiếng Nhật": "tieng-nhat" };
  var LANG_CODE = { "Tiếng Anh": "EN", "Tiếng Nhật": "JP" };
  var CLASS_STATUS = {
    dangHoc: { label: "Đang học", color: "green" },
    sapKhaiGiang: { label: "Sắp khai giảng", color: "yellow" },
    ketThuc: { label: "Đã kết thúc", color: "gray" }
  };

  /* Ảnh minh hoạ theo mã bản ghi; bản ghi mới thêm sẽ dùng ảnh chung */
  var IMAGES = {
    khoaHoc: {
      KH01: "../img/course-kh01.png",
      KH02: "../img/course-kh02.png",
      KH03: "../img/course-kh03.png",
      KH04: "../img/course-kh04.png",
      KH05: "../img/course-kh05.png",
      KH06: "../img/course-kh06.png",
    },
    giaoVien: {
      GV01: "../img/teacher-gv01.png",
      GV02: "../img/teacher-gv02.png",
      GV03: "../img/teacher-gv03.png",
      GV04: "../img/teacher-gv04.png"
    },
    tinTuc: {
      TT01: "../img/news-tt01.png",
      TT02: "../img/news-tt02.png",
      TT03: "../img/news-tt03.png",
      TT04: "../img/news-tt04.png"
    }
  };
  var FALLBACK_IMAGE = "img/classroom.png";

  function image(kind, code) {
    return (IMAGES[kind] && IMAGES[kind][code]) || FALLBACK_IMAGE;
  }

  function levelSlug(value) {
    return LEVEL_SLUG[value] || "";
  }

  function groupSlug(value) {
    return GROUP_SLUG[value] || "";
  }

  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/);
    return parts
      .slice(-2)
      .map(function (word) {
        return word.charAt(0);
      })
      .join("");
  }

  /* ---------- Lọc dữ liệu được phép công khai ---------- */
  function publicCourses() {
    return BP.list("khoaHoc").filter(function (item) {
      return item.trangThai === "dangMo";
    });
  }

  function publicClasses() {
    return BP.list("lopHoc").filter(function (item) {
      return Boolean(item.congKhai);
    });
  }

  function publicTeachers() {
    return BP.list("giaoVien").filter(function (item) {
      return Boolean(item.congKhai);
    });
  }

  function publicNews() {
    return BP.list("tinTuc")
      .filter(function (item) {
        return item.trangThai === "daDang";
      })
      .sort(function (a, b) {
        return String(b.ngayDang).localeCompare(String(a.ngayDang));
      });
  }

  /* ---------- Lịch học của một lớp ---------- */
  function schedulesOf(maLop) {
    return BP.list("lichHoc")
      .filter(function (item) {
        return item.maLop === maLop;
      })
      .sort(function (a, b) {
        return Number(a.thu) - Number(b.thu);
      });
  }

  function scheduleInfo(maLop) {
    var list = schedulesOf(maLop);
    if (!list.length) return { text: "Chưa xếp lịch", days: [], slot: "" };
    var first = list[0];
    return {
      text:
        list
          .map(function (item) {
            return THU[String(item.thu)] || "";
          })
          .join(", ") +
        " · " +
        first.gioBatDau +
        "–" +
        first.gioKetThuc,
      days: list.map(function (item) {
        return Number(item.thu);
      }),
      slot: first.gioBatDau < "12:00" ? "sang" : "toi"
    };
  }

  /* ---------- Mẫu hiển thị ---------- */

  function courseCard(item) {
    var id = String(item.maKhoaHoc).toLowerCase();
    return (
      '<article class="card course-card" data-course data-name="' + BP.esc(item.tenKhoaHoc) +
      '" data-level="' + levelSlug(item.trinhDo) + '" data-group="' + groupSlug(item.ngonNgu) + '">' +
      '<figure class="course-card__media">' +
      '<img src="' + image("khoaHoc", item.maKhoaHoc) + '" alt="Khóa học ' + BP.esc(item.tenKhoaHoc) + '" loading="lazy" />' +
      "</figure>" +
      '<div class="course-card__body">' +
      '<p class="course-card__meta">' +
      '<span class="badge badge--blue">' + BP.esc(item.ngonNgu) + "</span>" +
      '<span class="badge badge--gray">' + BP.esc(item.trinhDo) + "</span>" +
      '<span class="badge badge--green">Đang mở</span>' +
      "</p>" +
      '<h3 class="course-card__title"><a href="course-detail.html?id=' + id + '">' + BP.esc(item.tenKhoaHoc) + "</a></h3>" +
      '<p class="course-card__desc">' + BP.esc(item.moTa) + "</p>" +
      '<dl class="course-card__facts">' +
      "<div><dt>Thời lượng</dt><dd>" + BP.esc(item.thoiLuong) + " buổi</dd></div>" +
      "<div><dt>Học phí</dt><dd>" + BP.money(item.hocPhi) + "</dd></div>" +
      "</dl>" +
      '<p class="course-card__cta"><a class="btn btn--ghost btn--sm" href="course-detail.html?id=' + id + '">Xem chi tiết</a></p>' +
      "</div>" +
      "</article>"
    );
  }

  function homeCourseCard(item) {
    var id = String(item.maKhoaHoc).toLowerCase();
    return (
      '<article class="card course">' +
      '<div class="course__head">' +
      '<span class="course__level">' + BP.esc(item.trinhDo) + "</span>" +
      '<p class="course__code">' + BP.esc(LANG_CODE[item.ngonNgu] || "BP") + "</p>" +
      '<span class="course__lang">' + BP.esc(item.ngonNgu) + "</span>" +
      "</div>" +
      '<div class="course__body">' +
      '<h3 class="course__title">' + BP.esc(item.tenKhoaHoc) + "</h3>" +
      '<p class="course__desc">' + BP.esc(item.moTa) + "</p>" +
      '<dl class="course__facts">' +
      "<div><dt>Thời lượng</dt><dd>" + BP.esc(item.thoiLuong) + " buổi</dd></div>" +
      "<div><dt>Học phí</dt><dd>" + BP.money(item.hocPhi) + "</dd></div>" +
      "</dl>" +
      '<a class="course__link" href="course-detail.html?id=' + id + '">Xem chi tiết →</a>' +
      "</div>" +
      "</article>"
    );
  }

  function teacherCard(item) {
    return (
      '<article class="card teacher-card">' +
      '<figure class="teacher-card__photo">' +
      '<img src="' + image("giaoVien", item.maGiaoVien) + '" alt="Chân dung ' + BP.esc(item.hoTen) + '" loading="lazy" />' +
      "</figure>" +
      '<div class="teacher-card__body">' +
      '<h3 class="teacher__name">' + BP.esc(item.hoTen) + "</h3>" +
      '<p class="teacher__subject">' + BP.esc(item.chuyenMon) + "</p>" +
      '<p class="teacher__bio">' + BP.esc(item.gioiThieu) + "</p>" +
      '<p class="teacher__meta">' + BP.esc(item.trinhDo) + " · " + BP.esc(item.soNamKinhNghiem) + " năm kinh nghiệm</p>" +
      "</div>" +
      "</article>"
    );
  }

  function homeTeacherCard(item) {
    return (
      '<article class="card teacher">' +
      '<span class="avatar" aria-hidden="true">' + BP.esc(initials(item.hoTen)) + "</span>" +
      '<h3 class="teacher__name">' + BP.esc(item.hoTen) + "</h3>" +
      '<p class="teacher__subject">' + BP.esc(item.chuyenMon) + "</p>" +
      '<p class="teacher__bio">' + BP.esc(item.gioiThieu) + "</p>" +
      '<p class="teacher__meta">' + BP.esc(item.trinhDo) + " · " + BP.esc(item.soNamKinhNghiem) + " năm kinh nghiệm</p>" +
      "</article>"
    );
  }

  function newsCard(item) {
    var id = String(item.maTinTuc).toLowerCase();
    return (
      '<article class="card news-card">' +
      '<figure class="news-card__media">' +
      '<img src="' + image("tinTuc", item.maTinTuc) + '" alt="' + BP.esc(item.tieuDe) + '" loading="lazy" />' +
      "</figure>" +
      '<div class="news-card__body">' +
      '<p class="news-card__meta">' +
      '<span class="badge badge--blue">' + BP.esc(item.danhMuc) + "</span>" +
      '<time datetime="' + BP.esc(item.ngayDang) + '">' + BP.date(item.ngayDang) + "</time>" +
      "</p>" +
      '<h3 class="news-card__title"><a href="news-detail.html?id=' + id + '">' + BP.esc(item.tieuDe) + "</a></h3>" +
      '<p class="news-card__summary">' + BP.esc(item.tomTat) + "</p>" +
      '<p class="news-card__cta"><a class="btn btn--ghost btn--sm" href="news-detail.html?id=' + id + '">Xem chi tiết</a></p>' +
      "</div>" +
      "</article>"
    );
  }

  function homeNewsItem(item) {
    var id = String(item.maTinTuc).toLowerCase();
    return (
      '<article class="news__item">' +
      '<div class="news__meta">' +
      '<span class="news__tag">' + BP.esc(item.danhMuc) + "</span>" +
      '<time class="news__date" datetime="' + BP.esc(item.ngayDang) + '">' + BP.date(item.ngayDang) + "</time>" +
      "</div>" +
      "<div>" +
      '<h3 class="news__title"><a href="news-detail.html?id=' + id + '">' + BP.esc(item.tieuDe) + "</a></h3>" +
      '<p class="news__summary">' + BP.esc(item.tomTat) + "</p>" +
      "</div>" +
      "</article>"
    );
  }

  function classRow(item) {
    var schedule = scheduleInfo(item.maLop);
    var status = CLASS_STATUS[item.trangThai] || { label: item.trangThai, color: "gray" };
    var course = BP.find("khoaHoc", "maKhoaHoc", item.maKhoaHoc);
    var teacher = BP.lookup("giaoVien", "maGiaoVien", item.maGiaoVien, "hoTen");
    var room = BP.lookup("phongHoc", "maPhongHoc", item.maPhongHoc, "tenPhong");
    var courseCell = course
      ? '<a href="course-detail.html?id=' + String(course.maKhoaHoc).toLowerCase() + '">' + BP.esc(course.tenKhoaHoc) + "</a>"
      : "—";

    return (
      "<tr data-class" +
      ' data-group="' + (course ? groupSlug(course.ngonNgu) : "") + '"' +
      ' data-day="' + schedule.days.join(",") + '"' +
      ' data-slot="' + schedule.slot + '">' +
      '<th scope="row">' + BP.esc(item.maLop) + "</th>" +
      "<td>" + courseCell + "</td>" +
      "<td>" + BP.esc(teacher || "—") + "</td>" +
      "<td>" + BP.esc(schedule.text) + "</td>" +
      "<td>" + BP.esc(room || "—") + "</td>" +
      '<td><meter min="0" max="' + BP.esc(item.siSoToiDa) + '" value="' + BP.esc(item.siSoHienTai) + '">' +
      item.siSoHienTai + "/" + item.siSoToiDa + "</meter> " + item.siSoHienTai + "/" + item.siSoToiDa + "</td>" +
      "<td>" + BP.badge(status.label, status.color) + "</td>" +
      "</tr>"
    );
  }

  /* ---------- Trang danh sách ---------- */
  var courseList = document.getElementById("course-list");
  if (courseList) courseList.innerHTML = publicCourses().map(courseCard).join("");

  var classRows = document.getElementById("class-rows");
  if (classRows) classRows.innerHTML = publicClasses().map(classRow).join("");

  var teacherList = document.getElementById("teacher-list");
  if (teacherList) teacherList.innerHTML = publicTeachers().map(teacherCard).join("");

  var newsList = document.getElementById("news-list");
  if (newsList) newsList.innerHTML = publicNews().map(newsCard).join("");

  /* ---------- Trang chủ ---------- */
  var homeStats = document.getElementById("home-stats");
  if (homeStats) {
    var stats = [
      ["Khóa học đang mở", publicCourses().length],
      [
        "Lớp học đang hoạt động",
        BP.list("lopHoc").filter(function (item) {
          return item.trangThai === "dangHoc";
        }).length
      ],
      [
        "Học viên đang theo học",
        BP.list("hocVien").filter(function (item) {
          return item.trangThai === "dangHoc";
        }).length
      ],
      ["Giáo viên giảng dạy", publicTeachers().length]
    ];
    homeStats.innerHTML = stats
      .map(function (stat) {
        return (
          '<div class="stats__item"><dt class="stats__label">' + BP.esc(stat[0]) +
          '</dt><dd class="stats__value">' + BP.esc(stat[1]) + "</dd></div>"
        );
      })
      .join("");
  }

  var homeCourses = document.getElementById("home-courses");
  if (homeCourses) homeCourses.innerHTML = publicCourses().slice(0, 3).map(homeCourseCard).join("");

  var homeTeachers = document.getElementById("home-teachers");
  if (homeTeachers) homeTeachers.innerHTML = publicTeachers().slice(0, 4).map(homeTeacherCard).join("");

  var homeNews = document.getElementById("home-news");
  if (homeNews) homeNews.innerHTML = publicNews().slice(0, 3).map(homeNewsItem).join("");

  /* ---------- Trang chi tiết khóa học ---------- */
  var courseDetailRoot = document.getElementById("course-detail");
  if (courseDetailRoot) {
    var courseParams = new URLSearchParams(window.location.search);
    var courseId = (courseParams.get("id") || "").toLowerCase();
    var courses = publicCourses();
    var course = null;

    courses.forEach(function (item) {
      if (String(item.maKhoaHoc).toLowerCase() === courseId) course = item;
    });
    if (!course && !courseId) course = courses[0];

    if (!course) {
      courseDetailRoot.innerHTML =
        '<p class="empty section">' +
        (courseId
          ? "Khóa học này không tồn tại hoặc hiện không mở tuyển sinh. Vui lòng xem danh sách khóa học đang mở."
          : "Hiện chưa có khóa học nào đang mở tuyển sinh.") +
        "</p>";
    } else {
      var relatedClasses = publicClasses().filter(function (item) {
        return item.maKhoaHoc === course.maKhoaHoc;
      });

      var classItems = relatedClasses.length
        ? relatedClasses
            .map(function (item) {
              var teacher = BP.lookup("giaoVien", "maGiaoVien", item.maGiaoVien, "hoTen");
              var room = BP.lookup("phongHoc", "maPhongHoc", item.maPhongHoc, "tenPhong");
              return (
                "<li><strong>" + BP.esc(item.maLop) + "</strong> – " + BP.esc(scheduleInfo(item.maLop).text) +
                (room ? " · " + BP.esc(room) : "") +
                (teacher ? " · Giáo viên " + BP.esc(teacher) : "") +
                "</li>"
              );
            })
            .join("")
        : "<li>Chưa có lớp công khai cho khóa học này.</li>";

      courseDetailRoot.innerHTML =
        '<article class="section">' +
        '<div class="container">' +
        '<div class="detail">' +
        "<div>" +
        '<p class="eyebrow">' + BP.esc(course.maKhoaHoc) + " · " + BP.esc(course.ngonNgu) + "</p>" +
        '<h1 class="page-head__title">' + BP.esc(course.tenKhoaHoc) + "</h1>" +
        '<p class="course-card__meta mt-md">' +
        '<span class="badge badge--blue">' + BP.esc(course.ngonNgu) + "</span>" +
        '<span class="badge badge--gray">' + BP.esc(course.trinhDo) + "</span>" +
        '<span class="badge badge--green">Đang mở</span>' +
        "</p>" +
        '<figure class="detail__media"><img src="' + image("khoaHoc", course.maKhoaHoc) +
        '" alt="Khóa học ' + BP.esc(course.tenKhoaHoc) + '" /></figure>' +
        '<div class="prose-block"><h2>Mô tả khóa học</h2><p>' + BP.esc(course.moTa) + "</p></div>" +
        '<div class="prose-block"><h2>Lớp học liên quan</h2><ul class="mini-list">' + classItems + "</ul></div>" +
        '<p class="mt-lg"><a class="btn btn--gradient" href="contact.html">Liên hệ tư vấn</a></p>' +
        "</div>" +
        '<aside class="card info-card detail__aside">' +
        "<h2>Thông tin khóa học</h2>" +
        "<dl>" +
        "<div><dt>Mã khóa học</dt><dd>" + BP.esc(course.maKhoaHoc) + "</dd></div>" +
        "<div><dt>Ngôn ngữ</dt><dd>" + BP.esc(course.ngonNgu) + "</dd></div>" +
        "<div><dt>Trình độ</dt><dd>" + BP.esc(course.trinhDo) + "</dd></div>" +
        "<div><dt>Thời lượng</dt><dd>" + BP.esc(course.thoiLuong) + " buổi</dd></div>" +
        "<div><dt>Học phí</dt><dd>" + BP.money(course.hocPhi) + "</dd></div>" +
        "<div><dt>Trạng thái</dt><dd>Đang mở</dd></div>" +
        "</dl>" +
        '<p class="info-card__actions"><a class="btn btn--gradient" href="contact.html">Liên hệ tư vấn</a></p>' +
        '<p class="info-card__note">Trung tâm không nhận đăng ký trực tuyến. Vui lòng liên hệ để được kiểm tra trình độ và xếp lớp.</p>' +
        "</aside>" +
        "</div></div></article>";

      document.title = course.tenKhoaHoc + " – BrightPath Language Center";
      var courseCrumb = document.getElementById("crumb-current");
      if (courseCrumb) courseCrumb.textContent = course.tenKhoaHoc;
    }
  }

  /* ---------- Trang chi tiết tin tức ---------- */
  var newsDetailRoot = document.getElementById("news-detail");
  if (newsDetailRoot) {
    var newsParams = new URLSearchParams(window.location.search);
    var newsId = (newsParams.get("id") || "").toLowerCase();
    var published = publicNews();
    var article = null;

    published.forEach(function (item) {
      if (String(item.maTinTuc).toLowerCase() === newsId) article = item;
    });
    if (!article && !newsId) article = published[0];

    if (!article) {
      newsDetailRoot.innerHTML =
        '<p class="empty section">' +
        (newsId
          ? "Bài viết này không tồn tại hoặc chưa được công khai."
          : "Hiện chưa có bài viết nào được công khai.") +
        "</p>";
    } else {
      var relatedItems = published
        .filter(function (item) {
          return item.maTinTuc !== article.maTinTuc;
        })
        .map(function (item) {
          return (
            '<li><a href="news-detail.html?id=' + String(item.maTinTuc).toLowerCase() + '">' +
            BP.esc(item.tieuDe) + "</a></li>"
          );
        })
        .join("");

      newsDetailRoot.innerHTML =
        '<article class="section">' +
        '<div class="container">' +
        '<div class="article">' +
        '<p class="eyebrow">' + BP.esc(article.danhMuc) + "</p>" +
        '<h1 class="page-head__title">' + BP.esc(article.tieuDe) + "</h1>" +
        '<p class="article__meta">' +
        '<time datetime="' + BP.esc(article.ngayDang) + '">' + BP.date(article.ngayDang) + "</time>" +
        "<span>·</span><span>" + BP.esc(article.tacGia) + "</span>" +
        "</p>" +
        '<figure class="article__media"><img src="' + image("tinTuc", article.maTinTuc) +
        '" alt="' + BP.esc(article.tieuDe) + '" /></figure>' +
        '<div class="article__body">' +
        "<p><strong>Tóm tắt: </strong>" + BP.esc(article.tomTat) + "</p>" +
        "<p>" + BP.esc(article.noiDung) + "</p>" +
        "</div>" +
        '<section class="related" aria-label="Tin tức khác">' +
        '<h2 class="section-title section-title--sm">Tin tức khác</h2>' +
        '<ul class="related__list">' + (relatedItems || "<li>Chưa có bài viết khác.</li>") + "</ul>" +
        "</section>" +
        "</div></div></article>";

      document.title = article.tieuDe + " – BrightPath Language Center";
      var newsCrumb = document.getElementById("crumb-current");
      if (newsCrumb) newsCrumb.textContent = article.tieuDe;
    }
  }
})();
