/* Sitio público + panel admin de Plantado.
   El menú vive en Firestore (colecciones "products" y "extras") y se
   escucha en tiempo real: cualquier cambio hecho desde el panel admin
   se refleja al instante en la web pública, sin tocar ningún archivo.
   firebase-config.js inicializa `db` (Firestore) y `auth` (Authentication).
   escapeHtml() y demás helpers viven en shared.js. */

/* ---------- Estructura fija de categorías del menú ---------- */

const TABS = [
  {
    id: "calientes",
    label: "Café caliente",
    note: "Todas nuestras bebidas se vaporizan a 65º. Si lo querés a mayor temperatura, avisanos :)"
  },
  { id: "frias", label: "Café frío &amp; otras bebidas", note: "" },
  { id: "panaderia", label: "Panadería", note: "" },
  {
    id: "comer",
    label: "Para comer",
    note: "Consultar opción veggie en prensados. Te invitamos a ver nuestras opciones del día en el mostrador."
  },
  { id: "combos", label: "Combos", note: "" }
];

const GROUP_ORDER = {
  calientes: ["Café solo", "Té", "Café con leche"],
  frias: ["Café frío", "Otras bebidas"],
  panaderia: ["Laminados", "Pastelería"],
  comer: ["Prensados", "Tostones", "Desayunos"],
  combos: ["Combos"]
};

const GROUP_WIDE = {
  "Café con leche": true,
  "Prensados": true,
  "Combos": true
};

/* ---------- Datos en vivo desde Firestore ---------- */

let PRODUCTS_CACHE = [];
let EXTRAS_CACHE = [];

function groupProducts(products) {
  const byTab = {};
  products.forEach(p => {
    if (!byTab[p.tabId]) byTab[p.tabId] = {};
    if (!byTab[p.tabId][p.groupTitle]) {
      byTab[p.tabId][p.groupTitle] = { wide: !!p.wide, items: [] };
    }
    byTab[p.tabId][p.groupTitle].items.push(p);
  });
  Object.values(byTab).forEach(groups => {
    Object.values(groups).forEach(g => g.items.sort((a, b) => (a.order || 0) - (b.order || 0)));
  });
  return byTab;
}

function orderedGroupTitles(tabId, groupsObj) {
  const known = GROUP_ORDER[tabId] || [];
  const all = Object.keys(groupsObj);
  const rest = all
    .filter(g => !known.includes(g))
    .sort((a, b) => {
      const minA = Math.min(...groupsObj[a].items.map(i => i.order || 0));
      const minB = Math.min(...groupsObj[b].items.map(i => i.order || 0));
      return minA - minB;
    });
  return [...known.filter(g => all.includes(g)), ...rest];
}

function groupExtras(extras) {
  const byTab = {};
  extras.forEach(e => (byTab[e.tabId] = byTab[e.tabId] || []).push(e));
  Object.values(byTab).forEach(list => list.sort((a, b) => (a.order || 0) - (b.order || 0)));
  return byTab;
}

/* ---------- Render público ---------- */

function renderMenuItem(item) {
  let nameHtml = escapeHtml(item.name);
  if (item.desc) {
    nameHtml += `<span class="desc">${escapeHtml(item.desc)}</span>`;
  }
  let html = `<div class="menu-item"><span class="name">${nameHtml}</span>`;
  if (item.prices && item.prices.length) {
    html += `<span class="dots"></span><span class="price">${formatItemPrice(item)}</span>`;
  }
  html += `</div>`;
  return html;
}

function renderMenuGroup(group) {
  const wideAttr = group.wide ? ' style="grid-column:1 / -1;"' : "";
  return (
    `<div class="menu-cat"${wideAttr}><h3>${escapeHtml(group.title)}</h3>` +
    group.items.map(renderMenuItem).join("") +
    `</div>`
  );
}

