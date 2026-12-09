/* metr. — interakcje strony */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- formatowanie ---------- */
  var nf0 = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 });
  var nf1 = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 1 });

  function money(n) {
    if (!isFinite(n)) return '—';
    return nf0.format(Math.round(n)) + '\u00a0zł';
  }
  function num(n) {
    return nf0.format(Math.round(n));
  }
  function pct(n, d) {
    if (!isFinite(n)) return '—';
    var v = n.toFixed(d === undefined ? 2 : d).replace('.', ',');
    return v + '%';
  }
  function yearsMonths(months) {
    if (!isFinite(months)) return '—';
    if (months <= 0.5) return '0 mies.';
    var y = Math.floor(months / 12);
    var m = Math.round(months % 12);
    if (m === 12) { y += 1; m = 0; }
    var out = '';
    if (y > 0) out += y + ' ' + plural(y, 'rok', 'lata', 'lat');
    if (m > 0) out += (out ? ' ' : '') + m + ' ' + plural(m, 'mies.', 'mies.', 'mies.');
    return out;
  }
  function plural(n, one, few, many) {
    if (n === 1) return one;
    var r10 = n % 10, r100 = n % 100;
    if (r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14)) return few;
    return many;
  }
  function $(id) { return document.getElementById(id); }

  /* ---------- motyw ---------- */
  var toggle = $('themeToggle');
  var themeLabel = toggle ? toggle.querySelector('.theme-label') : null;
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function systemDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var dark = theme === 'dark';
    if (toggle) {
      toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
      toggle.setAttribute('aria-label', dark ? 'Włącz tryb jasny' : 'Włącz tryb ciemny');
    }
    if (themeLabel) themeLabel.textContent = dark ? 'Tryb jasny' : 'Tryb ciemny';
    if (metaTheme) metaTheme.setAttribute('content', dark ? '#0f1512' : '#f5f1e8');
  }

  applyTheme(systemDark() ? 'dark' : 'light');

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function (e) {
      applyTheme(e.matches ? 'dark' : 'light');
    };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
    else if (mq.addListener) mq.addListener(onScheme);
  }

  /* ---------- pasek postępu ---------- */
  var bar = $('progressBar');
  var ticking = false;
  function updateProgress() {
    ticking = false;
    if (!bar) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? (window.pageYOffset || doc.scrollTop) / max : 0;
    bar.style.width = Math.max(0, Math.min(1, p)) * 100 + '%';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  /* ---------- aktywna sekcja w nawigacji ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var targets = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && targets.length) {
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var current = null;
      for (var i = 0; i < targets.length; i++) {
        if (visible[targets[i].id]) { current = targets[i].id; break; }
      }
      navLinks.forEach(function (a) {
        a.classList.toggle('is-active', current !== null && a.getAttribute('href') === '#' + current);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- ceny ofertowe: paski ---------- */
  var prices = [
    { city: 'Warszawa', v: 19900 },
    { city: 'Trójmiasto', v: 18000 },
    { city: 'Kraków', v: 17200 },
    { city: 'Wrocław', v: 16000 },
    { city: 'Poznań', v: 14400 },
    { city: 'Łódź', v: 11600 },
    { city: 'Katowice / GZM', v: 11200 }
  ];
  var priceBox = $('priceBars');
  if (priceBox) {
    var pmax = Math.max.apply(null, prices.map(function (p) { return p.v; }));
    priceBox.innerHTML = prices.map(function (p) {
      return '<div class="bar-row">' +
        '<span class="bar-name">' + p.city + '</span>' +
        '<span class="bar-track"><span class="bar-fill" data-w="' + (p.v / pmax * 100).toFixed(1) + '"></span></span>' +
        '<span class="bar-val">' + num(p.v) + '</span>' +
        '</div>';
    }).join('');
  }
  var fills = document.querySelectorAll('.bar-fill, .hb-fill');
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      Array.prototype.forEach.call(fills, function (f) {
        f.style.width = f.getAttribute('data-w') + '%';
      });
    });
  });

  /* ---------- dostępność: lata pracy ---------- */
  var avail = [
    { city: 'Kraków', v: 12.4 },
    { city: 'Gdańsk', v: 12.2 },
    { city: 'Warszawa', v: 11.6 },
    { city: 'Poznań', v: 11.5 },
    { city: 'Wrocław', v: 11.2 },
    { city: 'Katowice', v: 9.8 },
    { city: 'Kielce', v: 9.3 },
    { city: 'Łódź', v: 8.9 },
    { city: 'Zielona Góra', v: 8.2 }
  ];
  var availBox = $('availBars');
  if (availBox) {
    var amax = Math.max.apply(null, avail.map(function (a) { return a.v; }));
    availBox.innerHTML = avail.map(function (a, i) {
      return '<li class="h-bar' + (i === avail.length - 1 ? ' is-top' : '') + '">' +
        '<span class="hb-name">' + a.city + '</span>' +
        '<span class="hb-track"><span class="hb-fill" data-w="' + (a.v / amax * 100).toFixed(1) + '"></span></span>' +
        '<span class="hb-val">' + nf1.format(a.v) + '</span>' +
        '</li>';
    }).join('');
  }

  /* ---------- wykres ludności ---------- */
  var popBox = $('popChart');
  if (popBox) {
    var data = [
      { year: '2026', sub: 'stan', v: 37.2, cls: 'bar-official' },
      { year: '2060', sub: 'oficjalna', v: 32.9, cls: 'bar-official' },
      { year: '2060', sub: 'niska dzietność', v: 28.4, cls: 'bar-low' }
    ];
    var W = 340, H = 212, base = 158, top = 22, maxV = 40, plotH = base - top;
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="presentation" aria-hidden="true">';
    [0, 10, 20, 30, 40].forEach(function (g) {
      var y = base - (g / maxV) * plotH;
      svg += '<line class="' + (g === 0 ? 'axis' : 'grid-line') + '" x1="30" y1="' + y + '" x2="332" y2="' + y + '"/>';
      if (g > 0) svg += '<text x="24" y="' + (y + 3) + '" text-anchor="end">' + g + '</text>';
    });
    svg += '<text x="24" y="' + (top - 8) + '" text-anchor="end">mln</text>';
    data.forEach(function (d, i) {
      var bw = 54;
      var cx = 96 + i * 88;
      var h = (d.v / maxV) * plotH;
      var y = base - h;
      svg += '<rect class="' + d.cls + '" x="' + (cx - bw / 2) + '" y="' + y + '" width="' + bw + '" height="' + h + '"/>';
      svg += '<text class="val" x="' + cx + '" y="' + (y - 7) + '" text-anchor="middle">' + nf1.format(d.v) + '</text>';
      svg += '<text x="' + cx + '" y="' + (base + 15) + '" text-anchor="middle">' + d.year + '</text>';
      svg += '<text x="' + cx + '" y="' + (base + 26) + '" text-anchor="middle">' + d.sub + '</text>';
    });
    svg += '</svg>';
    popBox.innerHTML = svg;
  }

  /* ---------- oferty kredytów ---------- */
  var offers = [
    { bank: 'UniCredit', variant: 'stała 5 lat', type: 'stale', rate: 6.30, rrso: 6.06, note: 'stała przez 5 lat, potem zmienna' },
    { bank: 'ING', variant: 'stała 5 lat', type: 'stale', rate: 5.71, rrso: 6.17, note: 'konto i ubezpieczenie' },
    { bank: 'mBank', variant: 'stała 5 lat', type: 'stale', rate: 5.82, rrso: 6.33, note: 'wymaga produktów dodatkowych' },
    { bank: 'PKO BP', variant: 'stała 5 lat', type: 'stale', rate: 5.81, rrso: 6.43, note: 'konto, karta, ubezpieczenie' },
    { bank: 'Pekao', variant: 'stała 5 lat', type: 'stale', rate: 6.02, rrso: 6.47, note: 'zależna od relacji z bankiem' },
    { bank: 'Millennium', variant: 'stała 5 lat', type: 'stale', rate: 5.73, rrso: 6.55, note: 'ubezpieczenie na życie' },
    { bank: 'BNP Paribas', variant: 'stała 5 lat', type: 'stale', rate: 5.90, rrso: 6.86, note: 'konto osobiste' },
    { bank: 'Credit Agricole', variant: 'stała 7 lat', type: 'stale', rate: 6.44, rrso: 6.86, note: 'stała przez 7 lat' },
    { bank: 'Alior', variant: 'stała 5 lat', type: 'stale', rate: 6.42, rrso: 7.07, note: 'wyższa marża bazowa' },
    { bank: 'VeloBank', variant: 'stała 5 lat', type: 'stale', rate: 6.92, rrso: 7.31, note: 'oferta dla wybranych klientów' },
    { bank: 'Erste', variant: 'stała 5 lat', type: 'stale', rate: 6.97, rrso: 7.69, note: 'ubezpieczenie w pakiecie' },
    { bank: 'BOŚ', variant: 'stała 5 lat', type: 'stale', rate: 7.53, rrso: 7.85, note: 'oferta niszowa' },
    { bank: 'BPS', variant: 'stała 5 lat', type: 'stale', rate: 6.61, rrso: 7.93, note: 'bank spółdzielczy' },
    { bank: 'Pekao', variant: 'zmienna', type: 'zmienne', rate: 5.42, rrso: 5.84, note: 'WIBOR 3M + marża' },
    { bank: 'VeloBank', variant: 'zmienna', type: 'zmienne', rate: 5.54, rrso: 5.85, note: 'WIBOR 3M + marża' },
    { bank: 'mBank', variant: 'zmienna', type: 'zmienne', rate: 5.51, rrso: 6.00, note: 'WIBOR 3M + marża' },
    { bank: 'ING', variant: 'zmienna', type: 'zmienne', rate: 5.54, rrso: 6.07, note: 'WIBOR 3M + marża' }
  ];

  var offerBody = $('offerBody');
  var offerCount = $('offerCount');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var sortHeaders = Array.prototype.slice.call(document.querySelectorAll('th.sortable[data-sort]'));
  var filter = 'all';
  var sortKey = 'rrso';
  var sortDir = 'asc';

  function typeLabel(o) {
    return o.type === 'stale' ? 'stała' : 'zmienna';
  }

  function renderOffers() {
    if (!offerBody) return;
    var list = offers.filter(function (o) { return filter === 'all' || o.type === filter; });
    list.sort(function (a, b) {
      var d = a[sortKey] - b[sortKey];
      if (d === 0) d = a.rrso - b.rrso;
      return sortDir === 'asc' ? d : -d;
    });
    var min = Math.min.apply(null, offers.map(function (o) { return o.rrso; }));
    var max = Math.max.apply(null, offers.map(function (o) { return o.rrso; }));
    var span = Math.max(0.01, max - min);

    offerBody.innerHTML = list.map(function (o) {
      var w = 18 + (1 - (o.rrso - min) / span) * 82;
      return '<tr>' +
        '<td><strong>' + o.bank + '</strong><span>' + o.variant + '</span></td>' +
        '<td><span class="type-chip' + (o.type === 'stale' ? ' is-fixed' : '') + '">' + typeLabel(o) + '</span></td>' +
        '<td class="num">' + pct(o.rate) + '</td>' +
        '<td class="num"><span class="rrso-cell"><span class="rrso-bar"><i style="width:' + w.toFixed(0) + '%"></i></span>' +
        '<span class="' + (o.rrso === min ? 'strong' : '') + '">' + pct(o.rrso) + '</span></span></td>' +
        '<td class="muted">' + o.note + '</td>' +
        '</tr>';
    }).join('');

    if (offerCount) {
      offerCount.textContent = filter === 'all'
        ? list.length + ' ' + plural(list.length, 'oferta', 'oferty', 'ofert')
        : list.length + ' z ' + offers.length + ' ' + plural(offers.length, 'oferty', 'ofert', 'ofert');
    }
    sortHeaders.forEach(function (th) {
      var active = th.getAttribute('data-sort') === sortKey;
      th.setAttribute('aria-sort', active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      filter = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderOffers();
    });
    chip.setAttribute('aria-pressed', chip.classList.contains('is-active') ? 'true' : 'false');
  });

  sortHeaders.forEach(function (th) {
    th.setAttribute('tabindex', '0');
    th.setAttribute('role', 'button');
    function doSort() {
      var key = th.getAttribute('data-sort');
      if (sortKey === key) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      else { sortKey = key; sortDir = 'asc'; }
      renderOffers();
    }
    th.addEventListener('click', doSort);
    th.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doSort(); }
    });
  });
  renderOffers();

  /* ---------- kalkulator ---------- */
  var form = $('calcForm');
  var out = {
    pay: $('outPayment'), paySub: $('outPaymentSub'), loan: $('outLoan'), down: $('outDown'),
    interest: $('outInterest'), total: $('outTotal'), income: $('outIncome'), save: $('outSave')
  };
  var rentBox = $('rentCompare');
  var RENT_PER_M2 = 57;

  function val(id, fallback) {
    var el = $(id);
    if (!el) return fallback;
    var v = parseFloat(String(el.value).replace(',', '.'));
    return isFinite(v) ? v : fallback;
  }
  function payment(loan, annualRate, years) {
    var n = Math.round(years * 12);
    var r = annualRate / 1200;
    if (n <= 0) return 0;
    if (r <= 0) return loan / n;
    return loan * r / (1 - Math.pow(1 + r, -n));
  }

  function calc() {
    if (!form) return;
    var area = Math.min(140, Math.max(20, val('area', 50)));
    var ppm2 = Math.min(60000, Math.max(2000, val('ppm2', 19900)));
    var downPct = Math.min(60, Math.max(0, val('down', 20)));
    var rate = Math.min(20, Math.max(0.1, val('rate', 5.61)));
    var years = Math.min(40, Math.max(5, val('years', 25)));
    var savings = Math.max(0, val('savings', 2000));

    var price = area * ppm2;
    var downAmt = price * downPct / 100;
    var loan = Math.max(0, price - downAmt);
    var pay = payment(loan, rate, years);
    var n = Math.round(years * 12);
    var interest = Math.max(0, pay * n - loan);
    var total = pay * n + downAmt;

    var areaOut = $('areaOut');
    if (areaOut) areaOut.textContent = num(area) + ' m²';
    var downOut = $('downOut');
    if (downOut) downOut.textContent = Math.round(downPct) + '% · ' + money(downAmt);

    if (out.pay) out.pay.textContent = money(pay);
    if (out.paySub) {
      out.paySub.textContent = num(years) + ' ' + plural(Math.round(years), 'rok', 'lata', 'lat') +
        ' · ' + pct(rate) + ' · LTV ' + Math.round(100 - downPct) + '%';
    }
    if (out.loan) out.loan.textContent = money(loan);
    if (out.down) out.down.textContent = money(downAmt);
    if (out.interest) out.interest.textContent = money(interest);
    if (out.total) out.total.textContent = money(total);
    if (out.income) out.income.textContent = money(pay / 0.4);

    if (out.save) {
      if (downAmt <= 0) out.save.textContent = '0 — nie potrzebujesz wkładu';
      else if (savings <= 0) out.save.textContent = 'brak odkładania';
      else out.save.textContent = yearsMonths(downAmt / savings);
    }

    var toggleRent = $('rentToggle');
    var showRent = !toggleRent || toggleRent.checked;
    if (rentBox) {
      rentBox.hidden = !showRent;
      rentBox.style.display = showRent ? '' : 'none';
    }
    if (showRent) {
      var citySel = $('city');
      var rentPerM2 = citySel && citySel.value === '19900' ? 80 : RENT_PER_M2;
      var rent = area * rentPerM2;
      var top = Math.max(pay, rent, 1);
      var cmpLoan = $('cmpLoan'), cmpRent = $('cmpRent');
      var barLoan = $('barLoan'), barRent = $('barRent');
      if (cmpLoan) cmpLoan.textContent = money(pay);
      if (cmpRent) cmpRent.textContent = money(rent);
      if (barLoan) barLoan.style.width = (pay / top * 100) + '%';
      if (barRent) barRent.style.width = (rent / top * 100) + '%';
      var note = $('cmpNote');
      if (note) {
        var diff = pay - rent;
        note.textContent = (diff >= 0 ? 'Rata o ' + money(diff) + ' wyższa od najmu' : 'Rata o ' + money(-diff) + ' niższa od najmu') +
          ' · najem ' + rentPerM2 + ' zł/m², bez opłat administracyjnych; rata bez ubezpieczenia.';
      }
    }

    if ($('stressDown')) $('stressDown').textContent = money(payment(loan, Math.max(0.1, rate - 0.5), years));
    if ($('stressBase')) $('stressBase').textContent = money(pay);
    if ($('stressUp')) $('stressUp').textContent = money(payment(loan, rate + 1, years));
  }

  if (form) {
    form.addEventListener('input', calc);
    form.addEventListener('change', calc);
    var city = $('city');
    if (city) {
      city.addEventListener('change', function () {
        var opt = city.options[city.selectedIndex];
        if (!opt) return;
        var p = $('ppm2');
        if (p) p.value = opt.value;
        var src = opt.getAttribute('data-src');
        var citySrc = $('citySrc');
        if (citySrc && src) citySrc.textContent = 'Źródło ceny: ' + src + '. Możesz wpisać własną.';
        calc();
      });
    }
    calc();
  }

  /* scenariusze: rata 400 tys. / 30 lat */
  var scLoan = 400000, scYears = 30;
  if ($('scBaseRate')) $('scBaseRate').textContent = money(payment(scLoan, 5.61, scYears));
  if ($('scTightRate')) $('scTightRate').textContent = money(payment(scLoan, 6.11, scYears));
  if ($('scEasyRate')) $('scEasyRate').textContent = money(payment(scLoan, 5.11, scYears));

  /* ---------- zakładki scenariuszy ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"][data-sc]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      if (on && focus) t.focus();
      var panel = $(t.getAttribute('aria-controls'));
      if (panel) {
        panel.hidden = !on;
        panel.classList.toggle('is-active', on);
      }
    });
  }
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(tab), next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- lista kontrolna ---------- */
  var checkList = $('checklist');
  var status = $('checkStatus');
  if (checkList && status) {
    var boxes = Array.prototype.slice.call(checkList.querySelectorAll('input[type="checkbox"]'));
    var updateCheck = function () {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      status.textContent = n + ' z ' + boxes.length + ' ' + plural(n, 'sprawdzony', 'sprawdzone', 'sprawdzonych');
      status.style.color = n === boxes.length ? 'var(--ok)' : '';
    };
    boxes.forEach(function (b) { b.addEventListener('change', updateCheck); });
    updateCheck();
  }

  /* ---------- kotwice: offset nagłówka ---------- */
  function offsetTargets() {
    var head = document.querySelector('.site-head');
    var h = head ? head.offsetHeight : 74;
    Array.prototype.forEach.call(document.querySelectorAll('main section[id], .sources li[id]'), function (el) {
      el.style.scrollMarginTop = (h + 12) + 'px';
    });
  }
  offsetTargets();
  window.addEventListener('resize', offsetTargets, { passive: true });

  /* zdjęcie animacji przy prefers-reduced-motion */
  if (reduceMotion) {
    Array.prototype.forEach.call(document.querySelectorAll('.bar-fill, .hb-fill'), function (f) {
      f.style.transition = 'none';
    });
  }
})();
