/* Body Scent - รายการสินค้า
   ใช้ได้ทั้งเปิดไฟล์ตรงๆ (file://) และบนเว็บโฮสต์ ไม่ต้องใช้ fetch */

const PRODUCTS = [
  { id: "fresh-30",       name: "น้ำหอมฉีดตัว Fresh เล็ก 30ml",       mood: "fresh",     type: "spray",   size: "30ml",  price: 89,  image: "images/fresh.jpg" },
  { id: "fresh-100",      name: "น้ำหอมฉีดตัว Fresh ใหญ่ 100ml",      mood: "fresh",     type: "spray",   size: "100ml", price: 199, image: "images/fresh.jpg" },
  { id: "sweet-30",       name: "น้ำหอมฉีดตัว Sweet เล็ก 30ml",       mood: "sweet",     type: "spray",   size: "30ml",  price: 89,  image: "images/sweet.jpg" },
  { id: "sweet-100",      name: "น้ำหอมฉีดตัว Sweet ใหญ่ 100ml",      mood: "sweet",     type: "spray",   size: "100ml", price: 199, image: "images/sweet.jpg" },
  { id: "confident-30",   name: "น้ำหอมฉีดตัว Confident เล็ก 30ml",   mood: "confident", type: "spray",   size: "30ml",  price: 89,  image: "images/confident.jpg" },
  { id: "confident-100",  name: "น้ำหอมฉีดตัว Confident ใหญ่ 100ml",  mood: "confident", type: "spray",   size: "100ml", price: 199, image: "images/confident.jpg" },
  { id: "romance-30",     name: "น้ำหอมฉีดตัว Romance เล็ก 30ml",     mood: "romance",   type: "spray",   size: "30ml",  price: 89,  image: "images/romance.jpg" },
  { id: "romance-100",    name: "น้ำหอมฉีดตัว Romance ใหญ่ 100ml",    mood: "romance",   type: "spray",   size: "100ml", price: 199, image: "images/romance.jpg" },
  { id: "rollon-fresh",   name: "โรลออน Fresh",                       mood: "fresh",     type: "rollon",  size: null,    price: 149, image: "images/fresh.jpg" },
  { id: "rollon-sweet",   name: "โรลออน Sweet",                       mood: "sweet",     type: "rollon",  size: null,    price: 149, image: "images/sweet.jpg" }
];

/* ข้อมูล mood (ชื่อแสดงผล) ใช้คู่กับสีใน style.css (.mood-fresh ฯลฯ) */
const MOODS = {
  fresh:     { label: "Fresh" },
  sweet:     { label: "Sweet" },
  confident: { label: "Confident" },
  romance:   { label: "Romance" }
};

/* แปลงราคาเป็นข้อความ เช่น 89 -> "฿89" */
function formatPrice(price) {
  return "฿" + price.toLocaleString("th-TH");
}
