(() => {
  const config = window.MARIA_AMORA_CONFIG;
  const products = window.MARIA_AMORA_PRODUCTS;
  const money = value => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const cartKey = 'maria-amora-cart';
  let cart = JSON.parse(localStorage.getItem(cartKey) || '[]');

  function whatsAppUrl(message) {
    const text = encodeURIComponent(message);
    return config.whatsappNumber
      ? `https://wa.me/${config.whatsappNumber}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }

  function setConfiguredContent() {
    document.querySelectorAll('[data-pickup-text]').forEach(node => { node.textContent = config.pickupText; });
    document.querySelectorAll('[data-pickup-detail]').forEach(node => { node.textContent = config.pickupDetail; });
    document.querySelectorAll('[data-delivery-areas]').forEach(node => { node.textContent = config.deliveryAreas; });
    document.querySelectorAll('[data-hours]').forEach(node => { node.textContent = config.hours; });
    document.querySelectorAll('[data-map-link]').forEach(link => { link.href = config.mapUrl; });
    document.querySelectorAll('[data-whatsapp]').forEach(link => {
      const msg = link.dataset.message || 'Oi! Vim pelo site e gostaria de fazer um pedido na Maria Amora Cookies.';
      link.href = whatsAppUrl(msg);
      link.target = '_blank';
      link.rel = 'noopener';
    });
    document.querySelectorAll('[data-instagram]').forEach(link => {
      if (config.instagramUrl) {
        link.href = config.instagramUrl;
        link.target = '_blank';
        link.rel = 'noopener';
      } else {
        link.href = whatsAppUrl('Oi! Gostaria de acompanhar os sabores e novidades da Maria Amora Cookies.');
        link.target = '_blank';
        link.rel = 'noopener';
      }
    });
  }

  function card(product) {
    const badge = product.badge ? `<span class="badge">${product.badge}</span>` : '';
    return `
      <article class="product-card" data-category="${product.category}">
        <div class="product-photo"><img src="${product.image}" alt="${product.name}" loading="lazy"></div>
        <div class="product-content">
          ${badge}
          <h3>${product.name}</h3>
          <span class="product-measure">${product.measure || ''}</span>
          <p>${product.description}</p>
          <div class="product-bottom">
            <strong class="price">${money(product.price)}</strong>
            <button class="add-button" type="button" data-add="${product.id}" aria-label="Adicionar ${product.name}">+</button>
          </div>
        </div>
      </article>`;
  }

  function renderProductBlocks() {
    document.querySelectorAll('[data-product-list]').forEach(grid => {
      const limit = Number(grid.dataset.limit || 0);
      const category = grid.dataset.category || 'all';
      const source = category === 'all' ? products : products.filter(item => item.category === category);
      grid.innerHTML = (limit ? source.slice(0, limit) : source).map(card).join('');
    });
    bindAdds();
  }

  function saveCart() {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    renderCart();
  }

  function addItem(id) {
    const item = products.find(product => product.id === id);
    if (!item) return;
    const existing = cart.find(entry => entry.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id: item.id, qty: 1 });
    saveCart();
    showToast(`${item.name} adicionado à sacola.`);
  }

  function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
  }

  function cartDetail() {
    return cart.map(entry => {
      const item = products.find(product => product.id === entry.id);
      return { ...item, qty: entry.qty };
    }).filter(Boolean);
  }

  function renderCart() {
    const details = cartDetail();
    const count = details.reduce((sum, item) => sum + item.qty, 0);
    const total = details.reduce((sum, item) => sum + (item.price * item.qty), 0);
    document.querySelectorAll('[data-cart-count]').forEach(node => { node.textContent = String(count); });
    document.querySelectorAll('[data-cart-total]').forEach(node => { node.textContent = money(total); });
    const target = document.querySelector('[data-cart-items]');
    if (!target) return;
    if (!details.length) {
      target.innerHTML = '<p class="empty-cart">Sua sacola está vazia. Escolha um sabor para começar.</p>';
      return;
    }
    target.innerHTML = details.map(item => `
      <div class="cart-row">
        <div><h4>${item.qty}× ${item.name}</h4><span>${money(item.price * item.qty)}</span></div>
        <button type="button" data-remove="${item.id}">Remover</button>
      </div>`).join('');
    target.querySelectorAll('[data-remove]').forEach(button => {
      button.addEventListener('click', () => removeItem(button.dataset.remove));
    });
  }

  function bindAdds() {
    document.querySelectorAll('[data-add]').forEach(button => {
      button.onclick = () => addItem(button.dataset.add);
    });
  }

  function checkout() {
    const details = cartDetail();
    if (!details.length) {
      showToast('Sua sacola ainda está vazia.');
      return;
    }
    const items = details.map(item => `- ${item.qty}x ${item.name} (${money(item.price * item.qty)})`).join('\n');
    const total = details.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const message = `Oi! Gostaria de pedir na Maria Amora Cookies:\n\n${items}\n\nTotal estimado: ${money(total)}\n\nQuero receber por: [retirada/entrega]\nBairro ou CEP para entrega: [preencher]\nForma de pagamento: [preencher]`;
    window.open(whatsAppUrl(message), '_blank', 'noopener');
  }

  function setupCart() {
    const drawer = document.querySelector('[data-drawer]');
    const backdrop = document.querySelector('[data-backdrop]');
    if (!drawer || !backdrop) return;
    const open = () => {
      drawer.classList.add('open');
      backdrop.classList.add('open');
      document.body.classList.add('lock');
      drawer.setAttribute('aria-hidden', 'false');
    };
    const close = () => {
      drawer.classList.remove('open');
      backdrop.classList.remove('open');
      document.body.classList.remove('lock');
      drawer.setAttribute('aria-hidden', 'true');
    };
    document.querySelectorAll('[data-open-cart]').forEach(button => button.addEventListener('click', open));
    drawer.querySelector('[data-close-cart]').addEventListener('click', close);
    backdrop.addEventListener('click', close);
    drawer.querySelector('[data-checkout]').addEventListener('click', checkout);
  }

  function setupMenuFilters() {
    const buttons = document.querySelectorAll('[data-filter]');
    const grid = document.querySelector('[data-filter-grid]');
    if (!buttons.length || !grid) return;
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => item.classList.toggle('active', item === button));
      const filter = button.dataset.filter;
      grid.querySelectorAll('.product-card').forEach(cardEl => {
        cardEl.hidden = filter !== 'all' && cardEl.dataset.category !== filter;
      });
    }));
  }

  function setupSlides() {
    const slides = [...document.querySelectorAll('.hero-slide')];
    const dotsNode = document.querySelector('[data-dots]');
    if (!slides.length || !dotsNode) return;
    let active = 0;
    let timer;
    slides.forEach((slide, index) => {
      const dot = document.createElement('button');
      dot.className = `dot${index === 0 ? ' active' : ''}`;
      dot.type = 'button';
      dot.setAttribute('aria-label', `Exibir destaque ${index + 1}`);
      dot.addEventListener('click', () => show(index));
      dotsNode.appendChild(dot);
    });
    const dots = [...dotsNode.querySelectorAll('.dot')];
    function show(index) {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('active', i === active));
      dots.forEach((dot, i) => dot.classList.toggle('active', i === active));
      clearInterval(timer);
      timer = setInterval(() => show(active + 1), 6500);
    }
    document.querySelector('[data-prev]').addEventListener('click', () => show(active - 1));
    document.querySelector('[data-next]').addEventListener('click', () => show(active + 1));
    show(0);
  }

  function setupNav() {
    const trigger = document.querySelector('[data-mobile-trigger]');
    const links = document.querySelector('.nav-links');
    if (!trigger || !links) return;
    trigger.addEventListener('click', () => {
      const opened = links.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(opened));
    });
    links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      links.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    }));
  }

  function setupForms() {
    document.querySelectorAll('[data-order-form]').forEach(form => {
      form.addEventListener('submit', event => {
        event.preventDefault();
        const fields = new FormData(form);
        const message = [
          'Oi! Quero pedir uma cotação na Maria Amora Cookies.',
          '',
          `Nome: ${fields.get('nome') || '-'}`,
          `Tipo de pedido: ${fields.get('tipo') || '-'}`,
          `Quantidade/data: ${fields.get('quantidade') || '-'} / ${fields.get('data') || '-'}`,
          `Detalhes: ${fields.get('detalhes') || '-'}`
        ].join('\n');
        window.open(whatsAppUrl(message), '_blank', 'noopener');
      });
    });
  }

  let toastTimer;
  function showToast(message) {
    const toast = document.querySelector('[data-toast]');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  setConfiguredContent();
  renderProductBlocks();
  renderCart();
  setupCart();
  setupMenuFilters();
  setupSlides();
  setupNav();
  setupForms();
})();
