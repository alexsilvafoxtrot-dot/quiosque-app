/* ============================================================
   Quiosque — Pedidos na Praia
   SPA em JavaScript puro: cardápio com busca, detalhe do item,
   pedido com persistência local e status simulado em tempo real.
   ============================================================ */

"use strict";

/* ---------------- Dados do cardápio (demonstração) ---------------- */

const CATEGORIES = [
  { id: "bebidas", label: "Bebidas" },
  { id: "porcoes", label: "Porções" },
  { id: "lanches", label: "Lanches" },
  { id: "doces", label: "Doces e Gelados" },
];

const MENU = [
  /* Bebidas */
  { id: "agua-sem-gas", category: "bebidas", icon: "i-cup", name: "Água sem gás 500 ml", desc: "Garrafa gelada, ideal para acompanhar qualquer pedido.", price: 5 },
  { id: "agua-com-gas", category: "bebidas", icon: "i-cup", name: "Água com gás 500 ml", desc: "Garrafa gelada com gás, refrescante na medida.", price: 6 },
  { id: "agua-de-coco", category: "bebidas", icon: "i-coconut", name: "Água de coco", desc: "Coco verde gelado, servido com canudo.", price: 12, tag: "Mais pedido" },
  { id: "suco-laranja", category: "bebidas", icon: "i-cup", name: "Suco natural de laranja", desc: "Feito na hora, copo de 400 ml sem açúcar adicionado.", price: 14 },
  { id: "suco-maracuja", category: "bebidas", icon: "i-cup", name: "Suco de maracujá", desc: "Polpa natural batida na hora, copo de 400 ml.", price: 14 },
  { id: "refrigerante", category: "bebidas", icon: "i-cup", name: "Refrigerante lata 350 ml", desc: "Coca-Cola, guaraná ou soda — informe no pedido.", price: 7 },
  { id: "cha-gelado", category: "bebidas", icon: "i-cup", name: "Chá gelado de limão", desc: "Chá preto com limão e hortelã, copo de 400 ml.", price: 10 },
  { id: "caipirinha", category: "bebidas", icon: "i-cup", name: "Caipirinha de limão", desc: "Clássica, com limão macerado e gelo. Somente para maiores de 18 anos.", price: 22 },

  /* Porções */
  { id: "batata-frita", category: "porcoes", icon: "i-fries", name: "Porção de batata frita", desc: "Batatas crocantes com sal grosso, serve 2 pessoas.", price: 22, tag: "Mais pedido" },
  { id: "isca-de-peixe", category: "porcoes", icon: "i-fish", name: "Isca de peixe", desc: "Tiras de peixe empanadas e fritas, com molho tártaro.", price: 38 },
  { id: "camarao-alho-oleo", category: "porcoes", icon: "i-fish", name: "Camarão alho e óleo", desc: "Camarões salteados no alho e azeite, com limão.", price: 48 },
  { id: "mandioca-frita", category: "porcoes", icon: "i-fries", name: "Mandioca frita", desc: "Mandioca macia por dentro e crocante por fora.", price: 24 },
  { id: "bolinho-de-peixe", category: "porcoes", icon: "i-fish", name: "Bolinho de peixe (6 un.)", desc: "Bolinhos temperados da casa, acompanham molho de pimenta.", price: 28 },

  /* Lanches */
  { id: "sanduiche-frango", category: "lanches", icon: "i-sandwich", name: "Sanduíche natural de frango", desc: "Pão de forma, frango desfiado, cenoura e alface.", price: 18 },
  { id: "hamburguer", category: "lanches", icon: "i-burger", name: "Hambúrguer da casa", desc: "Blend 150 g, queijo, alface, tomate e molho especial.", price: 28, tag: "Novo" },
  { id: "wrap-atum", category: "lanches", icon: "i-sandwich", name: "Wrap de atum", desc: "Tortilha com atum, milho, alface e maionese leve.", price: 24 },
  { id: "pastel-queijo", category: "lanches", icon: "i-sandwich", name: "Pastel de queijo", desc: "Pastel frito na hora, queijo muçarela derretido.", price: 12 },
  { id: "pastel-camarao", category: "lanches", icon: "i-sandwich", name: "Pastel de camarão", desc: "Pastel frito na hora com recheio de camarão temperado.", price: 16 },

  /* Doces e gelados */
  { id: "acai", category: "doces", icon: "i-bowl", name: "Açaí 300 ml", desc: "Açaí batido com banana; granola e leite ninho opcionais.", price: 18, tag: "Mais pedido" },
  { id: "picole", category: "doces", icon: "i-icecream", name: "Picolé de frutas", desc: "Sabores: morango, manga, coco ou limão.", price: 8 },
  { id: "sorvete-coco", category: "doces", icon: "i-icecream", name: "Sorvete de coco (bola)", desc: "Bola generosa de sorvete artesanal de coco.", price: 10 },
  { id: "mousse-maracuja", category: "doces", icon: "i-bowl", name: "Mousse de maracujá", desc: "Mousse leve com calda da fruta, potinho de 120 g.", price: 12 },
  { id: "salada-frutas", category: "doces", icon: "i-bowl", name: "Salada de frutas", desc: "Frutas da estação picadas na hora, copo de 300 ml.", price: 14 },
];

