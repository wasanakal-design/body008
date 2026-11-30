/* Body Scent - script.js (ใช้ร่วมกันทุกหน้า)
   - product.html : โหลด products.json แสดงการ์ด + กรองตาม mood
   - order.html   : เติม item/price จาก URL ลงฟอร์ม + ส่งออเดอร์ไป Apps Script
   - admin.html   : ดึง CSV จาก Google Sheets มาแสดงเป็นตาราง
   แต่ละส่วนจะทำงานเฉพาะเมื่อหน้านั้นมี element ที่เกี่ยวข้อง */

const ORDER_API_URL = "https://script.google.com/macros/s/AKfycbw5k0g9x8-qWJbdquVWLj5VT95-Dvn5ZgeTM0FoLhOJCfjchpbA55txpcpCeeuNN9_qaw/exec";
const ORDERS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSDnu0FxWeorncBlADoKFmaEF6PZrUpdh1M73pw4reLHZnrH9U43EGRLhxioYNUQlJQbn4OTXF6L4g5/pub?gid=0&single=true&output=csv";

const MOOD_FILTERS = [
  { key: "all",       label: "ทั้งหมด" },
  { key: "fresh",     label: "Fresh" },
  { key: "sweet",     label: "Sweet" },
  { key: "confident", label: "Confident" },
  { key: "romance",   label: "Romance" }
];

/* ---------- Helpers ---------- */
function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatBaht(price) {
  return "฿" + Number(price).toLocaleString("th-TH");
}

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

/* ==========================================================
   1) product.html
   ========================================================== */
function initProductPage() {
  const filterBar = document.getElementById("filter-bar");
  const listEl = document.getElementById("product-list");
  if (!filterBar || !listEl) return;

  let products = [];
  let currentMood = "all";

  function renderFilterBar() {
    filterBar.innerHTML = MOOD_FILTERS.map(function (f) {
      const active = f.key === currentMood ? " is-active" : "";
      return '<button type="button" class="btn btn--small filter-btn' + active +
             '" data-mood="' + f.key + '">' + f.label + "</button>";
    }).join("");
  }

  function productCard(p) {
    const sizeText = p.size ? p.size : (p.type === "rollon" ? "โรลออน" : "");
    const orderUrl = "order.html?item=" + encodeURIComponent(p.name) +
                     "&price=" + encodeURIComponent(p.price);
    return (
      '<article class="product-card mood-' + escapeHtml(p.mood) + '">' +
        '<div class="product-card__img">' +
          '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
        "</div>" +
        '<div class="product-card__body">' +
          '<div class="product-card__mood"><span class="mood-dot"></span>' + escapeHtml(capitalize(p.mood)) + "</div>" +
          '<h3 class="product-card__name">' + escapeHtml(p.name) + "</h3>" +
          '<div class="product-card__size">' + escapeHtml(sizeText) + "</div>" +
          '<div class="product-card__price">' + formatBaht(p.price) + "</div>" +
          '<a class="btn btn--small" href="' + orderUrl + '">สั่งซื้อ</a>' +
        "</div>" +
      "</article>"
    );
  }

  function renderProducts() {
    const items = currentMood === "all"
      ? products
      : products.filter(function (p) { return p.mood === currentMood; });

    if (items.length === 0) {
      listEl.innerHTML = '<p class="text-center">ไม่พบสินค้า</p>';
      return;
    }
    listEl.innerHTML = items.map(productCard).join("");
  }

  function setMood(mood) {
    currentMood = mood;
    renderFilterBar();
    renderProducts();
  }

  filterBar.addEventListener("click", function (e) {
    const btn = e.target.closest("button[data-mood]");
    if (!btn) return;
    setMood(btn.getAttribute("data-mood"));
  });

  // mood เริ่มต้นจาก ?mood=xxx
  const paramMood = (new URLSearchParams(window.location.search).get("mood") || "").toLowerCase();
  if (MOOD_FILTERS.some(function (f) { return f.key === paramMood; })) {
    currentMood = paramMood;
  }
  renderFilterBar();

  fetch("products.json")
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      // รองรับทั้ง [ ... ] และ { "ชื่อคีย์ใดก็ได้": [ ... ] }
      let list = [];
      if (Array.isArray(data)) {
        list = data;
      } else if (data && typeof data === "object") {
        const vals = Object.values(data);
        list = vals.find(Array.isArray) ||
               vals.filter(function (v) { return v && typeof v === "object"; });
      }
      products = list.map(function (p) {
        return Object.assign({}, p, { mood: String(p.mood || "").toLowerCase() });
      });
      renderProducts();
    })
    .catch(function (err) {
      console.error(err);
      listEl.innerHTML = '<p class="text-center">โหลดรายการสินค้าไม่สำเร็จ กรุณาลองใหม่อีกครั้ง</p>';
    });
}