function renderPublicMenu() {
  const tabsContainer = document.getElementById("menuTabs");
  const panelsContainer = document.getElementById("menuPanels");
  if (!tabsContainer || !panelsContainer) return;

  const byTab = groupProducts(PRODUCTS_CACHE);
  const extrasByTab = groupExtras(EXTRAS_CACHE);
  const activeTab = panelsContainer.querySelector(".menu-panel.active")?.dataset.panel || TABS[0].id;

  tabsContainer.innerHTML = TABS.map(
    tab => `<button class="menu-tab-btn${tab.id === activeTab ? " active" : ""}" data-tab="${tab.id}">${tab.label}</button>`
  ).join("");

  panelsContainer.innerHTML = TABS.map(tab => {
    const groupsObj = byTab[tab.id] || {};
    const order = orderedGroupTitles(tab.id, groupsObj);
    const groupsHtml = order.map(title => renderMenuGroup({ title, wide: groupsObj[title].wide, items: groupsObj[title].items })).join("");
    const extras = extrasByTab[tab.id] || [];
    let html = `<div class="menu-panel${tab.id === activeTab ? " active" : ""}" data-panel="${tab.id}">`;
    html += `<div class="menu-grid">${groupsHtml}</div>`;

    const hasExtras = extras.length > 0;
    const hasNote = !!tab.note;
    if (hasExtras || hasNote) {
      html += `<div class="menu-footnote">`;
      if (hasExtras) {
        const extrasText = extras
          .map(e => `${escapeHtml(e.label)}: ${e.prefix || ""}${formatPrice(e.value)}`)
          .join(" · ");
        html += `<p>${extrasText}</p>`;
      }
      if (hasNote) html += `<p>${escapeHtml(tab.note.replace(/&amp;/g, "&"))}</p>`;
      html += `</div>`;
    }
    html += `</div>`;
    return html;
  }).join("");

  wireMenuTabs();
}

function wireMenuTabs() {
  const tabBtns = document.querySelectorAll(".menu-tab-btn");
  const panels = document.querySelectorAll(".menu-panel");
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active"));
      panels.forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      const target = document.querySelector(`.menu-panel[data-panel="${btn.dataset.tab}"]`);
      if (target) target.classList.add("active");
    });
  });
}

function startMenuListeners() {
  db.collection("products").onSnapshot(
    snap => {
      PRODUCTS_CACHE = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderPublicMenu();
      if (isLoggedIn() && !adminModal.hidden) renderAdminForm();
    },
    err => console.error("Error leyendo productos:", err)
  );
  db.collection("extras").onSnapshot(
    snap => {
      EXTRAS_CACHE = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderPublicMenu();
      if (isLoggedIn() && !adminModal.hidden) renderAdminForm();
    },
    err => console.error("Error leyendo extras:", err)
  );
}

startMenuListeners();

const navToggle = document.getElementById("navToggle");
const navList = document.getElementById("navList");
navToggle.addEventListener("click", () => navList.classList.toggle("open"));
navList.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navList.classList.remove("open")));

/* =========================================================
   Panel administrativo (modal dentro del sitio)
   Login real con Firebase Authentication. Lectura del menú es
   pública; la escritura en Firestore solo funciona con un
   usuario autenticado (ver reglas de seguridad en Firestore).
   ========================================================= */

/* Firebase Authentication necesita un email por dentro. Para que el login
   del panel sea por "usuario" y no por correo, cada nombre de usuario se
   mapea a un email interno con este dominio ficticio (nunca se envía nada
   a ese dominio, solo se usa como identificador para Firebase). */
const ADMIN_USER_DOMAIN = "plantado-cafe.local";

function usernameToEmail(username) {
  return username.trim().toLowerCase().replace(/\s+/g, "") + "@" + ADMIN_USER_DOMAIN;
}

let currentUser = null;

const adminModal = document.getElementById("adminModal");
const adminLoginView = document.getElementById("adminLoginView");
const adminEditorView = document.getElementById("adminEditorView");

auth.onAuthStateChanged(user => {
  currentUser = user;
});

function isLoggedIn() {
  return !!currentUser;
}

function openAdminModal() {
  adminModal.hidden = false;
  if (isLoggedIn()) {
    showEditorView();
  } else {
    showLoginView();
  }
}

function closeAdminModal() {
  adminModal.hidden = true;
}

function showLoginView() {
  adminLoginView.hidden = false;
  adminEditorView.hidden = true;
  document.getElementById("loginError").style.display = "none";
  document.getElementById("loginPass").value = "";
}