const MENU_BY_ID = new Map(MENU.map((item) => [item.id, item]));

/* ---------------- Utilidades ---------------- */

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatPrice = (value) => currency.format(value);

function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const $ = (selector) => document.querySelector(selector);

/* ---------------- Estado ---------------- */

const STORAGE_KEY = "quiosque-cart-v1";

const state = {
  screen: "welcome",
  category: "todas",
  search: "",
  lines: [], // { key, itemId, qty, note }
  name: "",
  table: "",
  serviceFee: false,
  modalItem: null,
  modalQty: 1,
  lastFocused: null,
  order: null,
  statusTimers: [],
};

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      lines: state.lines,
      name: state.name,
      table: state.table,
      serviceFee: state.serviceFee,
    }));
  } catch (_) { /* armazenamento indisponível: segue sem persistir */ }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.lines)) {
      state.lines = data.lines.filter(
        (line) => MENU_BY_ID.has(line.itemId) && Number.isInteger(line.qty) && line.qty > 0
      );
    }
    if (typeof data.name === "string") state.name = data.name;
    if (typeof data.table === "string") state.table = data.table;
    if (typeof data.serviceFee === "boolean") state.serviceFee = data.serviceFee;
  } catch (_) { /* ignora dados inválidos */ }
}

function cartCount() {
  return state.lines.reduce((sum, line) => sum + line.qty, 0);
}

function cartSubtotal() {
  return state.lines.reduce((sum, line) => sum + MENU_BY_ID.get(line.itemId).price * line.qty, 0);
}

function cartTotals() {
  const subtotal = cartSubtotal();
  const service = state.serviceFee ? subtotal * 0.10 : 0;
  return { subtotal, service, total: subtotal + service };
}

/* ---------------- Navegação entre telas ---------------- */

const SCREENS = {
  welcome: $("#screen-welcome"),
  menu: $("#screen-menu"),
  cart: $("#screen-cart"),
  confirmation: $("#screen-confirmation"),
};

function showScreen(name) {
  state.screen = name;
  Object.entries(SCREENS).forEach(([key, el]) => { el.hidden = key !== name; });
  updateChrome();
  const heading = SCREENS[name].querySelector("h1, h2");
  if (heading) heading.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function updateChrome() {
  const count = cartCount();
  const badge = $("#cart-badge");
  badge.hidden = count === 0;
  badge.textContent = String(count);
  $("#header-cart").setAttribute(
    "aria-label",
    count === 0 ? "Ver meu pedido (vazio)" : `Ver meu pedido (${count} ${count === 1 ? "item" : "itens"})`
  );

  const bar = $("#bottom-bar");
  const showBar = state.screen === "menu" && count > 0;
  bar.hidden = !showBar;
  if (showBar) {
    $("#bottom-bar-count").textContent = count === 1 ? "1 item" : `${count} itens`;
    $("#bottom-bar-total").textContent = formatPrice(cartTotals().total);
  }
}

/* ---------------- Toast ---------------- */

let toastTimer = null;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

/* ---------------- Cardápio ---------------- */

function tileClass(category) {
  return `tile-${category}`;
}

function itemTile(item, extraClass = "") {
  return `<span class="item-tile ${tileClass(item.category)} ${extraClass}" aria-hidden="true"><svg focusable="false"><use href="#${item.icon}"/></svg></span>`;
}

function renderChips() {
  const wrap = $("#category-chips");
  const all = [{ id: "todas", label: "Todas" }, ...CATEGORIES];
  wrap.innerHTML = all.map((cat) => `
    <button type="button" class="chip" data-category="${cat.id}" aria-pressed="${state.category === cat.id}">${cat.label}</button>
  `).join("");
  wrap.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      renderChips();
      renderMenu();
    });
  });
}

