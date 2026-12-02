/* =====================================================================
   pages.js – Xử lý tương tác cho các trang con
   Gồm: lọc khóa học, lọc lớp học, chọn nội dung theo ?id,
         và kiểm tra biểu mẫu liên hệ.
   ===================================================================== */

(function () {
  /* Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu */
  function normalize(value) {
    return (value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  /* ---------- Lọc danh sách khóa học ---------- */
  var courseList = document.getElementById("course-list");

  if (courseList) {
    var form = document.getElementById("course-filters");
    var keywordInput = document.getElementById("course-q");
    var levelSelect = document.getElementById("course-level");
    var groupSelect = document.getElementById("course-group");
    var courseCount = document.getElementById("course-count");
    var courseEmpty = document.getElementById("course-empty");
    var courseCards = courseList.querySelectorAll("[data-course]");

    var applyCourseFilter = function () {
      var keyword = normalize(keywordInput.value.trim());
      var level = levelSelect.value;
      var group = groupSelect.value;
      var shown = 0;

      Array.prototype.forEach.call(courseCards, function (card) {
        var matchKeyword = !keyword || normalize(card.getAttribute("data-name")).indexOf(keyword) !== -1;
        var matchLevel = !level || card.getAttribute("data-level") === level;
        var matchGroup = !group || card.getAttribute("data-group") === group;
        var visible = matchKeyword && matchLevel && matchGroup;

        card.hidden = !visible;
        if (visible) shown += 1;
      });

      if (courseCount) courseCount.textContent = "Hiển thị " + shown + " khóa học";
      if (courseEmpty) courseEmpty.hidden = shown !== 0;
    };

    keywordInput.addEventListener("input", applyCourseFilter);
    levelSelect.addEventListener("change", applyCourseFilter);
    groupSelect.addEventListener("change", applyCourseFilter);

    if (form) {
      form.addEventListener("reset", function () {
        window.setTimeout(applyCourseFilter, 0);
      });
    }

    applyCourseFilter();
  }

  /* ---------- Lọc danh sách lớp học ---------- */
  var classTable = document.getElementById("class-table");

  if (classTable) {
    var classGroup = document.getElementById("class-group");
    var classDay = document.getElementById("class-day");
    var classSlot = document.getElementById("class-slot");
    var classCount = document.getElementById("class-count");
    var classEmpty = document.getElementById("class-empty");
    var classRows = classTable.querySelectorAll("[data-class]");

    var applyClassFilter = function () {
      var group = classGroup.value;
      var day = classDay.value;
      var slot = classSlot.value;
      var shown = 0;

      Array.prototype.forEach.call(classRows, function (row) {
        var days = row.getAttribute("data-day").split(",");
        var matchGroup = !group || row.getAttribute("data-group") === group;
        var matchDay = !day || days.indexOf(day) !== -1;
        var matchSlot = !slot || row.getAttribute("data-slot") === slot;
        var visible = matchGroup && matchDay && matchSlot;

        row.hidden = !visible;
        if (visible) shown += 1;
      });

      if (classCount) classCount.textContent = "Hiển thị " + shown + " lớp học";
      if (classEmpty) classEmpty.hidden = shown !== 0;
    };

    classGroup.addEventListener("change", applyClassFilter);
    classDay.addEventListener("change", applyClassFilter);
    classSlot.addEventListener("change", applyClassFilter);

    var classForm = document.getElementById("class-filters");
    if (classForm) {
      classForm.addEventListener("reset", function () {
        window.setTimeout(applyClassFilter, 0);
      });
    }

    applyClassFilter();
  }

  /* ---------- Kiểm tra biểu mẫu liên hệ ---------- */
  var contactForm = document.getElementById("contact-form");

  if (contactForm) {
    var result = document.getElementById("form-result");

    var setFieldError = function (fieldId, message) {
      var input = document.getElementById(fieldId);
      if (!input) return;
      var field = input.closest(".field");
      var error = field ? field.querySelector(".field__error") : null;
      if (field) field.classList.toggle("field--invalid", message !== "");
      if (error) error.textContent = message;
    };

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameInput = document.getElementById("ho-ten");
      var emailInput = document.getElementById("email");
      var phoneInput = document.getElementById("dien-thoai");
      var messageInput = document.getElementById("noi-dung");
      var valid = true;

      if (!nameInput.value.trim()) {
        setFieldError("ho-ten", "Vui lòng nhập họ và tên.");
        valid = false;
      } else {
        setFieldError("ho-ten", "");
      }

      var email = emailInput.value.trim();
      if (!email) {
        setFieldError("email", "Vui lòng nhập email.");
        valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setFieldError("email", "Email chưa đúng định dạng.");
        valid = false;
      } else {
        setFieldError("email", "");
      }

      var phone = phoneInput.value.trim();
      if (phone && !/^[0-9+\s().-]{8,15}$/.test(phone)) {
        setFieldError("dien-thoai", "Số điện thoại chưa hợp lệ.");
        valid = false;
      } else {
        setFieldError("dien-thoai", "");
      }

      if (!messageInput.value.trim()) {
        setFieldError("noi-dung", "Vui lòng nhập nội dung liên hệ.");
        valid = false;
      } else {
        setFieldError("noi-dung", "");
      }

      if (!valid) {
        result.className = "form__result form__result--error";
        result.textContent = "Vui lòng kiểm tra lại các thông tin được đánh dấu.";
        return;
      }

      result.className = "form__result form__result--ok";
      result.textContent =
        "Cảm ơn " +
        nameInput.value.trim() +
        ", liên hệ của bạn đã được ghi nhận (mô phỏng). Trung tâm sẽ phản hồi trong giờ làm việc.";
      contactForm.reset();
    });
  }
})();