function showEditorView() {
  adminLoginView.hidden = true;
  adminEditorView.hidden = false;
  renderAdminForm();
}

document.getElementById("adminToggle").addEventListener("click", openAdminModal);
document.getElementById("adminBackdrop").addEventListener("click", closeAdminModal);
document.getElementById("adminCloseLogin").addEventListener("click", closeAdminModal);
document.getElementById("adminCloseEditor").addEventListener("click", closeAdminModal);

document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const username = document.getElementById("loginUser").value.trim();
  const email = usernameToEmail(username);
  const pass = document.getElementById("loginPass").value;
  const errorBox = document.getElementById("loginError");
  const submitBtn = e.target.querySelector("button[type=submit]");

  submitBtn.disabled = true;
  auth
    .signInWithEmailAndPassword(email, pass)
    .then(() => {
      errorBox.style.display = "none";
      showEditorView();
    })
    .catch(() => {
      errorBox.style.display = "block";
    })
    .finally(() => {
      submitBtn.disabled = false;
    });
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  auth.signOut().then(closeAdminModal);
});

/* ---------- Acciones sobre Firestore ---------- */

function addProduct(tabId, groupTitle, name, desc, price) {
  const wide = !!GROUP_WIDE[groupTitle];
  return db.collection("products").add({
    tabId,
    groupTitle,
    wide,
    name,
    desc: desc || "",
    prices: [{ label: "", value: Number(price) || 0 }],
    order: Date.now()
  });
}

function updateProductField(id, field, value) {
  return db.collection("products").doc(id).update({ [field]: value });
}

function updateProductPrices(id, prices) {
  return db.collection("products").doc(id).update({ prices });
}

function deleteProduct(id) {
  return db.collection("products").doc(id).delete();
}

function addExtra(tabId, label, value, prefix) {
  return db.collection("extras").add({
    tabId,
    label,
    value: Number(value) || 0,
    prefix: prefix || "",
    order: Date.now()
  });
}

function updateExtraField(id, field, value) {
  return db.collection("extras").doc(id).update({ [field]: value });
}

function deleteExtra(id) {
  return db.collection("extras").doc(id).delete();
}

/* ---------- Construcción del formulario de edición ---------- */

function renderAdminForm() {
  const container = document.getElementById("tabsContainer");
  if (!container) return;

  const scrollParent = adminEditorView;
  const scrollTop = scrollParent ? scrollParent.scrollTop : 0;

  const byTab = groupProducts(PRODUCTS_CACHE);
  const extrasByTab = groupExtras(EXTRAS_CACHE);

  container.innerHTML = TABS.map(tab => renderAdminTabSection(tab, byTab[tab.id] || {}, extrasByTab[tab.id] || [])).join("");
  wireAdminHandlers();

  if (scrollParent) scrollParent.scrollTop = scrollTop;
}

function renderAdminTabSection(tab, groupsObj, extras) {
  const order = orderedGroupTitles(tab.id, groupsObj);
  const groupsHtml = order.map(title => renderAdminGroup(tab.id, title, groupsObj[title])).join("");
  const groupOptions = order.map(g => `<option value="${escapeHtml(g)}">`).join("");
  const cleanLabel = tab.label.replace(/&amp;/g, "&");

  return `
    <div class="admin-tab-section" data-tab="${tab.id}">
      <h2>${cleanLabel}</h2>
      ${groupsHtml || '<p class="item-none">Todavía no hay productos en esta categoría.</p>'}
      <div class="admin-group admin-extras">
        <h3>Extras / adicionales</h3>
        ${renderAdminExtras(extras)}
        <div class="admin-add-form small">
          <div class="add-form-grid">
            <input class="add-extra-label" placeholder="Nombre del extra (ej: Leche de almendra)">
            <input class="add-extra-value" type="number" min="0" step="50" placeholder="Precio">
            <label class="prefix-check"><input type="checkbox" class="add-extra-prefix"> mostrar con "+"</label>
            <button class="btn-admin small admin-add-extra-btn" data-tab="${tab.id}" type="button">Agregar extra</button>
          </div>
        </div>
      </div>
      <div class="admin-add-form">
        <h3>Agregar producto</h3>
        <datalist id="groups-${tab.id}">${groupOptions}</datalist>
        <div class="add-form-grid">
          <input class="add-name" placeholder="Nombre">
          <input class="add-desc" placeholder="Descripción (opcional)">
          <input class="add-group" list="groups-${tab.id}" placeholder="Categoría (ej: Café solo)">
          <input class="add-price" type="number" min="0" step="50" placeholder="Precio">
          <button class="btn-admin small admin-add-product-btn" data-tab="${tab.id}" type="button">+ Agregar producto</button>
        </div>
      </div>
    </div>
  `;
}

