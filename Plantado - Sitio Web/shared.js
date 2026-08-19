/* Funciones compartidas entre el sitio público y el panel admin (script.js).
   Se cargan siempre después de firebase-config.js. */

function formatPrice(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return "$0";
  return "$" + n.toLocaleString("es-AR");
}

function formatItemPrice(item) {
  if (!item.prices || item.prices.length === 0) return "";
  return item.prices
    .map(p => {
      const prefix = p.prefix || "";
      const label = p.label ? p.label + " " : "";
      return prefix + label + formatPrice(p.value);
    })
    .join(" · ");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
