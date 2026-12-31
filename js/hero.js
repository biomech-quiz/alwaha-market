/* ==========================================================================
   hero.js — مشهد 3D للهيرو (three.js)
   ========================================================================== */

(function () {
  'use strict';

  var hero = document.querySelector('.hero');
  var host = document.querySelector('.hero-canvas');
  if (!hero || !host) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var THREE_URL = new URL('js/vendor/three.module.js', document.baseURI).href;

  function fallback() { hero.classList.add('no-3d'); }
  if (reduce) { fallback(); return; }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  function drawCover(g, img, x, y, w, h) {
    var ir = img.width / img.height;
    var tr = w / h;
    var sw, sh, sx, sy;
    if (ir > tr) { sh = img.height; sw = sh * tr; sx = (img.width - sw) / 2; sy = 0; }
    else { sw = img.width; sh = sw / tr; sx = 0; sy = (img.height - sh) / 2; }
    g.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  /* صورة المنتج على كارت أبيض بحواف مدورة */
  function makeCard(THREE, src) {
    return new Promise(function (resolve) {
      var S = 400;
      var c = document.createElement('canvas');
      c.width = c.height = S;
      var g = c.getContext('2d');
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        g.clearRect(0, 0, S, S);
        g.save();
        roundRect(g, 0, 0, S, S, S * 0.085);
        g.clip();
        g.fillStyle = '#FFFFFF';
        g.fillRect(0, 0, S, S);
        g.save();
        roundRect(g, S * 0.055, S * 0.055, S * 0.89, S * 0.89, S * 0.06);
        g.clip();
        g.fillStyle = '#F7F4EC';
        g.fillRect(0, 0, S, S);
        drawCover(g, img, S * 0.055, S * 0.055, S * 0.89, S * 0.89);
        g.restore();
        /* خط رفيع على الحرف */
        g.strokeStyle = 'rgba(16,34,27,0.10)';
        g.lineWidth = S * 0.012;
        roundRect(g, S * 0.006, S * 0.006, S * 0.988, S * 0.988, S * 0.082);
        g.stroke();
        g.restore();
        var tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 2;
        resolve(tex);
      };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function glowTexture(THREE) {
    var s = 256;
    var c = document.createElement('canvas');
    c.width = c.height = s;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(232,163,61,0.42)');
    grad.addColorStop(0.4, 'rgba(232,163,61,0.14)');
    grad.addColorStop(1, 'rgba(232,163,61,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  (async function () {
    var THREE;
    try {
      THREE = await import(THREE_URL);
    } catch (e) { fallback(); return; }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
    } catch (e) { fallback(); return; }
    if (!renderer || !renderer.getContext()) { fallback(); return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    camera.position.set(0, 0, 9.6);

    var group = new THREE.Group();
    scene.add(group);

    var glow = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 9),
      new THREE.MeshBasicMaterial({ map: glowTexture(THREE), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    glow.position.set(0, -1.2, -3);
    scene.add(glow);

    var all = (typeof PRODUCTS !== 'undefined' ? PRODUCTS : []);
    var seen = {};
    var unique = all.filter(function (p) {
      if (seen[p.img]) return false;
      seen[p.img] = true;
      return true;
    });
    var wanted = ['milk', 'cheese', 'tomatoes', 'rice-1', 'oil-1', 'water', 'dates', 'chips', 'tea', 'eggs'];
    var items = wanted.map(function (id) {
      return unique.filter(function (p) { return p.id === id; })[0];
    }).filter(Boolean);

    var geo = new THREE.PlaneGeometry(1.35, 1.35);
    var textures = await Promise.all(items.map(function (p) { return makeCard(THREE, p.img); }));

    var cards = [];
    items.forEach(function (p, i) {
      var tex = textures[i];
      if (!tex) return;
      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.4,
        side: THREE.DoubleSide
      });
      var mesh = new THREE.Mesh(geo, mat);
      var a = (i / items.length) * Math.PI * 2;
      mesh.position.set(Math.sin(a) * 2.55, Math.sin(i * 1.7) * 0.16, Math.cos(a) * 2.55);
      mesh.rotation.y = a;
      mesh.userData = { yBase: mesh.position.y, phase: i * 0.9 };
      group.add(mesh);
      cards.push(mesh);
    });

    var isMobile = function () { return window.innerWidth < 861; };
    var pointer = { x: 0, y: 0 };
    var scrollRot = 0;
    var visible = true;
    var baseY = 0;

    function layout() {
      var w = host.clientWidth || 1;
      var h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (isMobile()) {
        camera.fov = 45;
        camera.position.z = 6.0;
        group.position.x = 0;
        group.scale.setScalar(0.92);
        glow.scale.setScalar(0.55);
        glow.position.y = -0.4;
      } else {
        camera.fov = 40;
        camera.position.z = 9;
        group.position.x = -2.5;
        group.scale.setScalar(1);
        glow.scale.setScalar(1);
        glow.position.y = -1.1;
      }
      baseY = isMobile() ? 0.1 : 0;
      group.position.y = baseY;
      camera.updateProjectionMatrix();
    }
    layout();

    window.addEventListener('resize', layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe(host);

    window.addEventListener('pointermove', function (e) {
      if (window.matchMedia('(hover:none)').matches) return;
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('scroll', function () {
      var p = Math.min(window.scrollY / Math.max(hero.offsetHeight, 1), 1.4);
      scrollRot = p * 0.85;
    }, { passive: true });

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) clock.getDelta();
    });

    var clock = new THREE.Clock();
    var tiltX = 0, tiltY = 0;

    function frame() {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;

      var t = clock.getElapsedTime();
      tiltX += (pointer.y * 0.08 - tiltX) * 0.05;
      tiltY += (pointer.x * 0.14 - tiltY) * 0.05;

      group.rotation.y = t * 0.14 + scrollRot + tiltY;
      group.rotation.x = -0.06 + tiltX * 0.4;
      group.position.y = baseY + Math.sin(t * 0.55) * 0.06;

      for (var i = 0; i < cards.length; i++) {
        cards[i].position.y = cards[i].userData.yBase + Math.sin(t * 0.9 + cards[i].userData.phase) * 0.1;
      }

      camera.position.x = tiltY * 0.4;
      camera.position.y = -tiltX * 0.3;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    frame();
  })();
})();