function renderAdminGroup(tabId, title, group) {
  const itemsHtml = group.items.map(item => renderAdminItemRow(tabId, item)).join("");
  return `
    <div class="admin-group">
      <h3>${escapeHtml(title)}</h3>
      ${itemsHtml}
    </div>
  `;
}

function renderAdminItemRow(tabId, item) {
  const pricesHtml = (item.prices || [])
    .map(
      (p, pi) => `
      <div class="admin-price-field" data-price-index="${pi}">
        <input class="size-label-input" data-field="label" value="${escapeHtml(p.label || "")}" placeholder="Tamaño" title="Ej: Med, Gr (vacío si es precio único)">
        <span class="currency">$</span>
        <input type="number" min="0" step="50" class="price-value-input" data-field="value" value="${p.value}">
        <button class="price-remove-btn" title="Quitar este precio" data-price-index="${pi}" type="button">×</button>
      </div>
    `
    )
    .join("");

  return `
    <div class="admin-item-row" data-id="${item.id}" data-tab="${tabId}">
      <div class="admin-item-info">
        <input class="admin-edit-input name-input" data-field="name" value="${escapeHtml(item.name)}">
        <input class="admin-edit-input desc-input" data-field="desc" value="${escapeHtml(item.desc || "")}" placeholder="Descripción (opcional)">
      </div>
      <div class="admin-price-fields">
        ${pricesHtml}
        <button class="price-add-btn" title="Agregar variante de precio (ej: Med/Gr)" type="button">+ precio</button>
      </div>
      <span class="row-save-flash"></span>
      <button class="admin-delete-btn" title="Eliminar producto" type="button">Eliminar</button>
    </div>
  `;
}

function renderAdminExtras(extras) {
  if (!extras.length) return '<p class="item-none">Sin extras cargados.</p>';
  return extras
    .map(
      e => `
    <div class="admin-item-row" data-id="${e.id}" data-extra="1">
      <div class="admin-item-info">
        <input class="admin-edit-input name-input" data-field="label" value="${escapeHtml(e.label)}">
      </div>
      <div class="admin-price-fields">
        <div class="admin-price-field">
          <span class="currency">${e.prefix === "+" ? "+$" : "$"}</span>
          <input type="number" min="0" step="50" class="price-value-input" data-field="value" value="${e.value}">
        </div>
      </div>
      <span class="row-save-flash"></span>
      <button class="admin-delete-btn" title="Eliminar extra" type="button">Eliminar</button>
    </div>
  `
    )
    .join("");
}

/* ---------- Eventos del editor (delegados en #tabsContainer) ---------- */

