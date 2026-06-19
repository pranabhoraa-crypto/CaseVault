/* ============================================================
   CaseVault — script.js  (Vanilla JavaScript)
   CET138 Full Stack Development
   ------------------------------------------------------------
   Exposes a single global `CaseVault` namespace so inline
   handlers in the HTML stay readable. Each page only runs the
   code it needs (guarded by element checks), so one file powers
   the whole site.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Product data (stands in for a backend/database) ---------- */
  const PRODUCTS = [
    { id: "transparent", name: "Transparent Case", category: "Clear",    price: 3299, rating: 4.6, reviews: 212, stock: true,  img: "images/transparent.svg", badges: ["new"],  colors: ["Clear","Smoke"],          sizes: ["14","15","16 Pro"], desc: "Crystal-clear and slim, it shows off your iPhone's finish while shrugging off scratches with an anti-yellow coating." },
    { id: "silicone",    name: "Silicone Case",     category: "Silicone", price: 3999, rating: 4.8, reviews: 540, stock: true,  img: "images/silicone.svg",    badges: ["best"], colors: ["Blue","Black","Pink"],    sizes: ["14","15","16 Pro"], desc: "Soft-touch liquid silicone with a microfibre lining. Grippy, warm in the hand and machine-precise around every button." },
    { id: "leather",     name: "Leather Case",      category: "Leather",  price: 6599, rating: 4.7, reviews: 318, stock: true,  img: "images/leather.svg",     badges: ["best"], colors: ["Cognac","Black"],         sizes: ["15","16 Pro","16 Pro Max"], desc: "Full-grain leather that develops a natural patina over time. Quietly premium, with a soft microfibre interior." },
    { id: "magsafe",     name: "MagSafe Case",      category: "Clear",    price: 5299, rating: 4.9, reviews: 689, stock: true,  img: "images/magsafe.svg",     badges: ["best","new"], colors: ["Graphite","Silver"], sizes: ["14","15","16 Pro"], desc: "Perfectly aligned magnets snap to chargers, wallets and mounts. A satisfying click every single time." },
    { id: "carbon",      name: "Carbon Fiber Case", category: "Rugged",   price: 5999, rating: 4.5, reviews: 156, stock: true,  img: "images/carbon.svg",      badges: [],       colors: ["Carbon"],                 sizes: ["15","16 Pro"], desc: "Real carbon-weave texture over an aramid shell. Feather-light, seriously strong and impossibly thin." },
    { id: "rugged",      name: "Rugged Armor Case", category: "Rugged",   price: 4599, rating: 4.6, reviews: 401, stock: true,  img: "images/rugged.svg",      badges: [],       colors: ["Slate"],                  sizes: ["14","15","16 Pro","16 Pro Max"], desc: "Dual-layer defence with reinforced corners and tactile buttons. Drop-tested to 3 metres without flinching." },
    { id: "matte",       name: "Matte Black Case",  category: "Silicone", price: 3699, rating: 4.4, reviews: 188, stock: false, img: "images/matte.svg",       badges: [],       colors: ["Black"],                  sizes: ["14","15","16 Pro"], desc: "A fingerprint-resistant matte finish with a stealthy, understated look. Smooth, minimal and grippy." },
    { id: "gold",        name: "Luxury Gold Case",  category: "Designer", price: 10599, rating: 4.3, reviews: 97,  stock: true,  img: "images/gold.svg",        badges: ["new"],  colors: ["Gold"],                   sizes: ["15","16 Pro Max"], desc: "An electroplated gold shell with a mirror edge. Statement-making protection for those who like to stand out." },
    { id: "floral",      name: "Floral Case",       category: "Designer", price: 4399, rating: 4.5, reviews: 264, stock: true,  img: "images/floral.svg",      badges: [],       colors: ["Blossom"],                sizes: ["14","15"], desc: "Hand-illustrated blooms on a soft pastel base. Cheerful, feminine and surprisingly tough." },
    { id: "gaming",      name: "Gaming Case",       category: "Rugged",   price: 5599, rating: 4.7, reviews: 333, stock: true,  img: "images/gaming.svg",      badges: ["new"],  colors: ["Stealth"],                sizes: ["15","16 Pro"], desc: "Cooling channels and grippy trigger zones for marathon sessions. A stealthy dark shell with a subtle teal accent." },
    { id: "camera",      name: "Camera Protection Case", category: "Rugged", price: 4899, rating: 4.6, reviews: 142, stock: false, img: "images/camera.svg", badges: [], colors: ["Graphite"],              sizes: ["15","16 Pro","16 Pro Max"], desc: "A raised, reinforced ring guards every lens. Built for creators who never put the camera down." },
    { id: "limited",     name: "Limited Edition Case", category: "Designer", price: 11999, rating: 4.9, reviews: 78, stock: true, img: "images/limited.svg",     badges: ["best"], colors: ["Holo"],                  sizes: ["16 Pro","16 Pro Max"], desc: "A numbered holographic finish that shifts colour with the light. Only a few made — once they're gone, they're gone." }
  ];

  const COLOR_HEX = {
    Clear:"#dfe6ee", Smoke:"#7c8694", Blue:"#3a7bf0", Black:"#1d1d1f", Pink:"#ff9ec0",
    Cognac:"#8a4f2a", Graphite:"#36393f", Silver:"#c9ccd1", Carbon:"#1a1c20", Slate:"#3b4250",
    Gold:"#d4af37", Blossom:"#ff9ec0", Stealth:"#2aa9b6", Holo:"#a18cd1"
  };

  /* ---------- Helpers ---------- */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const money = (n) => "Rs " + Math.round(n).toLocaleString("en-IN");
  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  // Products that have per-colour image variants (images/{id}-{colour}.svg)
  const MULTICOLOR = { transparent: true, silicone: true, leather: true, magsafe: true };
  function imgFor(p, color) {
    if (color && MULTICOLOR[p.id]) return `images/${p.id}-${color.toLowerCase()}.svg`;
    return p.img;
  }

  function starString(rating) {
    const full = Math.round(rating);
    return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
  }

  /* ---------- Cart (persisted in localStorage) ---------- */
  const CART_KEY = "casevault_cart";

  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  }
  function cartCount() {
    return getCart().reduce((sum, it) => sum + it.qty, 0);
  }
  function updateCartCount() {
    const badge = $("#cartCount");
    if (badge) badge.textContent = cartCount();
  }

  function addToCart(id, qty = 1, color = null, size = null) {
    const product = byId(id);
    if (!product || !product.stock) return;
    const cart = getCart();
    const key = id + "|" + (color || "") + "|" + (size || "");
    const line = cart.find((it) => it.key === key);
    if (line) line.qty += qty;
    else cart.push({ key, id, qty, color, size });
    saveCart(cart);
    toast(`${product.name} added to bag`, "ok");
    renderCart();
  }
  function removeFromCart(key) {
    saveCart(getCart().filter((it) => it.key !== key));
    toast("Item removed", "info");
    renderCart();
  }
  function setQty(key, qty) {
    const cart = getCart();
    const line = cart.find((it) => it.key === key);
    if (!line) return;
    line.qty = Math.max(1, qty);
    saveCart(cart);
    renderCart();
  }
  function clearCart() {
    if (!getCart().length) { toast("Bag is already empty", "info"); return; }
    saveCart([]);
    toast("Bag cleared", "info");
    renderCart();
  }
  /* ---------- Upgraded checkout flow ---------- */
  function cartTotals() {
    const cart = getCart();
    const subtotal = cart.reduce((s, it) => s + byId(it.id).price * it.qty, 0);
    const vat = subtotal * 0.13;
    return { cart, subtotal, vat, total: subtotal + vat };
  }

  function checkout() {
    if (!getCart().length) { toast("Your bag is empty", "warn"); return; }
    const modalEl = $("#checkoutModal");
    if (!modalEl) { // fallback if markup missing
      saveCart([]); toast("Order placed — thank you!", "ok"); renderCart(); return;
    }
    // reset to step 1 (form) and hide success
    $("#checkoutForm").classList.remove("d-none");
    $("#checkoutSuccess").classList.add("d-none");
    // fill live order summary
    const { cart, subtotal, vat, total } = cartTotals();
    $("#coItems").innerHTML = cart.map((it) => {
      const p = byId(it.id);
      return `<div class="cv-co-line"><span>${p.name} <small class="cv-muted">×${it.qty}</small></span><span>${money(p.price * it.qty)}</span></div>`;
    }).join("");
    $("#coSubtotal").textContent = money(subtotal);
    $("#coVat").textContent = money(vat);
    $("#coTotal").textContent = money(total);
    // clear any prior validation state
    $$("#checkoutForm .is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    new bootstrap.Modal(modalEl).show();
  }

  function placeOrder() {
    const form = $("#checkoutForm");
    if (!form) return;
    let valid = true;
    $$("input[required], textarea[required]", form).forEach((field) => {
      let ok = field.value.trim().length > 0;
      if (field.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
      if (field.id === "coPhone") ok = /^[0-9+\-\s]{7,}$/.test(field.value.trim());
      field.classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });
    const pay = $("input[name='payMethod']:checked", form);
    if (!pay) { valid = false; toast("Choose a payment method", "warn"); }
    if (!valid) { toast("Please complete the highlighted fields", "warn"); return; }

    const { cart, total } = cartTotals();
    const orderId = "CV-" + Date.now().toString(36).toUpperCase().slice(-6);
    const method = pay.value;

    // capture ordered items BEFORE clearing the bag
    const itemsEl = $("#coOrderItems");
    if (itemsEl) {
      itemsEl.innerHTML = cart.map((it) => {
        const p = byId(it.id);
        const opts = [it.color, it.size && ("iPhone " + it.size)].filter(Boolean).join(" · ");
        return `<div class="cv-co-item">
            <img src="${imgFor(p, it.color)}" alt="${p.name}">
            <div class="cv-co-item-meta"><strong>${p.name}</strong><span class="cv-muted">${opts || ""} · Qty ${it.qty}</span></div>
            <span class="cv-co-item-price">${money(p.price * it.qty)}</span>
          </div>`;
      }).join("");
    }
    // capture delivery destination ("where")
    const dest = $("#coDeliverTo");
    if (dest) {
      const name = $("#coName").value.trim();
      const addr = $("#coAddress").value.trim();
      const city = $("#coCity").value.trim();
      dest.textContent = [name, addr, city].filter(Boolean).join(", ");
    }

    // fill the rest of the receipt
    $("#coOrderId").textContent = orderId;
    $("#coPaidTotal").textContent = money(total);
    $("#coMethod").textContent = method;
    form.classList.add("d-none");
    $("#checkoutSuccess").classList.remove("d-none");
    // clear the bag (the success screen is the confirmation)
    localStorage.setItem(CART_KEY, JSON.stringify([]));
    updateCartCount();
    renderCart();
  }

  /* ---------- Product card markup ---------- */
  function badgeHTML(p) {
    if (!p.stock) return '<span class="cv-badge cv-badge-out">Out of stock</span>';
    if (p.badges.includes("new"))  return '<span class="cv-badge cv-badge-new">New</span>';
    if (p.badges.includes("best")) return '<span class="cv-badge cv-badge-best">Best seller</span>';
    return '<span class="cv-badge cv-badge-stock">In stock</span>';
  }

  function cardHTML(p) {
    const out = !p.stock;
    const link = `product-details.html?id=${p.id}`;
    return `
      <div class="col-6 col-md-4 col-lg-3">
        <article class="cv-card ${out ? "is-out" : ""}">
          <a class="cv-card-media" href="${out ? "javascript:void(0)" : link}" aria-label="${p.name}">
            ${badgeHTML(p)}
            <img src="${p.img}" alt="${p.name}" loading="lazy">
          </a>
          <div class="cv-card-body">
            <span class="cv-card-cat">${p.category}</span>
            <h3 class="cv-card-name"><a href="${out ? "javascript:void(0)" : link}">${p.name}</a></h3>
            <div class="cv-card-rating">
              <span class="cv-stars" aria-label="${p.rating} out of 5">${starString(p.rating)}</span>
              <span>${p.rating.toFixed(1)} (${p.reviews})</span>
            </div>
            <div class="cv-card-foot">
              <span class="cv-price">${money(p.price)}</span>
              <button class="cv-add-btn" type="button" ${out ? "disabled aria-disabled='true'" : ""}
                onclick="CaseVault.addToCart('${p.id}')" aria-label="Add ${p.name} to bag">
                <i class="bi ${out ? "bi-slash-circle" : "bi-bag-plus"}"></i>
              </button>
            </div>
          </div>
        </article>
      </div>`;
  }

  function renderProductSlots() {
    const slots = {
      featured: PRODUCTS.filter((p) => p.badges.includes("best")).slice(0, 4),
      latest:   PRODUCTS.filter((p) => p.badges.includes("new")).slice(0, 4),
      best:     [...PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, 4)
    };
    $$("[data-product-slot]").forEach((el) => {
      const slot = el.getAttribute("data-product-slot");
      if (slot === "all") return; // handled by products page
      const list = slots[slot];
      if (list) el.innerHTML = list.map(cardHTML).join("");
    });
  }

  /* ---------- Products page: search / filter / sort ---------- */
  function initProductsPage() {
    const grid = $("#productGrid");
    if (!grid) return;
    const searchEl = $("#searchInput");
    const catEl    = $("#filterCategory");
    const sortEl   = $("#sortSelect");
    const countEl  = $("#resultCount");
    const emptyEl  = $("#emptyResults");

    function apply() {
      const q   = (searchEl.value || "").trim().toLowerCase();
      const cat = catEl.value;
      let list = PRODUCTS.filter((p) => {
        const matchQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
        const matchC = cat === "all" || p.category === cat;
        return matchQ && matchC;
      });
      switch (sortEl.value) {
        case "price-asc":  list.sort((a, b) => a.price - b.price); break;
        case "price-desc": list.sort((a, b) => b.price - a.price); break;
        case "rating":     list.sort((a, b) => b.rating - a.rating); break;
        case "name":       list.sort((a, b) => a.name.localeCompare(b.name)); break;
        default: /* featured: in-stock & badged first */
          list.sort((a, b) => (b.stock - a.stock) || (b.badges.length - a.badges.length));
      }
      grid.innerHTML = list.map(cardHTML).join("");
      if (countEl) countEl.textContent = list.length;
      emptyEl.classList.toggle("d-none", list.length > 0);
    }

    [searchEl, catEl, sortEl].forEach((el) => {
      el.addEventListener("input", apply);
      el.addEventListener("change", apply);
    });
    CaseVault.resetFilters = function () {
      searchEl.value = ""; catEl.value = "all"; sortEl.value = "featured"; apply();
    };
    apply();
  }

  /* ---------- Product details page ---------- */
  function initDetailsPage() {
    const wrap = $("#detailWrap");
    if (!wrap) return;
    const id = new URLSearchParams(location.search).get("id");
    const p = byId(id) || PRODUCTS[0];
    document.title = p.name + " · CaseVault";
    const crumb = $("#crumbName");
    if (crumb) crumb.textContent = p.name;

    const swatches = p.colors.map((c, i) =>
      `<button class="cv-swatch ${i === 0 ? "active" : ""}" style="background:${COLOR_HEX[c] || "#888"}"
        title="${c}" data-color="${c}" aria-label="Colour ${c}"></button>`).join("");
    const sizes = p.sizes.map((s, i) =>
      `<button class="cv-size-btn ${i === 0 ? "active" : ""}" data-size="${s}">${s}</button>`).join("");

    wrap.innerHTML = `
      <div class="col-lg-6">
        <div class="cv-detail-media"><img id="detailImg" src="${imgFor(p, p.colors[0])}" alt="${p.name}"></div>
      </div>
      <div class="col-lg-6">
        <span class="cv-card-cat">${p.category}</span>
        <h1 class="cv-detail-title">${p.name}</h1>
        <div class="cv-card-rating mb-2">
          <span class="cv-stars">${starString(p.rating)}</span>
          <span>${p.rating.toFixed(1)} · ${p.reviews} reviews</span>
        </div>
        <p class="cv-detail-price">${money(p.price)}</p>
        <p class="cv-muted">${p.desc}</p>
        <div class="cv-option-group">
          <span>Colour: <strong id="chosenColor">${p.colors[0]}</strong></span>
          <div class="cv-swatches">${swatches}</div>
        </div>
        <div class="cv-option-group">
          <span>Model</span>
          <div class="cv-sizes">${sizes}</div>
        </div>
        <div class="cv-option-group">
          <span>Quantity</span>
          <div class="cv-qty">
            <button type="button" aria-label="Decrease quantity" data-step="-1">−</button>
            <input type="number" id="detailQty" value="1" min="1" aria-label="Quantity">
            <button type="button" aria-label="Increase quantity" data-step="1">+</button>
          </div>
        </div>
        <div class="d-flex flex-wrap gap-2 mt-3">
          <button class="btn cv-btn-primary btn-lg" id="detailAdd" ${p.stock ? "" : "disabled"}>
            <i class="bi bi-bag-plus"></i> ${p.stock ? "Add to bag" : "Out of stock"}
          </button>
          <a href="cart.html" class="btn cv-btn-ghost btn-lg">View bag</a>
        </div>
        ${p.stock ? "" : '<p class="cv-form-msg err mt-2">This case is currently out of stock.</p>'}
      </div>`;

    // swatch + size selection
    let chosenColor = p.colors[0];
    let chosenSize  = p.sizes[0];
    wrap.addEventListener("click", (e) => {
      const sw = e.target.closest(".cv-swatch");
      if (sw) {
        $$(".cv-swatch", wrap).forEach((x) => x.classList.remove("active"));
        sw.classList.add("active");
        chosenColor = sw.dataset.color;
        $("#chosenColor").textContent = chosenColor;
        const img = $("#detailImg");
        if (img) img.src = imgFor(p, chosenColor);
      }
      const sz = e.target.closest(".cv-size-btn");
      if (sz) {
        $$(".cv-size-btn", wrap).forEach((x) => x.classList.remove("active"));
        sz.classList.add("active");
        chosenSize = sz.dataset.size;
      }
      const step = e.target.closest("[data-step]");
      if (step) {
        const input = $("#detailQty");
        input.value = Math.max(1, parseInt(input.value || "1", 10) + parseInt(step.dataset.step, 10));
      }
    });
    const addBtn = $("#detailAdd");
    if (addBtn && p.stock) {
      addBtn.addEventListener("click", () => {
        const qty = Math.max(1, parseInt($("#detailQty").value || "1", 10));
        addToCart(p.id, qty, chosenColor, chosenSize);
      });
    }
  }

  /* ---------- Cart page ---------- */
  function renderCart() {
    const itemsEl = $("#cartItems");
    if (!itemsEl) return; // not on cart page
    const cart = getCart();
    const emptyEl   = $("#cartEmpty");
    const summaryEl = $("#cartSummary");

    if (!cart.length) {
      itemsEl.innerHTML = "";
      emptyEl.classList.remove("d-none");
      if (summaryEl) summaryEl.style.display = "none";
    } else {
      emptyEl.classList.add("d-none");
      if (summaryEl) summaryEl.style.display = "";
      itemsEl.innerHTML = cart.map((it) => {
        const p = byId(it.id);
        const opts = [it.color, it.size && ("iPhone " + it.size)].filter(Boolean).join(" · ");
        return `
          <div class="cv-cart-item">
            <img class="cv-cart-thumb" src="${imgFor(p, it.color)}" alt="${p.name}">
            <div class="cv-cart-meta">
              <h3>${p.name}</h3>
              <span class="cv-muted">${opts || "&nbsp;"}</span>
              <div class="mt-2">
                <span class="cv-qty cv-qty-sm">
                  <button type="button" aria-label="Decrease" onclick="CaseVault.setQty('${it.key}', ${it.qty - 1})">−</button>
                  <input type="number" value="${it.qty}" min="1"
                    onchange="CaseVault.setQty('${it.key}', parseInt(this.value||'1',10))" aria-label="Quantity">
                  <button type="button" aria-label="Increase" onclick="CaseVault.setQty('${it.key}', ${it.qty + 1})">+</button>
                </span>
              </div>
            </div>
            <div class="cv-cart-controls">
              <span class="cv-cart-line-price">${money(p.price * it.qty)}</span>
              <button class="cv-cart-remove" type="button" aria-label="Remove ${p.name}"
                onclick="CaseVault.removeFromCart('${it.key}')"><i class="bi bi-trash3"></i></button>
            </div>
          </div>`;
      }).join("");
    }

    // totals
    const subtotal = cart.reduce((s, it) => s + byId(it.id).price * it.qty, 0);
    const tax = subtotal * 0.13;            // 13% VAT, Nepal-style
    const total = subtotal + tax;
    const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
    set("#sumSubtotal", money(subtotal));
    set("#sumTax", money(tax));
    set("#sumTotal", money(total));
  }

  /* ---------- Theme toggle ---------- */
  function initTheme() {
    const KEY = "casevault_theme";
    const saved = localStorage.getItem(KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (prefersDark ? "dark" : "light");
    const btn = $("#themeToggle");
    setTheme(theme);

    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
        setTheme(next);
        localStorage.setItem(KEY, next);
      });
    }
    function setTheme(t) {
      document.documentElement.setAttribute("data-bs-theme", t);
      const icon = btn && btn.querySelector("i");
      if (icon) icon.className = t === "dark" ? "bi bi-sun" : "bi bi-moon-stars";
    }
  }

  /* ---------- Toast notifications ---------- */
  function toast(message, type = "info") {
    const zone = $("#toastZone");
    if (!zone) return;
    const icons = { ok: "bi-check-lg", info: "bi-info-lg", warn: "bi-exclamation-lg" };
    const el = document.createElement("div");
    el.className = `toast cv-toast cv-toast-${type}`;
    el.setAttribute("role", "status");
    el.innerHTML = `<div class="toast-body">
        <span class="cv-toast-icon"><i class="bi ${icons[type] || icons.info}"></i></span>
        <span>${message}</span>
      </div>`;
    zone.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 2600 });
    t.show();
    el.addEventListener("hidden.bs.toast", () => el.remove());
  }

  /* ---------- Newsletter / footer subscribe ---------- */
  function subscribe(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const msgId = inputId === "footerEmail" ? "footerNewsMsg" : "newsMsg";
    const msg = document.getElementById(msgId);
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    if (!ok) {
      if (msg) { msg.textContent = "Please enter a valid email address."; msg.className = "cv-form-msg err d-block text-center mt-2"; }
      toast("Enter a valid email", "warn");
      return;
    }
    if (msg) { msg.textContent = "You're subscribed — welcome aboard!"; msg.className = "cv-form-msg ok d-block text-center mt-2"; }
    toast("Subscribed! 10% code on its way", "ok");
    input.value = "";
  }

  /* ---------- Contact form validation ---------- */
  function initContactForm() {
    const form = $("#contactForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      const emailEl = $("#cfEmail");
      $$("input, textarea", form).forEach((field) => {
        let fieldOk = field.checkValidity();
        if (field === emailEl) fieldOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        field.classList.toggle("is-invalid", !fieldOk);
        if (!fieldOk) valid = false;
      });
      if (!valid) { toast("Please fix the highlighted fields", "warn"); return; }
      const modalEl = $("#contactModal");
      if (modalEl) new bootstrap.Modal(modalEl).show();
      form.reset();
      $$(".is-invalid", form).forEach((el) => el.classList.remove("is-invalid"));
    });
    // live clear of error state
    $$("input, textarea", form).forEach((field) => {
      field.addEventListener("input", () => field.classList.remove("is-invalid"));
    });
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((a) => {
      const href = a.getAttribute("href");
      if (href.length <= 1) return;
      a.addEventListener("click", (e) => {
        const target = document.querySelector(href);
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth", block: "start" }); }
      });
    });
  }

  /* ---------- Public namespace ---------- */
  window.CaseVault = {
    addToCart, removeFromCart, setQty, clearCart, checkout, placeOrder,
    subscribe, resetFilters: function () {}, products: PRODUCTS
  };

  /* ---------- Boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    updateCartCount();
    renderProductSlots();
    initProductsPage();
    initDetailsPage();
    renderCart();
    initContactForm();
    initSmoothScroll();
  });
})();