/* ==========================================================
   2) order.html
   ========================================================== */
function setFieldValue(el, value) {
  if (!el) return;
  if ("value" in el) {
    el.value = value;
  } else {
    el.textContent = value;
  }
}

function initOrderPage() {
  const form = document.getElementById("orderForm");
  if (!form) return;

  // เติม item และ price จาก URL ลงช่อง #items และ #total ทันที
  const params = new URLSearchParams(window.location.search);
  const item = params.get("item");
  const price = params.get("price");
  if (item !== null) setFieldValue(document.getElementById("items"), item);
  if (price !== null) setFieldValue(document.getElementById("total"), price);

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const getVal = function (id) {
      const el = document.getElementById(id);
      return el ? String(el.value).trim() : "";
    };

    const payload = {
      customerName: getVal("customerName"),
      contact: getVal("contact"),
      items: getVal("items"),
      total: getVal("total"),
      note: getVal("note")
    };

    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    fetch(ORDER_API_URL, {
      method: "POST",
      body: JSON.stringify(payload)
    })
      .then(() => {
        window.location.href = "thankyou.html";
      })
      .catch(error => {
        console.error(error);
        alert("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
        if (submitBtn) submitBtn.disabled = false;
      });
  });
}

/* ==========================================================
   3) admin.html
   ========================================================== */

/* parse CSV เอง: รองรับ field ใน "..." , "" แทน " , และขึ้นบรรทัดใหม่ใน field */
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1); // ตัด BOM

  for (let i = 0; i < text.length; i++) {
    const c = text[i];

    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else { inQuotes = false; }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field); field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      rows.push(row); row = [];
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  // ตัดแถวว่าง
  return rows.filter(function (r) {
    return r.some(function (cell) { return cell.trim() !== ""; });
  });
}

function initAdminPage() {
  const tbody = document.querySelector("#ordersTable tbody");
  if (!tbody) return;

  const COLS = 6; // วันเวลา, ชื่อลูกค้า, เบอร์โทร/Line, รายการสินค้า, จำนวนเงินรวม, หมายเหตุ

  function showMessage(msg) {
    tbody.innerHTML = '<tr><td colspan="' + COLS + '" style="text-align:center;">' + escapeHtml(msg) + "</td></tr>";
  }

  showMessage("กำลังโหลดข้อมูล...");

  // เติม t= กัน cache เพื่อให้ได้ออเดอร์ล่าสุด
  const url = ORDERS_CSV_URL + "&t=" + Date.now();

  fetch(url, { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.text();
    })
    .then(function (text) {
      const rows = parseCSV(text);
      const dataRows = rows.slice(1); // ข้ามแถวหัวตาราง

      if (dataRows.length === 0) {
        showMessage("ยังไม่มีรายการสั่งซื้อ");
        return;
      }

      // Sheet เพิ่มแถวใหม่ต่อท้ายเสมอ → กลับลำดับให้รายการล่าสุดขึ้นก่อน
      dataRows.reverse();

      tbody.innerHTML = dataRows.map(function (r) {
        let tds = "";
        for (let i = 0; i < COLS; i++) {
          tds += "<td>" + escapeHtml(r[i] || "") + "</td>";
        }
        return "<tr>" + tds + "</tr>";
      }).join("");
    })
    .catch(function (err) {
      console.error(err);
      showMessage("โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    });
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initProductPage();
  initOrderPage();
  initAdminPage();
});