function filteredItems() {
  const query = normalize(state.search);
  return MENU.filter((item) => {
    if (state.category !== "todas" && item.category !== state.category) return false;
    if (!query) return true;
    const haystack = normalize(`${item.name} ${item.desc} ${CATEGORIES.find((c) => c.id === item.category).label}`);
    return query.split(/\s+/).every((word) => haystack.includes(word));
  });
}

function renderMenu() {
  const list = $("#menu-list");
  const items = filteredItems();
  const countEl = $("#results-count");
  const emptyEl = $("#menu-empty");

  countEl.textContent = items.length === 0
    ? "Nenhum item encontrado."
    : items.length === 1 ? "1 item encontrado." : `${items.length} itens encontrados.`;

  emptyEl.hidden = items.length > 0;
  list.hidden = items.length === 0;
  if (items.length === 0) { list.innerHTML = ""; return; }

  const groups = CATEGORIES
    .map((cat) => ({ cat, items: items.filter((i) => i.category === cat.id) }))
    .filter((group) => group.items.length > 0);

  list.innerHTML = groups.map(({ cat, items: groupItems }) => `
    <div class="menu-category">
      <h3>${cat.label}</h3>
      <div class="menu-grid">
        ${groupItems.map((item) => `
          <button type="button" class="menu-item" data-item="${item.id}" aria-label="${item.name}, ${formatPrice(item.price)}. Ver detalhes">
            ${itemTile(item)}
            <span class="item-body">
              <span class="item-top">
                <span class="item-name">${item.name}</span>
                ${item.tag ? `<span class="item-tag">${item.tag}</span>` : ""}
              </span>
              <span class="item-desc">${item.desc}</span>
              <span class="item-bottom">
                <span class="item-price">${formatPrice(item.price)}</span>
                <span class="item-add"><svg aria-hidden="true" focusable="false"><use href="#i-plus"/></svg> Adicionar</span>
              </span>
            </span>
          </button>
        `).join("")}
      </div>
    </div>
  `).join("");

  list.querySelectorAll(".menu-item").forEach((btn) => {
    btn.addEventListener("click", () => openItemModal(btn.dataset.item, btn));
  });
}

function clearFilters() {
  state.search = "";
  state.category = "todas";
  $("#search-input").value = "";
  $("#search-clear").hidden = true;
  renderChips();
  renderMenu();
}

/* ---------------- Modal do item ---------------- */

function openItemModal(itemId, invoker) {
  const item = MENU_BY_ID.get(itemId);
  if (!item) return;
  state.modalItem = item;
  state.modalQty = 1;
  state.lastFocused = invoker || document.activeElement;

  const tile = $("#modal-tile");
  tile.className = `modal-tile ${tileClass(item.category)}`;
  tile.innerHTML = `<svg focusable="false"><use href="#${item.icon}"/></svg>`;

  $("#modal-title").textContent = item.name;
  $("#modal-desc").textContent = item.desc;
  $("#modal-price").textContent = formatPrice(item.price);
  $("#item-note").value = "";
  updateModalQty();

  $("#modal-backdrop").hidden = false;
  document.body.style.overflow = "hidden";
  $("#modal-close").focus();
}

function closeItemModal() {
  $("#modal-backdrop").hidden = true;
  document.body.style.overflow = "";
  state.modalItem = null;
  if (state.lastFocused && document.contains(state.lastFocused)) {
    state.lastFocused.focus();
  }
  state.lastFocused = null;
}

function updateModalQty() {
  $("#qty-value").textContent = String(state.modalQty);
  $("#qty-minus").disabled = state.modalQty <= 1;
  const item = state.modalItem;
  $("#btn-add-item").textContent = item
    ? `Adicionar ao pedido · ${formatPrice(item.price * state.modalQty)}`
    : "Adicionar ao pedido";
}

function addModalItemToCart() {
  const item = state.modalItem;
  if (!item) return;
  const note = $("#item-note").value.trim();
  const key = `${item.id}::${normalize(note)}`;
  const existing = state.lines.find((line) => line.key === key);
  if (existing) {
    existing.qty += state.modalQty;
  } else {
    state.lines.push({ key, itemId: item.id, qty: state.modalQty, note });
  }
  saveState();
  closeItemModal();
  updateChrome();
  showToast(`${item.name} adicionado ao pedido.`);
}

function trapModalFocus(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    closeItemModal();
    return;
  }
  if (event.key !== "Tab") return;
  const modal = $("#item-modal");
  const focusables = [...modal.querySelectorAll("button, input, [tabindex]")]
    .filter((el) => !el.disabled && el.offsetParent !== null);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ---------------- Carrinho ---------------- */

