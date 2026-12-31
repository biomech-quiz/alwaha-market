/* ==========================================================================
   pages.js — منطق الصفحات (الرئيسية، المتجر، المنتج، السلة)
   ========================================================================== */

(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function qs(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  /* ---------------- home ---------------- */
  function renderHome() {
    var cats = document.getElementById('cats');
    if (cats) {
      cats.innerHTML = CATEGORIES.map(function (c) {
        var n = productsByCategory(c.id).length;
        return '' +
          '<a class="cat-card reveal" href="shop.html?cat=' + c.id + '">' +
            '<img src="' + c.img + '" alt="' + c.name + '" loading="lazy">' +
            '<b>' + c.name + '</b>' +
            '<span>' + n + ' منتج · ' + c.note + '</span>' +
          '</a>';
      }).join('');
    }

    var offs = document.getElementById('offers');
    if (offs) {
      offs.innerHTML = offers().slice(0, 3).map(function (p) {
        var pct = Math.round((1 - p.price / p.was) * 100);
        return '' +
          '<a class="offer reveal" href="product.html?id=' + p.id + '">' +
            '<span class="pct">-' + pct + '%</span>' +
            '<div>' +
              '<h3>' + p.name + '</h3>' +
              '<p>' + categoryName(p.cat) + ' · ' + p.unit + '</p>' +
              '<div class="offer-price"><span class="now">' + money(p.price) + ' ' + STORE.currency + '</span>' +
                '<span class="was">' + money(p.was) + '</span></div>' +
            '</div>' +
            '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
          '</a>';
      }).join('');
    }

    var best = document.getElementById('bestsellers');
    if (best) {
      var pick = PRODUCTS.slice().sort(function (a, b) {
        return (b.rating * b.reviews) - (a.rating * a.reviews);
      }).slice(0, 8);
      best.innerHTML = pick.map(function (p) { return WAHA.cardHTML(p); }).join('');
    }

    var shelf = document.getElementById('shelf-faces');
    if (shelf) {
      var picks = ['milk', 'dates', 'chips', 'rice-5', 'water', 'tomatoes'].map(productById).filter(Boolean);
      shelf.innerHTML = picks.map(function (p) {
        return '' +
          '<a class="face3d" href="product.html?id=' + p.id + '">' +
            '<img src="' + p.img + '" alt="' + p.name + '">' +
            '<b>' + p.name + '</b>' +
            '<span class="fp">' + money(p.price) + ' ' + STORE.currency + '</span>' +
          '</a>';
      }).join('');
    }

    WAHA.observeReveals(document);
    initShelf();
  }

  /* ---------------- 3d shelf ---------------- */
  function initShelf() {
    var stage = document.querySelector('[data-stage3d]');
    var ring = document.querySelector('[data-ring3d]');
    if (!stage || !ring) return;
    var faces = Array.prototype.slice.call(ring.children);
    if (!faces.length) return;
    var n = faces.length;
    var spin = 0;
    var dragOffset = 0;
    var dragging = false;
    var lastX = 0;
    var visible = true;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function radius() { return window.innerWidth < 640 ? 208 : 300; }

    function place() {
      var r = radius();
      faces.forEach(function (f, i) {
        f.style.transform = 'rotateY(' + (360 / n) * i + 'deg) translateZ(' + r + 'px)';
      });
    }
    place();
    window.addEventListener('resize', place);

    stage.addEventListener('pointerdown', function (e) {
      dragging = true;
      lastX = e.clientX;
      stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      dragOffset += (e.clientX - lastX) * 0.35;
      lastX = e.clientX;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      stage.addEventListener(ev, function () { dragging = false; });
    });

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(stage);
    }

    var current = 0;
    function loop() {
      requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (!dragging && !reduce) spin += 0.16;
      var target = spin + dragOffset;
      current += (target - current) * 0.12;
      ring.style.transform = 'rotateX(-3deg) rotateY(' + current.toFixed(2) + 'deg)';
    }
    loop();
  }

  /* ---------------- shop ---------------- */
  function renderShop() {
    var grid = document.getElementById('shop-grid');
    if (!grid) return;

    var state = {
      cat: qs('cat') || 'all',
      q: qs('q') || '',
      offersOnly: qs('offers') === '1',
      sort: 'featured'
    };

    var chips = document.getElementById('shop-chips');
    var search = document.getElementById('shop-search');
    var sortSel = document.getElementById('shop-sort');
    var countEl = document.getElementById('shop-count');
    var titleEl = document.getElementById('shop-title');

    function chipHTML(id, label, extra) {
      var on = state.cat === id && !state.offersOnly;
      return '<button class="chip' + (on ? ' on' : '') + '" data-cat="' + id + '">' + label + (extra || '') + '</button>';
    }

    function renderChips() {
      if (!chips) return;
      var html = chipHTML('all', 'كل المنتجات', ' <span style="opacity:.6">(' + PRODUCTS.length + ')</span>');
      html += CATEGORIES.map(function (c) {
        return chipHTML(c.id, c.name, ' <span style="opacity:.6">(' + productsByCategory(c.id).length + ')</span>');
      }).join('');
      html += '<button class="chip' + (state.offersOnly ? ' on' : '') + '" data-offers="1">عروض النهاردة (' + offers().length + ')</button>';
      chips.innerHTML = html;
    }

    function filtered() {
      var list = state.offersOnly ? offers() : productsByCategory(state.cat);
      if (state.q) {
        var q = state.q.trim();
        list = list.filter(function (p) {
          return (p.name + ' ' + categoryName(p.cat)).indexOf(q) !== -1;
        });
      }
      if (state.sort === 'price-asc') list = list.slice().sort(function (a, b) { return a.price - b.price; });
      if (state.sort === 'price-desc') list = list.slice().sort(function (a, b) { return b.price - a.price; });
      if (state.sort === 'rating') list = list.slice().sort(function (a, b) { return b.rating - a.rating; });
      return list;
    }

    function render() {
      var list = filtered();
      if (countEl) countEl.textContent = list.length + ' منتج';
      if (titleEl) {
        titleEl.textContent = state.offersOnly ? 'عروض النهاردة'
          : state.cat === 'all' ? 'كل المنتجات'
          : categoryName(state.cat);
      }
      grid.innerHTML = list.length
        ? list.map(function (p) { return WAHA.cardHTML(p); }).join('')
        : '<div class="no-results" style="grid-column:1/-1">مفيش نتايج للبحث ده. جرّب كلمة تانية أو شوف كل المنتجات.</div>';
      WAHA.observeReveals(grid);
    }

    renderChips();
    render();

    if (chips) {
      chips.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cat],[data-offers]');
        if (!b) return;
        if (b.hasAttribute('data-offers')) {
          state.offersOnly = true;
        } else {
          state.offersOnly = false;
          state.cat = b.getAttribute('data-cat');
        }
        renderChips();
        render();
      });
    }

    if (search) {
      search.value = state.q;
      search.addEventListener('input', function () {
        state.q = search.value;
        render();
      });
    }

    if (sortSel) {
      sortSel.addEventListener('change', function () {
        state.sort = sortSel.value;
        render();
      });
    }
  }

  /* ---------------- product ---------------- */
  function renderProduct() {
    var root = document.getElementById('pdp');
    if (!root) return;
    var p = productById(qs('id'));
    if (!p) {
      root.innerHTML = '<div class="no-results" style="grid-column:1/-1">المنتج مش موجود. ' +
        '<a href="shop.html" style="text-decoration:underline">ارجع لكل المنتجات</a></div>';
      return;
    }
    document.title = p.name + ' — ' + STORE.name;

    var off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;

    root.innerHTML = '' +
      '<div class="pdp-media">' +
        (off ? '<span class="pcard-badge">\u200E-' + off + '%</span>' : '') +
        '<img src="' + p.img + '" alt="' + p.name + '">' +
      '</div>' +
      '<div class="pdp-info">' +
        '<div class="crumbs"><a href="index.html">الرئيسية</a><span>/</span>' +
          '<a href="shop.html?cat=' + p.cat + '">' + categoryName(p.cat) + '</a><span>/</span>' +
          '<span>' + p.name + '</span></div>' +
        '<h1>' + p.name + '</h1>' +
        '<div class="pdp-meta">' +
          '<span class="meta-rate">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>' +
            '<b dir="ltr">' + p.rating.toFixed(1) + '</b>' +
            '<span class="meta-sep">·</span>' +
            '<span class="meta-count">' + p.reviews + ' تقييم</span>' +
          '</span>' +
          (p.name.indexOf(p.unit) > -1 ? '' : '<span class="meta-sep">·</span><span>' + p.unit + '</span>') +
          '<span class="meta-sep">·</span>' +
          '<span>متوفر في الفرع</span>' +
        '</div>' +
        '<div class="pdp-price">' +
          '<span class="now">' + money(p.price) + ' ' + STORE.currency + '</span>' +
          (p.was ? '<span class="was">' + money(p.was) + ' ' + STORE.currency + '</span>' : '') +
          (p.was ? '<span class="save">توفير ' + money(p.was - p.price) + ' ' + STORE.currency + '</span>' : '') +
        '</div>' +
        '<p class="pdp-desc">' + p.desc + '</p>' +
        '<div class="pdp-buy">' +
          '<div class="qty" style="height:48px;padding-inline:6px">' +
            '<button data-qty="' + p.id + '" data-delta="-1" aria-label="تقليل">' + WAHA.ICON.minus + '</button>' +
            '<span data-pdp-qty>1</span>' +
            '<button data-pdp-plus aria-label="زيادة">' + WAHA.ICON.plus + '</button>' +
          '</div>' +
          '<button class="btn btn-dark" data-pdp-add>' + WAHA.ICON.cart + ' ضيف للسلة</button>' +
          '<a class="btn btn-wa" target="_blank" rel="noopener" data-pdp-wa>' + WAHA.ICON.wa + ' اطلب على واتساب</a>' +
        '</div>' +
        '<ul class="pdp-facts">' +
          '<li>' + WAHE_CHECK() + ' توصيل في نفس اليوم داخل ' + STORE.city + '</li>' +
          '<li>' + WAHE_CHECK() + ' الدفع عند الاستلام</li>' +
          '<li>' + WAHE_CHECK() + ' استبدال أو استرجاع خلال 24 ساعة</li>' +
        '</ul>' +
      '</div>';

    function WAHE_CHECK() {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>';
    }

    var qtyEl = root.querySelector('[data-pdp-qty]');
    var qty = 1;

    function syncWa() {
      var msg = 'مرحبا سوق الواحة، عايز أطلب:\n• ' + p.name + ' × ' + qty + ' = ' +
        money(p.price * qty) + ' ' + STORE.currency + '\n(الطلب من الموقع التجريبي)';
      var a = root.querySelector('[data-pdp-wa]');
      if (a) a.href = WAHA.waLink(msg);
    }
    syncWa();

    root.querySelector('[data-pdp-plus]').addEventListener('click', function () {
      qty = Math.min(qty + 1, 99);
      qtyEl.textContent = qty;
      syncWa();
    });
    root.querySelector('[data-qty]').addEventListener('click', function () {
      qty = Math.max(qty - 1, 1);
      qtyEl.textContent = qty;
      syncWa();
    });
    root.querySelector('[data-pdp-add]').addEventListener('click', function () {
      WAHA.add(p.id, qty);
      WAHA.openCart();
    });

    var rel = document.getElementById('related');
    if (rel) {
      var list = PRODUCTS.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
      if (list.length < 4) {
        PRODUCTS.forEach(function (x) {
          if (list.length < 4 && x.id !== p.id && list.indexOf(x) === -1) list.push(x);
        });
      }
      rel.innerHTML = list.map(function (x) { return WAHA.cardHTML(x); }).join('');
      WAHA.observeReveals(rel);
    }
  }

  /* ---------------- cart page ---------------- */
  function renderCartPage() {
    var root = document.getElementById('cart-page');
    if (!root) return;

    var form = document.getElementById('cart-form');
    var c = WAHA.customer();
    if (form) {
      if (c.name) form.name.value = c.name;
      if (c.phone) form.phone.value = c.phone;
      if (c.address) form.address.value = c.address;
      form.addEventListener('input', function () {
        WAHA.saveCustomer({
          name: form.name.value.trim(),
          phone: form.phone.value.trim(),
          address: form.address.value.trim()
        });
        updateWa();
      });
    }

    function updateWa() {
      var a = document.getElementById('cart-wa');
      if (!a) return;
      a.href = WAHA.waLink(WAHA.orderMessage());
    }

    function draw() {
      var ls = WAHA.lines();
      var list = document.getElementById('cart-list');
      var summary = document.getElementById('cart-summary');

      if (!ls.length) {
        if (list) {
          list.innerHTML = '<div class="no-results">السلة فاضية. ' +
            '<a href="shop.html" style="text-decoration:underline">اتسوق دلوقتي</a></div>';
        }
        if (summary) summary.style.display = 'none';
        return;
      }
      if (summary) summary.style.display = '';

      if (list) {
        list.innerHTML = ls.map(function (l) {
          return '' +
            '<div class="cart-row">' +
              '<img src="' + l.product.img + '" alt="' + l.product.name + '">' +
              '<div>' +
                '<a class="cr-name" href="product.html?id=' + l.product.id + '">' + l.product.name + '</a>' +
                '<div class="cr-unit">' + l.product.unit + ' · ' + money(l.product.price) + ' ' + STORE.currency + '</div>' +
                '<button class="cl-remove" data-remove="' + l.product.id + '">شيل</button>' +
              '</div>' +
              '<div style="display:grid;gap:8px;justify-items:end">' +
                '<div class="qty">' +
                  '<button data-qty="' + l.product.id + '" data-delta="-1" aria-label="تقليل">' + WAHA.ICON.minus + '</button>' +
                  '<span>' + l.qty + '</span>' +
                  '<button data-qty="' + l.product.id + '" data-delta="1" aria-label="زيادة">' + WAHA.ICON.plus + '</button>' +
                '</div>' +
                '<b style="font-family:var(--font-display);font-size:14px">' + money(l.total) + ' ' + STORE.currency + '</b>' +
              '</div>' +
            '</div>';
        }).join('');
      }

      var totals = document.getElementById('cart-totals');
      if (totals) {
        var remain = STORE.freeOver - WAHA.subtotal();
        totals.innerHTML = '' +
          '<div><span>الإجمالي الفرعي · ' + WAHA.count() + ' منتج</span><span>' + money(WAHA.subtotal()) + ' ' + STORE.currency + '</span></div>' +
          '<div><span>التوصيل</span><span>' + (WAHA.fee() === 0 ? 'مجاني' : money(WAHA.fee()) + ' ' + STORE.currency) + '</span></div>' +
          '<div class="grand"><span>الإجمالي</span><span>' + money(WAHA.total()) + ' ' + STORE.currency + '</span></div>' +
          '<p class="summary-note">' + (remain > 0
            ? 'ضيف بـ ' + money(remain) + ' ' + STORE.currency + ' كمان والتوصيل يبقى مجاني.'
            : 'التوصيل مجاني على الطلب ده.') + '</p>';
      }
      updateWa();
    }

    draw();
    document.addEventListener('cart:change', draw);
  }

  ready(function () {
    renderHome();
    renderShop();
    renderProduct();
    renderCartPage();
  });
})();
