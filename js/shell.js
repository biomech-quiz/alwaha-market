/* ==========================================================================
   shell.js — الهيدر، الفوتر، سلة المشتريات، والتوست
   ========================================================================== */

(function () {
  'use strict';

  var CART_KEY = 'waha_cart_v1';
  var CUSTOMER_KEY = 'waha_customer_v1';

  var ICON = {
    cart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h2.2l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.3l1.4-7.2H6"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    wa: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4 0 1.4 1 2.8 1.2 3 .1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.8.5-.1 1.6-.7 1.9-1.3.2-.6.2-1.2.2-1.3-.1-.1-.2-.2-.4-.3zM12 2.2A9.8 9.8 0 0 0 2.2 12c0 1.7.4 3.4 1.3 4.9L2 22l5.3-1.4c1.4.8 3 1.2 4.7 1.2A9.8 9.8 0 0 0 22 12 9.8 9.8 0 0 0 12 2.2z"/></svg>',
    spark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.1L20.5 10l-6.3 1.9L12 18l-2.2-6.1L3.5 10l6.3-1.9z"/></svg>'
  };

  /* ---------------- cart store ---------------- */
  function read() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      if (!obj || typeof obj !== 'object') return {};
      var clean = {};
      Object.keys(obj).forEach(function (id) {
        var q = parseInt(obj[id], 10);
        if (productById(id) && q > 0) clean[id] = Math.min(q, 99);
      });
      return clean;
    } catch (e) { return {}; }
  }

  function write(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  var cart = read();

  function lines() {
    return Object.keys(cart).map(function (id) {
      var p = productById(id);
      return { product: p, qty: cart[id], total: p.price * cart[id] };
    });
  }

  function count() {
    return Object.keys(cart).reduce(function (s, id) { return s + cart[id]; }, 0);
  }

  function subtotal() {
    return lines().reduce(function (s, l) { return s + l.total; }, 0);
  }

  function fee() {
    var s = subtotal();
    if (!s) return 0;
    return s >= STORE.freeOver ? 0 : STORE.deliveryFee;
  }

  function total() { return subtotal() + fee(); }

  function add(id, qty) {
    if (!productById(id)) return;
    cart[id] = Math.min((cart[id] || 0) + (qty || 1), 99);
    write(cart);
    refresh();
    toast('تمت الإضافة للسلة');
  }

  function setQty(id, qty) {
    if (!cart[id]) return;
    if (qty <= 0) { delete cart[id]; } else { cart[id] = Math.min(qty, 99); }
    write(cart);
    refresh();
  }

  function remove(id) {
    delete cart[id];
    write(cart);
    refresh();
  }

  function customer() {
    try { return JSON.parse(localStorage.getItem(CUSTOMER_KEY) || '{}'); } catch (e) { return {}; }
  }

  function saveCustomer(data) {
    try { localStorage.setItem(CUSTOMER_KEY, JSON.stringify(data)); } catch (e) {}
  }

  /* ---------------- whatsapp ---------------- */
  function waLink(message) {
    return 'https://wa.me/' + STORE.whatsapp + '?text=' + encodeURIComponent(message);
  }

  function orderMessage() {
    var ls = lines();
    var c = customer();
    var out = ['مرحبا سوق الواحة، عايز أطلب:'];
    ls.forEach(function (l) {
      out.push('• ' + l.product.name + ' × ' + l.qty + ' = ' + money(l.total) + ' ' + STORE.currency);
    });
    out.push('—');
    out.push('الإجمالي: ' + money(total()) + ' ' + STORE.currency);
    if (fee() === 0) out.push('(التوصيل مجاني)');
    if (c.name) out.push('الاسم: ' + c.name);
    if (c.phone) out.push('الموبايل: ' + c.phone);
    if (c.address) out.push('العنوان: ' + c.address);
    out.push('(الطلب من الموقع التجريبي)');
    return out.join('\n');
  }

  /* ---------------- chrome ---------------- */
  var page = document.body.getAttribute('data-page') || 'home';

  var NAV = [
    { href: 'index.html', label: 'الرئيسية', key: 'home' },
    { href: 'shop.html', label: 'الأقسام', key: 'shop' },
    { href: 'shop.html?offers=1', label: 'العروض', key: 'offers' },
    { href: 'index.html#store', label: 'عن الفرع', key: 'store' }
  ];

  function brandMark() {
    return '' +
      '<svg class="brand-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<rect width="48" height="48" rx="14" fill="#0E3B2E"/>' +
      '<path d="M13.5 20.5h21l-2.3 13.2a3.2 3.2 0 0 1-3.2 2.7H19a3.2 3.2 0 0 1-3.2-2.7z" fill="#E8A33D"/>' +
      '<path d="M18.6 20.5a5.4 5.4 0 0 1 10.8 0" stroke="#FBF8F1" stroke-width="2.3" stroke-linecap="round"/>' +
      '<path d="M21.4 26v6.6M26.6 26v6.6" stroke="#0E3B2E" stroke-width="1.7" stroke-linecap="round" opacity=".45"/>' +
      '</svg>';
  }

  function headerHTML() {
    var nav = NAV.map(function (n) {
      var cur = (n.key === page) ? ' aria-current="page"' : '';
      return '<a href="' + n.href + '"' + cur + '>' + n.label + '</a>';
    }).join('');

    return '' +
      '<div class="topbar"><div class="wrap">' +
        '<span>توصيل <b>مجاني</b> للطلبات فوق ' + STORE.freeOver + ' ' + STORE.currency + ' داخل ' + STORE.city + '</span>' +
        '<span class="dot"></span>' +
        '<span>الطلب على واتساب · دفع عند الاستلام</span>' +
      '</div></div>' +
      '<header class="header">' +
        '<div class="wrap header-inner">' +
          '<a class="brand" href="index.html" aria-label="' + STORE.name + '">' +
            brandMark() +
            '<span class="brand-text"><b>' + STORE.name + '</b><span>SUPERMARKET</span></span>' +
          '</a>' +
          '<nav class="nav" aria-label="التنقل">' + nav + '</nav>' +
          '<div class="header-actions">' +
            '<form class="search" role="search" action="shop.html" method="get">' +
              '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>' +
              '<input type="search" name="q" placeholder="تدور على إيه النهاردة؟" aria-label="بحث في المنتجات">' +
            '</form>' +
            '<button class="cart-btn" data-open-cart aria-label="السلة">' +
              ICON.cart +
              '<span>السلة</span>' +
              '<span class="count" data-cart-count>0</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>';
  }

  function footerHTML() {
    return '' +
      '<footer class="footer">' +
        '<div class="wrap">' +
          '<div class="footer-grid">' +
            '<div>' +
              '<a class="brand" href="index.html">' + brandMark() +
                '<span class="brand-text"><b>' + STORE.name + '</b><span>SUPERMARKET</span></span></a>' +
              '<p class="note">بقالة الحي اللي بتوصل لباب البيت في نفس اليوم. خضار طازة، ألبان، وبقالة جافة، وأسعار واضحة من غير مفاجآت.</p>' +
            '</div>' +
            '<div><h4>الموقع</h4><ul>' +
              '<li><a href="index.html">الرئيسية</a></li>' +
              '<li><a href="shop.html">كل المنتجات</a></li>' +
              '<li><a href="shop.html?offers=1">عروض النهاردة</a></li>' +
              '<li><a href="cart.html">سلة المشتريات</a></li>' +
            '</ul></div>' +
            '<div><h4>الأقسام</h4><ul>' +
              CATEGORIES.slice(0, 4).map(function (c) {
                return '<li><a href="shop.html?cat=' + c.id + '">' + c.name + '</a></li>';
              }).join('') +
            '</ul></div>' +
            '<div><h4>الفرع</h4><ul>' +
              '<li>شارع 23 يوليو، ' + STORE.city + '</li>' +
              '<li>يوميًا من 8 الصبح لـ 12 بالليل</li>' +
              '<li>واتساب: <span dir="ltr">0100 000 0000</span> <span style="color:#8C9A92">(رقم تجريبي)</span></li>' +
            '</ul>' +
            '<p class="note">الموقع ده نموذج تجريبي للعرض. الأرقام والأسعار والمنتجات للتوضيح بس.</p>' +
            '</div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<span>© ' + new Date().getFullYear() + ' ' + STORE.name + ' — كل الحقوق محفوظة.</span>' +
            '<span class="demo-pill">' + ICON.spark + ' نموذج تجريبي · تصميم وتنفيذ Instinct</span>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  function drawerHTML() {
    return '' +
      '<div class="drawer-backdrop" data-close-cart></div>' +
      '<aside class="drawer" aria-label="سلة المشتريات" aria-hidden="true">' +
        '<div class="drawer-head">' +
          '<h3>سلة المشتريات</h3>' +
          '<button class="icon-btn" data-close-cart aria-label="إغلاق السلة">' + ICON.close + '</button>' +
        '</div>' +
        '<div class="drawer-body" data-drawer-body></div>' +
        '<div class="drawer-foot" data-drawer-foot></div>' +
      '</aside>' +
      '<div class="toast" data-toast>' + ICON.check + '<span data-toast-text></span></div>';
  }

  function stickyBarHTML() {
    return '' +
      '<div class="sticky-bar">' +
        '<div>' +
          '<div class="sb-total" data-sb-total>0 ' + STORE.currency + '</div>' +
          '<div class="sb-sub" data-sb-sub>السلة فاضية</div>' +
        '</div>' +
        '<button class="btn btn-primary" data-open-cart>' + ICON.cart + ' اعرض السلة</button>' +
      '</div>';
  }

  function drawerLineHTML(l) {
    return '' +
      '<div class="cart-line" data-line="' + l.product.id + '">' +
        '<img src="' + l.product.img + '" alt="' + l.product.name + '" loading="lazy">' +
        '<div>' +
          '<div class="cl-name">' + l.product.name + '</div>' +
          '<div class="cl-price">' + money(l.product.price) + ' ' + STORE.currency + ' × ' + l.qty + '</div>' +
          '<button class="cl-remove" data-remove="' + l.product.id + '">شيل من السلة</button>' +
        '</div>' +
        '<div class="qty">' +
          '<button data-qty="' + l.product.id + '" data-delta="-1" aria-label="تقليل">' + ICON.minus + '</button>' +
          '<span>' + l.qty + '</span>' +
          '<button data-qty="' + l.product.id + '" data-delta="1" aria-label="زيادة">' + ICON.plus + '</button>' +
        '</div>' +
      '</div>';
  }

  function renderDrawer() {
    var body = document.querySelector('[data-drawer-body]');
    var foot = document.querySelector('[data-drawer-foot]');
    if (!body || !foot) return;
    var ls = lines();

    if (!ls.length) {
      body.innerHTML = '<div class="empty-cart">' + ICON.cart +
        '<p>السلة فاضية لسه.</p>' +
        '<p style="font-size:13px">ابدأ من <a href="shop.html" style="text-decoration:underline">قائمة المنتجات</a>.</p></div>';
      foot.innerHTML = '';
      return;
    }

    body.innerHTML = ls.map(drawerLineHTML).join('');

    var remain = STORE.freeOver - subtotal();
    foot.innerHTML = '' +
      '<div class="totals">' +
        '<div><span>الإجمالي الفرعي</span><span>' + money(subtotal()) + ' ' + STORE.currency + '</span></div>' +
        '<div><span>التوصيل</span><span>' + (fee() === 0 ? 'مجاني' : money(fee()) + ' ' + STORE.currency) + '</span></div>' +
        '<div class="grand"><span>الإجمالي</span><span>' + money(total()) + ' ' + STORE.currency + '</span></div>' +
      '</div>' +
      (remain > 0 ? '<p class="free-note">لو ضفت بـ ' + money(remain) + ' ' + STORE.currency + ' كمان، التوصيل يبقى مجاني.</p>' : '<p class="free-note">التوصيل مجاني على الطلب ده.</p>') +
      '<a class="btn btn-wa btn-block" href="' + waLink(orderMessage()) + '" target="_blank" rel="noopener">' + ICON.wa + ' اطلب على واتساب</a>' +
      '<a class="btn btn-outline btn-block" href="cart.html">استكمال الطلب</a>';
  }

  function refresh() {
    var c = count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = c;
      el.classList.toggle('on', c > 0);
    });
    var sbT = document.querySelector('[data-sb-total]');
    var sbS = document.querySelector('[data-sb-sub]');
    if (sbT) sbT.textContent = money(total()) + ' ' + STORE.currency;
    if (sbS) sbS.textContent = c ? c + ' منتج في السلة' : 'السلة فاضية';
    renderDrawer();
    document.dispatchEvent(new CustomEvent('cart:change', { detail: { cart: cart } }));
  }

  /* ---------------- drawer open/close ---------------- */
  function openCart() {
    var d = document.querySelector('.drawer');
    var b = document.querySelector('.drawer-backdrop');
    if (!d) return;
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    b.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    var d = document.querySelector('.drawer');
    var b = document.querySelector('.drawer-backdrop');
    if (!d) return;
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
    b.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ---------------- toast ---------------- */
  var toastTimer;
  function toast(msg) {
    var t = document.querySelector('[data-toast]');
    var txt = document.querySelector('[data-toast-text]');
    if (!t) return;
    txt.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------------- product cards ---------------- */
  function cardHTML(p) {
    var off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
    var badge = p.badge
      ? '<span class="pcard-badge' + (p.badge === 'عرض' || p.badge === 'أوفر' ? '' : ' soft') + '">' + p.badge + '</span>'
      : (off ? '<span class="pcard-badge">\u200E-' + off + '%</span>' : '');
    return '' +
      '<article class="pcard reveal" data-id="' + p.id + '">' +
        badge +
        '<a class="pcard-media" href="product.html?id=' + p.id + '">' +
          '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
        '</a>' +
        '<span class="pcard-cat">' + categoryName(p.cat) + '</span>' +
        '<h3><a href="product.html?id=' + p.id + '">' + p.name + '</a></h3>' +
        '<div class="pcard-foot">' +
          '<div class="price">' +
            '<span class="now">' + money(p.price) + '</span>' +
            '<span class="cur">' + STORE.currency + '</span>' +
            (p.was ? '<span class="was">' + money(p.was) + '</span>' : '') +
          '</div>' +
          '<button class="add-btn" data-add="' + p.id + '" aria-label="أضف ' + p.name + ' للسلة">' + ICON.plus + '</button>' +
        '</div>' +
      '</article>';
  }

  /* ---------------- reveal + tilt ---------------- */
  function observeReveals(root) {
    var items = (root || document).querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  function enableTilt() {
    if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest ? e.target.closest('.pcard') : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(900px) rotateY(' + (px * 7).toFixed(2) + 'deg) rotateX(' + (-py * 7).toFixed(2) + 'deg) translateY(-4px)';
    }, { passive: true });
    document.addEventListener('pointerleave', function (e) {
      var card = e.target.closest ? e.target.closest('.pcard') : null;
      if (card) card.style.transform = '';
    }, true);
    document.addEventListener('pointerout', function (e) {
      var card = e.target.closest ? e.target.closest('.pcard') : null;
      if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
    }, { passive: true });
  }

  /* ---------------- global events ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var addBtn = t.closest('[data-add]');
    if (addBtn) {
      e.preventDefault();
      add(addBtn.getAttribute('data-add'), 1);
      addBtn.classList.add('added');
      setTimeout(function () { addBtn.classList.remove('added'); }, 900);
      return;
    }
    var qtyBtn = t.closest('[data-qty]');
    if (qtyBtn) {
      e.preventDefault();
      var id = qtyBtn.getAttribute('data-qty');
      setQty(id, (cart[id] || 0) + parseInt(qtyBtn.getAttribute('data-delta'), 10));
      return;
    }
    var rm = t.closest('[data-remove]');
    if (rm) {
      e.preventDefault();
      remove(rm.getAttribute('data-remove'));
      return;
    }
    if (t.closest('[data-open-cart]')) { e.preventDefault(); openCart(); return; }
    if (t.closest('[data-close-cart]')) { e.preventDefault(); closeCart(); return; }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCart();
  });

  /* ---------------- boot ---------------- */
  var headerSlot = document.getElementById('site-header');
  if (headerSlot) headerSlot.innerHTML = headerHTML();
  var footerSlot = document.getElementById('site-footer');
  if (footerSlot) footerSlot.innerHTML = footerHTML();
  document.body.insertAdjacentHTML('beforeend', drawerHTML() + stickyBarHTML());

  refresh();
  observeReveals(document);
  enableTilt();
  if (location.hash === '#cart') openCart();

  window.WAHA = {
    cart: cart,
    add: add,
    setQty: setQty,
    remove: remove,
    lines: lines,
    count: count,
    subtotal: subtotal,
    fee: fee,
    total: total,
    customer: customer,
    saveCustomer: saveCustomer,
    waLink: waLink,
    orderMessage: orderMessage,
    toast: toast,
    refresh: refresh,
    openCart: openCart,
    closeCart: closeCart,
    cardHTML: cardHTML,
    observeReveals: observeReveals,
    ICON: ICON
  };
})();