function renderCart() {
  const linesEl = $("#cart-lines");
  const emptyEl = $("#cart-empty");
  const contentEl = $("#cart-content");
  const isEmpty = state.lines.length === 0;

  emptyEl.hidden = !isEmpty;
  contentEl.hidden = isEmpty;
  if (isEmpty) { linesEl.innerHTML = ""; updateChrome(); return; }

  linesEl.innerHTML = state.lines.map((line) => {
    const item = MENU_BY_ID.get(line.itemId);
    return `
      <li class="cart-line" data-key="${line.key}">
        ${itemTile(item)}
        <div class="cart-line-body">
          <p class="cart-line-name">${item.name}</p>
          ${line.note ? `<p class="cart-line-note">“${line.note}”</p>` : ""}
          <p class="cart-line-price">${formatPrice(item.price * line.qty)}</p>
        </div>
        <div class="stepper" role="group" aria-label="Quantidade de ${item.name}">
          <button type="button" class="stepper-btn" data-action="minus" aria-label="Diminuir quantidade de ${item.name}">
            <svg aria-hidden="true" focusable="false"><use href="#i-minus"/></svg>
          </button>
          <output class="stepper-value" aria-live="polite">${line.qty}</output>
          <button type="button" class="stepper-btn" data-action="plus" aria-label="Aumentar quantidade de ${item.name}">
            <svg aria-hidden="true" focusable="false"><use href="#i-plus"/></svg>
          </button>
        </div>
        <button type="button" class="line-remove" data-action="remove" aria-label="Remover ${item.name} do pedido">
          <svg aria-hidden="true" focusable="false"><use href="#i-trash"/></svg>
        </button>
      </li>
    `;
  }).join("");

  linesEl.querySelectorAll(".cart-line").forEach((row) => {
    const key = row.dataset.key;
    row.querySelector('[data-action="plus"]').addEventListener("click", () => changeLineQty(key, 1));
    row.querySelector('[data-action="minus"]').addEventListener("click", () => changeLineQty(key, -1));
    row.querySelector('[data-action="remove"]').addEventListener("click", () => removeLine(key));
  });

  renderTotals();
  updateChrome();
}

function renderTotals() {
  const { subtotal, service, total } = cartTotals();
  $("#subtotal-value").textContent = formatPrice(subtotal);
  $("#service-row").hidden = !state.serviceFee;
  $("#service-value").textContent = formatPrice(service);
  $("#total-value").textContent = formatPrice(total);
}

function changeLineQty(key, delta) {
  const line = state.lines.find((l) => l.key === key);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) {
    state.lines = state.lines.filter((l) => l.key !== key);
    showToast(`${MENU_BY_ID.get(line.itemId).name} removido do pedido.`);
  }
  saveState();
  renderCart();
}

function removeLine(key) {
  const line = state.lines.find((l) => l.key === key);
  if (!line) return;
  state.lines = state.lines.filter((l) => l.key !== key);
  saveState();
  renderCart();
  showToast(`${MENU_BY_ID.get(line.itemId).name} removido do pedido.`);
}

/* ---------------- Confirmação e status ---------------- */

const STATUS_FLOW = [
  { id: "received", progress: 14, message: "Recebemos seu pedido e já vamos começar o preparo." },
  { id: "preparing", progress: 55, message: "Seu pedido está em preparo na cozinha do quiosque." },
  { id: "ready", progress: 100, message: "Pronto! É só retirar no balcão e aproveitar a praia." },
];

function confirmOrder() {
  if (state.lines.length === 0) return;
  const { subtotal, service, total } = cartTotals();
  const number = `Q-${String(100 + Math.floor(Math.random() * 900))}`;

  state.order = {
    number,
    lines: state.lines.map((line) => ({ ...line })),
    name: state.name.trim(),
    table: state.table.trim(),
    serviceFee: state.serviceFee,
    subtotal, service, total,
  };

  state.lines = [];
  saveState();
  renderCart();
  renderConfirmation();
  showScreen("confirmation");
  startStatusFlow();
}

