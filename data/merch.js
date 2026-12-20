/* XPECTO merchandise. One object per product.
 * image:  optional photo or animation of the product (png, webp, gif, mp4, webm or Lottie .json),
 *         e.g. 'assets/merch/tee.webp'. Without it, the drawn illustration for that id is used.
 * cols:   colour swatches (hex). sizes: leave out for one-size items. badge: 'New', 'Best value'... */
window.XPECTO_MERCH = [
  {id: "tee", name: "Crew Tee", cat: "Apparel", price: 499, desc: "Heavy cotton, XP badge on the chest.", cols: ["#1f3a68", "#ffffff", "#e8452c"], sizes: ["S", "M", "L", "XL"], bg: "#bfe6fa", image: ""},
  {id: "hoodie", name: "Storm Hoodie", cat: "Apparel", price: 1199, desc: "For cold nights on deck.", cols: ["#2b2b36", "#22a86b", "#8e5bd6"], sizes: ["S", "M", "L", "XL"], bg: "#cde8c4", badge: "New", image: ""},
  {id: "cap", name: "Captain's Cap", cat: "Accessories", price: 349, desc: "Curved brim, embroidered badge.", cols: ["#e8452c", "#1f3a68", "#f2e4c4"], bg: "#ffe0b0", image: ""},
  {id: "mug", name: "Grog Mug", cat: "Accessories", price: 299, desc: "Holds coffee, chai or grog.", cols: ["#ffffff", "#ffc93c", "#1f8fd6"], bg: "#f6d4e2", image: ""},
  {id: "tote", name: "Loot Tote", cat: "Accessories", price: 249, desc: "Carries books, snacks, plunder.", cols: ["#f2e4c4", "#2b2b36"], bg: "#d9e4f5", image: ""},
  {id: "bottle", name: "Sea Bottle", cat: "Accessories", price: 399, desc: "Steel, keeps water cold all fest.", cols: ["#1f8fd6", "#e8452c", "#2b2b36"], bg: "#c8f0ec", image: ""},
  {id: "stickers", name: "Sticker Map Pack", cat: "Stickers", price: 99, desc: "Eight waterproof stickers.", cols: [], bg: "#fff0b3", image: ""},
  {id: "bundle", name: "Full Crew Bundle", cat: "Apparel", price: 999, desc: "Tee, cap and stickers together.", cols: [], sizes: ["S", "M", "L", "XL"], bg: "#ffd3a8", badge: "Best value", image: ""},
];
