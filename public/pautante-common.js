var PautanteCommon = (function() {
  var TASAS = { COP: 1, USD: 4000, EUR: 4300 };
  var SIMBOLOS = { COP: '$', USD: 'US$', EUR: '€' };
  var activeMenus = [];

  function loadLiveRates() {
    if (typeof fetch !== 'function') return;
    fetch('https://api.exchangerate-api.com/v4/latest/COP')
      .then(function(r) { return r.json(); })
      .then(function(d) {
        var usd = Number(d && d.rates && d.rates.USD);
        var eur = Number(d && d.rates && d.rates.EUR);
        if (usd > 0 && usd < 1 && eur > 0 && eur < 1) {
          TASAS.USD = Math.round(1 / usd);
          TASAS.EUR = Math.round(1 / eur);
          activeMenus.forEach(function(m) { m.rerender(); });
        }
      })
      .catch(function() {});
  }
  loadLiveRates();

  function fmt(precio, moneda, baseCurrency) {
    if (precio === null || precio === undefined) return 'Consultar precio';
    if (precio === 0) return 'Incluido';
    baseCurrency = baseCurrency || 'COP';
    if (moneda === baseCurrency) {
      if (moneda === 'COP') return '$' + precio.toLocaleString('es-CO');
      return SIMBOLOS[moneda] + precio;
    }
    var precioCOP = baseCurrency === 'USD' ? precio * TASAS.USD : baseCurrency === 'EUR' ? precio * TASAS.EUR : precio;
    if (moneda === 'COP') return '$' + Math.round(precioCOP).toLocaleString('es-CO');
    var convertido = (precioCOP / TASAS[moneda]).toFixed(2);
    return SIMBOLOS[moneda] + convertido;
  }

  function esConsultar(precio) { return precio === null || precio === undefined; }

  function countCarrito(carrito) {
    return Object.values(carrito).reduce(function(sum, qty) { return sum + qty; }, 0);
  }

  function totalCarrito(carrito, items) {
    return Object.keys(carrito).reduce(function(sum, id) {
      var p = items.find(function(x) { return x.id === Number(id); });
      return sum + (p ? (p.precio || 0) * carrito[id] : 0);
    }, 0);
  }

  function actualizarCarritoFlotante(carrito, items, moneda, baseCurrency) {
    var count = countCarrito(carrito);
    var total = totalCarrito(carrito, items);
    var badge = document.getElementById('cartBadge');
    var totalEl = document.getElementById('cartTotal');
    var floatEl = document.getElementById('cartFloat');
    if (badge) badge.textContent = count;
    if (totalEl) totalEl.textContent = total > 0 ? fmt(total, moneda, baseCurrency) : (count > 0 ? count + ' seleccionados' : '$0');
    if (floatEl) floatEl.classList.toggle('visible', count > 0);
  }

  var DELIVERY_LABELS = {
    pickup: 'Retiro en el local',
    hotel: 'Domicilio a hotel / hostal',
    address: 'Domicilio a dirección'
  };
  var PAYMENT_LABELS = {
    efectivo: 'Efectivo',
    tarjeta: 'Tarjeta',
    nequi: 'Nequi',
    daviplata: 'Daviplata',
    transferencia: 'Transferencia'
  };

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function ensureCheckoutForm(panel) {
    if (!panel || panel.querySelector('.pc-checkout')) return;
    var wrap = document.createElement('div');
    wrap.className = 'pc-checkout';
    wrap.innerHTML =
      '<div class="pc-steps" aria-hidden="true"><span class="pc-step-dot is-done">1</span><span>Tu pedido</span><span class="pc-step-arrow">→</span><span class="pc-step-dot is-active">2</span><span>Entrega</span><span class="pc-step-arrow">→</span><span class="pc-step-dot">3</span><span>WhatsApp</span></div>' +
      '<div class="pc-delivery" role="radiogroup" aria-label="Tipo de entrega">' +
      '<label class="pc-delivery-opt"><input type="radio" name="pcDelivery" value="pickup" checked><span><strong>🛍️ Retiro</strong><small>Recoger en el local</small></span></label>' +
      '<label class="pc-delivery-opt"><input type="radio" name="pcDelivery" value="hotel"><span><strong>🏨 A mi hotel</strong><small>Te lo llevamos a la habitación</small></span></label>' +
      '<label class="pc-delivery-opt"><input type="radio" name="pcDelivery" value="address"><span><strong>📍 A dirección</strong><small>Otra ubicación en Salento</small></span></label>' +
      '</div>' +
      '<div class="pc-fields">' +
      '<label class="pc-field"><span>Tu nombre *</span><input type="text" class="pc-name" placeholder="Nombre completo" autocomplete="name"></label>' +
      '<label class="pc-field"><span>Tu WhatsApp *</span><input type="tel" class="pc-phone" placeholder="Ej: 300 123 4567" autocomplete="tel" inputmode="tel"></label>' +
      '<label class="pc-field pc-detail-field" data-for="hotel" hidden><span>Hotel / hostal y habitación</span><input type="text" class="pc-detail" placeholder="Ej: Hotel Salento Real, hab. 204"></label>' +
      '<label class="pc-field pc-detail-field" data-for="address" hidden><span>Dirección de entrega</span><input type="text" class="pc-detail" placeholder="Ej: Calle 5 # 3-20, cerca de la plaza"></label>' +
      '<label class="pc-field"><span>Pago</span><select class="pc-payment">' +
      '<option value="efectivo">Efectivo</option><option value="tarjeta">Tarjeta</option><option value="nequi">Nequi</option><option value="daviplata">Daviplata</option><option value="transferencia">Transferencia</option>' +
      '</select></label>' +
      '</div>' +
      '<p class="pc-error" hidden></p>' +
      '<p class="pc-success" hidden>✓ Pedido listo — te llevamos a WhatsApp para confirmar.</p>';
    var itemsEl = panel.querySelector('#cartItems');
    if (itemsEl && itemsEl.parentNode) itemsEl.parentNode.insertBefore(wrap, itemsEl.nextSibling);
    else panel.appendChild(wrap);

    wrap.addEventListener('change', function(e) {
      var input = e.target;
      if (input && input.name === 'pcDelivery') {
        wrap.querySelectorAll('.pc-detail-field').forEach(function(f) {
          f.hidden = f.dataset.for !== input.value;
        });
      }
    });
  }

  function readCheckout(wrap) {
    if (!wrap) return { name: '', phone: '', delivery: 'pickup', detail: '', payment: 'efectivo' };
    var d = wrap.querySelector('input[name="pcDelivery"]:checked');
    var detailInput = wrap.querySelector('.pc-detail-field:not([hidden]) .pc-detail');
    return {
      name: (wrap.querySelector('.pc-name') || {}).value || '',
      phone: (wrap.querySelector('.pc-phone') || {}).value || '',
      delivery: d ? d.value : 'pickup',
      detail: detailInput ? detailInput.value : '',
      payment: (wrap.querySelector('.pc-payment') || {}).value || 'efectivo'
    };
  }

  function validateCheckout(info, wrap) {
    var err = wrap && wrap.querySelector('.pc-error');
    var msg = '';
    if (info.name.trim().length < 3) msg = 'Cuéntanos tu nombre para el pedido.';
    else if (info.phone.replace(/\D/g, '').length < 7) msg = 'Revisa tu número de WhatsApp.';
    else if (info.delivery !== 'pickup' && info.detail.trim().length < 4) msg = info.delivery === 'hotel' ? 'Indica tu hotel y habitación.' : 'Indica la dirección de entrega.';
    if (err) {
      err.textContent = msg;
      err.hidden = !msg;
    }
    return !msg;
  }

  function renderCarritoModal(carrito, items, moneda, baseCurrency) {
    var container = document.getElementById('cartItems');
    var totalEl = document.getElementById('cartModalTotal');
    var itemList = Object.keys(carrito).filter(function(id) { return carrito[id] > 0; });
    var modal = document.getElementById('cartModal');
    var panel = modal && modal.querySelector('.cart-panel');
    if (panel) ensureCheckoutForm(panel);
    if (!container) return;
    if (itemList.length === 0) {
      container.innerHTML = '<p class="muted" style="text-align:center;padding:20px">Tu selección está vacía.</p>';
      var co = panel && panel.querySelector('.pc-checkout');
      if (co) co.style.display = 'none';
    } else {
      var co2 = panel && panel.querySelector('.pc-checkout');
      if (co2) co2.style.display = '';
      var succ = panel && panel.querySelector('.pc-success');
      if (succ) succ.hidden = true;
      container.innerHTML = itemList.map(function(id) {
        var qty = carrito[id];
        var p = items.find(function(x) { return x.id === Number(id); });
        var priceText = p.precio > 0 ? fmt(p.precio * qty, moneda, baseCurrency) : fmt(p.precio, moneda, baseCurrency);
        var unitText = p.precio > 0 ? fmt(p.precio, moneda, baseCurrency) + ' ' + (p.precioLabel || 'c/u') : fmt(p.precio, moneda, baseCurrency);
        return '<div class="cart-item"><div class="info"><strong>' + escapeHtml(p.nombre) + '</strong><small>' + unitText + '</small></div><div class="qty"><button data-action="dec" data-id="' + p.id + '">−</button><span>' + qty + '</span><button data-action="inc" data-id="' + p.id + '">+</button></div><div class="item-total">' + priceText + '</div></div>';
      }).join('');
    }
    var total = totalCarrito(carrito, items);
    if (totalEl) totalEl.textContent = total > 0 ? fmt(total, moneda, baseCurrency) : 'Consultar total';
  }

  function trackPautante(type, params) {
    try {
      window.dispatchEvent(new CustomEvent('pautante:event', { detail: { type: type, params: params || {} } }));
    } catch (e) {}
  }

  function enviarWhatsApp(whatsappNum, carrito, items, moneda, titulo, baseCurrency, checkout) {
    whatsappNum = whatsappNum || '573174426044';
    var itemList = Object.keys(carrito).filter(function(id) { return carrito[id] > 0; });
    if (itemList.length === 0) {
      var msg0 = '🛎️ *' + (titulo || 'CONSULTA') + '*\n\nHola, quiero información sobre sus servicios. ¿Me pueden ayudar?';
      window.open('https://wa.me/' + whatsappNum + '?text=' + encodeURIComponent(msg0), '_blank');
      return;
    }
    checkout = checkout || {};
    var totalCheckout = totalCarrito(carrito, items);
    trackPautante('checkout_start', {
      items_count: itemList.length,
      units_count: countCarrito(carrito),
      cart_total: totalCheckout > 0 ? totalCheckout : undefined,
      currency: moneda,
      has_prices: totalCheckout > 0
    });
    var msg = '🛎️ *' + (titulo || 'PEDIDO') + '*\n\n';
    if (checkout.name) msg += '*Nombre:* ' + checkout.name.trim() + '\n';
    if (checkout.phone) msg += '*WhatsApp:* ' + checkout.phone.trim() + '\n';
    if (checkout.delivery && checkout.delivery !== 'pickup') {
      msg += '*Entrega:* ' + (DELIVERY_LABELS[checkout.delivery] || checkout.delivery) + '\n';
      if (checkout.detail) msg += '*Detalle:* ' + checkout.detail.trim() + '\n';
    } else if (checkout.delivery === 'pickup') {
      msg += '*Entrega:* Retiro en el local\n';
    }
    if (checkout.payment) msg += '*Pago:* ' + (PAYMENT_LABELS[checkout.payment] || checkout.payment) + '\n';
    msg += '\n';
    itemList.forEach(function(id) {
      var qty = carrito[id];
      var p = items.find(function(x) { return x.id === Number(id); });
      msg += '• ' + p.nombre + ' x' + qty + (p.precio > 0 ? ' — ' + fmt(p.precio * qty, moneda, baseCurrency) : ' — ' + fmt(p.precio, moneda, baseCurrency)) + '\n';
    });
    var total = totalCarrito(carrito, items);
    if (total > 0) msg += '\n*Total: ' + fmt(total, moneda, baseCurrency) + '*\n';
    msg += '\n¿Me confirman disponibilidad?';
    trackPautante('checkout_whatsapp_open', { items_count: itemList.length });
    window.open('https://wa.me/' + whatsappNum + '?text=' + encodeURIComponent(msg), '_blank');
  }

  function initMenu(config) {
    var items = config.items || [];
    var whatsapp = config.whatsapp || '';
    if (whatsapp) window.__pautanteWA = whatsapp;
    var businessName = config.businessName || 'PEDIDO';
    var moneda = config.currency || 'COP';
    var baseCurrency = config.baseCurrency || 'COP';
    var showSearch = config.showSearch !== false;
    var showCurrency = config.showCurrency !== false;
    var precioLabel = config.precioLabel || 'c/u';
    var containerId = config.containerId || 'menuGrid';
    var categoria = 'todas';
    var busqueda = '';
    var carrito = {};

    var catSet = {};
    items.forEach(function(item) { catSet[item.cat] = true; });
    var categories = config.categories || [{ id: 'todas', label: 'Todas' }];
    if (!config.categories) {
      Object.keys(catSet).forEach(function(catId) {
        categories.push({ id: catId, label: catId.charAt(0).toUpperCase() + catId.slice(1) });
      });
    }

    var tabsEl = document.getElementById('menuTabs');
    if (tabsEl) {
      var catsConConteo = categories.map(function(c) {
        var count = c.id === 'todas' ? items.length : items.filter(function(p) { return p.cat === c.id; }).length;
        return Object.assign({}, c, { count: count });
      });
      tabsEl.innerHTML = catsConConteo.map(function(c) {
        return '<button class="menu-tab' + (c.id === categoria ? ' active' : '') + '" data-cat="' + c.id + '">' + c.label + '<span class="count">' + c.count + '</span></button>';
      }).join('');
    }

    function render() {
      var grid = document.getElementById(containerId);
      var emptyEl = document.getElementById('menuEmpty');
      if (!grid) return;
      var filtrados = items.filter(function(p) {
        var okCat = categoria === 'todas' || p.cat === categoria;
        var okBusq = !busqueda || p.nombre.toLowerCase().indexOf(busqueda) >= 0 || (p.desc || '').toLowerCase().indexOf(busqueda) >= 0;
        return okCat && okBusq;
      });
      if (filtrados.length === 0) {
        grid.innerHTML = '';
        if (emptyEl) emptyEl.style.display = 'block';
        return;
      }
      if (emptyEl) emptyEl.style.display = 'none';
      grid.innerHTML = filtrados.map(function(p) {
        var qty = carrito[p.id] || 0;
        var img = p.img
          ? '<img class="menu-card-img" src="' + p.img + '" alt="' + p.nombre + '" loading="lazy"/>'
          : '<div class="menu-card-emoji">' + (p.emoji || '🍽️') + '</div>';
        var controls = p.href
          ? ''
          : (qty > 0
          ? '<div class="qty-ctrl"><button data-action="dec" data-id="' + p.id + '" aria-label="Quitar uno">−</button><span>' + qty + '</span><button data-action="inc" data-id="' + p.id + '" aria-label="Agregar uno">+</button></div>'
          : '<button class="add-btn" data-action="inc" data-id="' + p.id + '" aria-label="Agregar ' + p.nombre + '">Agregar</button>');
        var label = '';
        if (p.precio > 0) {
          if (p.pl) label = p.pl;
          else if (precioLabel === 'por noche') label = (p.cat === 'habitaciones') ? 'por noche' : ((p.cat === 'tours' || p.cat === 'planes' || p.cat === 'coffee-tour') ? 'por persona' : '');
          else if (precioLabel === 'por persona') label = (p.cat === 'habitaciones') ? 'por noche' : ((p.cat === 'productos' || p.cat === 'cafe') ? 'c/u' : 'por persona');
          else label = precioLabel || '';
        }
        var priceHtml = esConsultar(p.precio)
          ? '<span class="price consult">Consultar precio</span>'
          : '<span class="price">' + fmt(p.precio, moneda) + (label ? ' <small>' + label + '</small>' : '') + '</span>';
        if (p.href) {
          priceHtml += '<a class="link-btn" href="' + p.href + '">Ver página →</a>';
        }
        var feat = p.featured ? '<span class="feat-tag">★ Lo más pedido</span>' : '';
        var itemAttr = p.href ? ' data-href="' + p.href + '"' : ' data-pc-item="' + p.id + '"';
        return '<article class="menu-card' + (p.href ? ' has-link' : '') + (p.featured ? ' featured' : '') + '"' + itemAttr + '>' + img + feat + '<div class="menu-card-body"><span class="cat-tag">' + p.cat + '</span><h3>' + escapeHtml(p.nombre) + '</h3><p class="desc">' + (p.desc || '') + '</p><div class="footer">' + priceHtml + controls + '</div></div></article>';
      }).join('');
      if (!grid.classList.contains('menu-settled')) {
        clearTimeout(grid._settleTimer);
        grid._settleTimer = setTimeout(function() { grid.classList.add('menu-settled'); }, 600);
      }
    }

    function refreshChrome() {
      render();
      actualizarCarritoFlotante(carrito, items, moneda, baseCurrency);
      renderCarritoModal(carrito, items, moneda, baseCurrency);
    }

    var sheetEl = null;
    var sheetQty = 1;
    var sheetItemId = null;
    var toastTimer = null;

    function ensureItemSheet() {
      if (sheetEl || typeof document === 'undefined') return sheetEl;
      sheetEl = document.createElement('div');
      sheetEl.className = 'pc-sheet-overlay';
      sheetEl.innerHTML =
        '<div class="pc-sheet" role="dialog" aria-modal="true" aria-label="Detalle del plato">' +
        '<button type="button" class="pc-sheet-close" aria-label="Cerrar">×</button>' +
        '<div class="pc-sheet-media"></div>' +
        '<div class="pc-sheet-body">' +
        '<span class="pc-sheet-cat"></span>' +
        '<h3 class="pc-sheet-name"></h3>' +
        '<p class="pc-sheet-desc"></p>' +
        '<div class="pc-sheet-foot">' +
        '<div class="pc-sheet-price"></div>' +
        '<div class="pc-sheet-qty"><button type="button" data-q="-1" aria-label="Menos">−</button><span>1</span><button type="button" data-q="1" aria-label="Más">+</button></div>' +
        '<button type="button" class="pc-sheet-add">Agregar al pedido</button>' +
        '</div></div></div>';
      document.body.appendChild(sheetEl);
      sheetEl.addEventListener('click', function(e) {
        if (e.target === sheetEl || e.target.closest('.pc-sheet-close')) { closeItemSheet(); return; }
        var q = e.target.closest('[data-q]');
        if (q) {
          sheetQty = Math.max(1, Math.min(20, sheetQty + Number(q.dataset.q)));
          sheetEl.querySelector('.pc-sheet-qty span').textContent = sheetQty;
          return;
        }
        if (e.target.closest('.pc-sheet-add')) {
          var it = items.find(function(x) { return x.id === sheetItemId; });
          if (!it) return;
          carrito[it.id] = (carrito[it.id] || 0) + sheetQty;
          trackPautante('menu_item_add', { item_id: it.id, item_name: it.nombre, item_cat: it.cat, unit_price: it.precio > 0 ? it.precio : undefined, qty: sheetQty });
          refreshChrome();
          showToast('✓ ' + it.nombre + ' ×' + sheetQty);
          closeItemSheet();
        }
      });
      return sheetEl;
    }

    function openItemSheet(id) {
      var p = items.find(function(x) { return x.id === id; });
      if (!p) return;
      var el = ensureItemSheet();
      sheetItemId = id;
      sheetQty = 1;
      var inCart = carrito[id] || 0;
      var media = el.querySelector('.pc-sheet-media');
      media.innerHTML = p.img
        ? '<img src="' + p.img + '" alt="' + escapeHtml(p.nombre) + '"/>'
        : '<div class="pc-sheet-emoji">' + (p.emoji || '🍽️') + '</div>';
      el.querySelector('.pc-sheet-cat').textContent = p.cat;
      el.querySelector('.pc-sheet-name').textContent = p.nombre;
      el.querySelector('.pc-sheet-desc').textContent = (p.desc || '') + (inCart > 0 ? '  ·  Ya tienes ' + inCart + ' en tu pedido' : '');
      var priceEl = el.querySelector('.pc-sheet-price');
      if (esConsultar(p.precio)) {
        priceEl.innerHTML = '<span class="price consult">Consultar precio</span>';
      } else {
        var lbl = p.pl || (precioLabel === 'por noche' ? (p.cat === 'habitaciones' ? 'por noche' : '') : (precioLabel === 'por persona' ? (p.cat === 'habitaciones' ? 'por noche' : ((p.cat === 'productos' || p.cat === 'cafe') ? 'c/u' : 'por persona')) : (precioLabel || '')));
        priceEl.innerHTML = '<span class="price">' + fmt(p.precio, moneda) + (lbl ? ' <small>' + lbl + '</small>' : '') + '</span>';
      }
      el.querySelector('.pc-sheet-qty span').textContent = sheetQty;
      el.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeItemSheet() {
      if (sheetEl) sheetEl.classList.remove('open');
      document.body.style.overflow = '';
    }

    function showToast(msg) {
      var t = document.getElementById('pcToast');
      if (!t) {
        t = document.createElement('div');
        t.id = 'pcToast';
        t.className = 'pc-toast';
        document.body.appendChild(t);
      }
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function() { t.classList.remove('show'); }, 2000);
    }

    document.addEventListener('click', function(e) {
      var t = e.target.closest('[data-action]');
      if (t) {
        var id = Number(t.dataset.id);
        var action = t.dataset.action;
        if (action === 'inc') {
          carrito[id] = (carrito[id] || 0) + 1;
          var item = items.find(function(x) { return x.id === id; });
          trackPautante('menu_item_add', { item_id: id, item_name: item ? item.nombre : undefined, item_cat: item ? item.cat : undefined, unit_price: item && item.precio > 0 ? item.precio : undefined });
          if (item) showToast('✓ ' + item.nombre);
        }
        if (action === 'dec') {
          carrito[id] = (carrito[id] || 0) - 1;
          if (carrito[id] <= 0) delete carrito[id];
        }
        refreshChrome();
        return;
      }
      var linkedCard = e.target.closest('.menu-card[data-href]');
      if (linkedCard && !e.target.closest('button, a')) {
        window.location.href = linkedCard.dataset.href;
        return;
      }
      var itemCard = e.target.closest('.menu-card[data-pc-item]');
      if (itemCard && !e.target.closest('button, a')) {
        openItemSheet(Number(itemCard.dataset.pcItem));
        return;
      }
      var tab = e.target.closest('.menu-tab[data-cat]');
      if (tab) {
        categoria = tab.dataset.cat;
        trackPautante('menu_category_view', { category: categoria });
        document.querySelectorAll('.menu-tab[data-cat]').forEach(function(b) { b.classList.remove('active'); });
        tab.classList.add('active');
        render();
        return;
      }
      var cur = e.target.closest('.currency-switch button');
      if (cur) {
        moneda = cur.dataset.cur;
        document.querySelectorAll('.currency-switch button').forEach(function(b) { b.classList.remove('active'); });
        cur.classList.add('active');
        refreshChrome();
        return;
      }
    });

    var searchEl = document.getElementById('menuSearch');
    if (searchEl) {
      searchEl.addEventListener('input', function(e) {
        busqueda = e.target.value.toLowerCase().trim();
        render();
      });
    }

    var cartFloat = document.getElementById('cartFloat');
    if (cartFloat) {
      if (!cartFloat.querySelector('.cart-float-cta')) {
        var floatInfo = document.createElement('span');
        floatInfo.className = 'cart-float-info';
        while (cartFloat.firstChild) {
          var node = cartFloat.firstChild;
          if ((node.nodeType === 3 && /ver pedido|→/i.test(node.textContent)) || (node.nodeType === 1 && node.children.length === 0 && /ver pedido|→/i.test(node.textContent))) { cartFloat.removeChild(node); continue; }
          floatInfo.appendChild(node);
        }
        var floatCta = document.createElement('span');
        floatCta.className = 'cart-float-cta';
        floatCta.textContent = 'Ver pedido';
        cartFloat.appendChild(floatInfo);
        cartFloat.appendChild(floatCta);
      }
      cartFloat.addEventListener('click', function() {
        renderCarritoModal(carrito, items, moneda, baseCurrency);
        document.getElementById('cartModal').classList.add('open');
      });
      cartFloat.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cartFloat.click();
        }
      });
    }

    var closeCart = document.getElementById('closeCart');
    if (closeCart) closeCart.addEventListener('click', function() { document.getElementById('cartModal').classList.remove('open'); });

    var clearCart = document.getElementById('clearCart');
    if (clearCart) clearCart.addEventListener('click', function() {
      carrito = {};
      refreshChrome();
    });

    var sendBtn = document.getElementById('sendWhatsApp');
    if (sendBtn) sendBtn.addEventListener('click', function() {
      var panel = document.querySelector('#cartModal .cart-panel');
      var wrap = panel && panel.querySelector('.pc-checkout');
      var info = readCheckout(wrap);
      var hasItems = Object.keys(carrito).some(function(id) { return carrito[id] > 0; });
      if (hasItems && wrap && !validateCheckout(info, wrap)) return;
      enviarWhatsApp(whatsapp, carrito, items, moneda, businessName, baseCurrency, info);
      var succ = panel && panel.querySelector('.pc-success');
      if (succ && hasItems) succ.hidden = false;
    });

    var cartModal = document.getElementById('cartModal');
    if (cartModal) {
      cartModal.addEventListener('click', function(e) {
        if (e.target.id === 'cartModal') cartModal.classList.remove('open');
      });
    }

    var menuInstance = { rerender: refreshChrome };
    activeMenus.push(menuInstance);

    refreshChrome();

    return { render: render, getCarrito: function() { return carrito; }, refresh: refreshChrome };
  }

  return {
    fmt: fmt,
    countCarrito: countCarrito,
    totalCarrito: totalCarrito,
    actualizarCarritoFlotante: actualizarCarritoFlotante,
    renderCarritoModal: renderCarritoModal,
    enviarWhatsApp: enviarWhatsApp,
    initMenu: initMenu
  };
})();