function renderConfirmation() {
  const order = state.order;
  if (!order) return;
  $("#order-number").textContent = order.number;

  const metaParts = [];
  if (order.name) metaParts.push(`Pedido de ${order.name}`);
  if (order.table) metaParts.push(`Mesa/guarda-sol ${order.table}`);
  $("#confirmation-meta").textContent = metaParts.length
    ? `${metaParts.join(" · ")}. Guarde o número do pedido para retirar.`
    : "Guarde o número do pedido para retirar no balcão.";

  $("#summary-lines").innerHTML = order.lines.map((line) => {
    const item = MENU_BY_ID.get(line.itemId);
    return `
      <li>
        <span><span class="summary-qty">${line.qty}×</span> ${item.name}${line.note ? `<span class="summary-note">“${line.note}”</span>` : ""}</span>
        <span>${formatPrice(item.price * line.qty)}</span>
      </li>
    `;
  }).join("");

  $("#summary-subtotal").textContent = formatPrice(order.subtotal);
  $("#summary-service-row").hidden = !order.serviceFee;
  $("#summary-service").textContent = formatPrice(order.service);
  $("#summary-total").textContent = formatPrice(order.total);
}

function setStatusStep(index) {
  const step = STATUS_FLOW[index];
  document.querySelectorAll("#status-steps li").forEach((li, i) => {
    const isFinal = index === STATUS_FLOW.length - 1;
    li.classList.toggle("is-done", i < index || (isFinal && i === index));
    li.classList.toggle("is-current", i === index);
    if (i === index) li.setAttribute("aria-current", "step");
    else li.removeAttribute("aria-current");
  });
  $("#status-progress-bar").style.width = `${step.progress}%`;
  $("#status-message").textContent = step.message;
}

function startStatusFlow() {
  state.statusTimers.forEach(clearTimeout);
  state.statusTimers = [];
  setStatusStep(0);
  state.statusTimers.push(setTimeout(() => setStatusStep(1), 6000));
  state.statusTimers.push(setTimeout(() => setStatusStep(2), 15000));
}

function newOrder() {
  state.statusTimers.forEach(clearTimeout);
  state.statusTimers = [];
  state.order = null;
  showScreen("menu");
  showToast("Pedido novo iniciado. Bom apetite!");
}

/* ---------------- Ligações de eventos ---------------- */

function bindEvents() {
  $("#btn-start").addEventListener("click", () => showScreen("menu"));

  $("#brand-home").addEventListener("click", (event) => {
    event.preventDefault();
    showScreen("welcome");
  });

  const goToCart = () => { renderCart(); showScreen("cart"); };
  $("#header-cart").addEventListener("click", goToCart);
  $("#bottom-bar-btn").addEventListener("click", goToCart);
  $("#cart-back").addEventListener("click", () => showScreen("menu"));
  $("#btn-keep-ordering").addEventListener("click", () => showScreen("menu"));
  $("#cart-empty-go").addEventListener("click", () => showScreen("menu"));

  const searchInput = $("#search-input");
  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    $("#search-clear").hidden = searchInput.value.length === 0;
    renderMenu();
  });
  $("#search-clear").addEventListener("click", () => {
    searchInput.value = "";
    state.search = "";
    $("#search-clear").hidden = true;
    renderMenu();
    searchInput.focus();
  });
  $("#empty-clear").addEventListener("click", clearFilters);

  /* Modal */
  $("#modal-close").addEventListener("click", closeItemModal);
  $("#modal-backdrop").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeItemModal();
  });
  $("#item-modal").addEventListener("keydown", trapModalFocus);
  document.addEventListener("keydown", (event) => {
    if (!$("#modal-backdrop").hidden && event.key === "Escape") closeItemModal();
  });
  $("#qty-plus").addEventListener("click", () => {
    state.modalQty = Math.min(20, state.modalQty + 1);
    updateModalQty();
  });
  $("#qty-minus").addEventListener("click", () => {
    state.modalQty = Math.max(1, state.modalQty - 1);
    updateModalQty();
  });
  $("#btn-add-item").addEventListener("click", addModalItemToCart);

  /* Formulário do pedido */
  $("#customer-name").addEventListener("input", (event) => {
    state.name = event.target.value;
    saveState();
  });
  $("#table-number").addEventListener("input", (event) => {
    state.table = event.target.value;
    saveState();
  });
  $("#service-fee").addEventListener("change", (event) => {
    state.serviceFee = event.target.checked;
    saveState();
    renderTotals();
    updateChrome();
  });

  $("#btn-confirm").addEventListener("click", confirmOrder);
  $("#btn-new-order").addEventListener("click", newOrder);
}

/* ---------------- Inicialização ---------------- */

function init() {
  loadState();
  $("#customer-name").value = state.name;
  $("#table-number").value = state.table;
  $("#service-fee").checked = state.serviceFee;
  renderChips();
  renderMenu();
  renderCart();
  bindEvents();
  showScreen("welcome");
}

document.addEventListener("DOMContentLoaded", init);