function wireAdminHandlers() {
  const container = document.getElementById("tabsContainer");
  if (!container || container.dataset.wired) return;
  container.dataset.wired = "1";

  container.addEventListener("change", e => {
    const row = e.target.closest(".admin-item-row");
    if (!row) return;
    const id = row.dataset.id;
    const isExtra = row.dataset.extra === "1";

    if (e.target.classList.contains("admin-edit-input")) {
      const field = e.target.dataset.field;
      const value = e.target.value.trim();
      const promise = isExtra ? updateExtraField(id, field, value) : updateProductField(id, field, value);
      flashRow(row, promise);
    } else if (e.target.classList.contains("price-value-input") || e.target.classList.contains("size-label-input")) {
      if (isExtra) {
        const value = Number(row.querySelector(".price-value-input").value) || 0;
        flashRow(row, updateExtraField(id, "value", value));
      } else {
        const prices = [...row.querySelectorAll(".admin-price-field")].map(f => ({
          label: f.querySelector(".size-label-input").value,
          value: Number(f.querySelector(".price-value-input").value) || 0
        }));
        flashRow(row, updateProductPrices(id, prices));
      }
    }
  });

  container.addEventListener("click", e => {
    const target = e.target;

    if (target.classList.contains("admin-delete-btn")) {
      const row = target.closest(".admin-item-row");
      const isExtra = row.dataset.extra === "1";
      const label = row.querySelector(".name-input")?.value || (isExtra ? "este extra" : "este producto");
      if (!confirm(`¿Eliminar "${label}"?`)) return;
      const promise = isExtra ? deleteExtra(row.dataset.id) : deleteProduct(row.dataset.id);
      promise
        .then(() => setSaveStatus(`"${label}" eliminado`, true))
        .catch(err => {
          console.error(err);
          setSaveStatus("Error al eliminar", false);
        });
      return;
    }

    if (target.classList.contains("price-add-btn")) {
      const row = target.closest(".admin-item-row");
      const id = row.dataset.id;
      const prices = [...row.querySelectorAll(".admin-price-field")].map(f => ({
        label: f.querySelector(".size-label-input").value,
        value: Number(f.querySelector(".price-value-input").value) || 0
      }));
      prices.push({ label: "", value: 0 });
      updateProductPrices(id, prices).catch(err => console.error(err));
      return;
    }

    if (target.classList.contains("price-remove-btn")) {
      const row = target.closest(".admin-item-row");
      const id = row.dataset.id;
      const prices = [...row.querySelectorAll(".admin-price-field")].map(f => ({
        label: f.querySelector(".size-label-input").value,
        value: Number(f.querySelector(".price-value-input").value) || 0
      }));
      const idx = Number(target.dataset.priceIndex);
      prices.splice(idx, 1);
      if (prices.length === 0) prices.push({ label: "", value: 0 });
      updateProductPrices(id, prices).catch(err => console.error(err));
      return;
    }

    if (target.classList.contains("admin-add-product-btn")) {
      const tabId = target.dataset.tab;
      const form = target.closest(".add-form-grid");
      const name = form.querySelector(".add-name").value.trim();
      const desc = form.querySelector(".add-desc").value.trim();
      const group = form.querySelector(".add-group").value.trim();
      const price = form.querySelector(".add-price").value;
      if (!name || !group) {
        alert("Completá al menos el nombre y la categoría.");
        return;
      }
      addProduct(tabId, group, name, desc, price)
        .then(() => {
          form.querySelectorAll("input").forEach(i => (i.value = ""));
          setSaveStatus("Producto agregado ✓", true);
        })
        .catch(err => {
          console.error(err);
          setSaveStatus("Error al agregar producto", false);
        });
      return;
    }

    if (target.classList.contains("admin-add-extra-btn")) {
      const tabId = target.dataset.tab;
      const wrap = target.closest(".admin-add-form");
      const label = wrap.querySelector(".add-extra-label").value.trim();
      const value = wrap.querySelector(".add-extra-value").value;
      const prefix = wrap.querySelector(".add-extra-prefix").checked ? "+" : "";
      if (!label) {
        alert("Completá el nombre del extra.");
        return;
      }
      addExtra(tabId, label, value, prefix)
        .then(() => setSaveStatus("Extra agregado ✓", true))
        .catch(err => {
          console.error(err);
          setSaveStatus("Error al agregar extra", false);
        });
      return;
    }
  });
}

function flashRow(row, promise) {
  const flash = row.querySelector(".row-save-flash");
  Promise.resolve(promise)
    .then(() => {
      if (!flash) return;
      flash.textContent = "Guardado ✓";
      flash.classList.add("ok");
      setTimeout(() => {
        flash.textContent = "";
        flash.classList.remove("ok");
      }, 2000);
    })
    .catch(err => {
      console.error(err);
      if (flash) {
        flash.textContent = "Error al guardar";
        flash.classList.remove("ok");
      }
    });
}

function setSaveStatus(text, ok) {
  const el = document.getElementById("saveStatus");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("ok", !!ok);
  clearTimeout(setSaveStatus._t);
  setSaveStatus._t = setTimeout(() => {
    el.textContent = "";
  }, 2500);
}
