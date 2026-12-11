// --- 1. CONFIGURACIÓN Y UTILIDADES ---
const CONTACT_INFO = {
    whatsappPhone: "+5804141682547", // Formato sin espacios
    instagramUrl: "https://instagram.com/tu_usuario",
    facebookUrl: "https://facebook.com/tu_pagina"
};

// Formateador de moneda profesional (Adaptado a estándar VE/USD)
const formatPrice = (price) => {
    return new Intl.NumberFormat('es-VE', { 
        style: 'currency', 
        currency: 'USD' 
    }).format(price);
};

// Optimizador de rendimiento (Debounce)
const debounce = (func, wait) => {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
};

const showToast = (message, type = 'success') => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    if (type === 'error') toast.style.backgroundColor = '#d9534f';
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

window.toggleFavorite = (id) => {
    const index = favorites.indexOf(id);
    if (index >= 0) {
        favorites.splice(index, 1);
        showToast("Eliminado de favoritos");
    } else {
        favorites.push(id);
        showToast("Añadido a favoritos");
    }
    localStorage.setItem('ph_favorites', JSON.stringify(favorites));
    renderCatalog();
    if (document.getElementById('view-detail').classList.contains('active')) {
        const activeFavoriteBtn = document.querySelector('.detail-actions');
        if (activeFavoriteBtn) openProductDetail(products.find(p => p.id === id).id);
    }
};

// --- 2. GESTIÓN DE DATOS ---
let products = JSON.parse(localStorage.getItem('ph_products')) || [];
let shoppingCart = JSON.parse(localStorage.getItem('ph_cart')) || [];
let favorites = JSON.parse(localStorage.getItem('ph_favorites')) || [];
let recentlyViewed = JSON.parse(localStorage.getItem('ph_recently_viewed')) || [];
let visibleProductCount = 8;

// Base de datos inicial por defecto
if (products.length === 0) {
    products = [
        { id: 1, name: "Saco Ejecutivo de Lino", price: 145.00, brand: "PH Premium", gender: "Hombre", sizes: ["S", "M", "L", "XL"], colors: ["Azul Marino", "Beige"], description: "Saco ejecutivo ligero.", images: ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80"] },
        { id: 2, name: "Vestido Elegante Negro", price: 89.50, brand: "Élite Moda", gender: "Mujer", sizes: ["S", "M", "L", "XL"], colors: ["Negro", "Rojo"], description: "Vestido elegante con corte moderno y acabado premium.", images: ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80"] },
        { id: 3, name: "Camisa Oxford Clásica", price: 48.00, brand: "Urban Classic", gender: "Hombre", sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Blanco", "Celeste", "Azul Marino"], description: "Camisa Oxford versátil para oficina y ocasiones casuales.", images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80"] },
        { id: 5, name: "Chaqueta Urbana Oversize", price: 118.00, brand: "North & Co.", gender: "Unisex", sizes: ["S", "M", "L", "XL"], colors: ["Negro", "Café", "Gris"], description: "Chaqueta oversize de diseño urbano para todas las estaciones.", images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80"] },
        { id: 6, name: "Sudadera Essential", price: 55.00, brand: "Street Life", gender: "Unisex", sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Gris", "Negro", "Crema"], description: "Sudadera cómoda con interior suave y estilo minimalista.", images: ["https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80"] },
        { id: 7, name: "Jean Slim Ajustado", price: 72.00, brand: "Denim House", gender: "Hombre", sizes: ["30", "32", "34", "36", "38"], colors: ["Azul Oscuro", "Azul Claro"], description: "Jean slim con denim resistente y elasticidad confortable.", images: ["https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80"] },
        { id: 8, name: "Pantalón Palazzo", price: 68.00, brand: "Élite Moda", gender: "Mujer", sizes: ["S", "M", "L", "XL"], colors: ["Negro", "Arena", "Vino"], description: "Pantalón palazzo de cintura alta con caída elegante.", images: ["https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&q=80"] },
        { id: 9, name: "Conjunto Deportivo Infantil", price: 42.00, brand: "Kids Active", gender: "Niños", sizes: ["2", "4", "6", "8", "10"], colors: ["Azul", "Rosa", "Verde"], description: "Conjunto fresco y resistente para juegos y actividades diarias.", images: ["https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80"] },
        { id: 10, name: "Vestido Casual Infantil", price: 38.50, brand: "Pequeña Estrella", gender: "Niños", sizes: ["2", "4", "6", "8", "10"], colors: ["Rosa", "Amarillo", "Blanco"], description: "Vestido cómodo de tela suave con diseño alegre.", images: ["https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=600&q=80"] },
        { id: 11, name: "Zapatos Casuales Premium", price: 98.00, brand: "PH Premium", gender: "Unisex", sizes: ["36", "37", "38", "39", "40", "41", "42", "43"], colors: ["Blanco", "Negro", "Camel"], description: "Calzado casual con suela acolchada y diseño moderno.", images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"] },
        { id: 12, name: "Bolso Bandolera Chic", price: 76.00, brand: "Maison Rose", gender: "Mujer", sizes: ["Única"], colors: ["Negro", "Camel", "Rojo"], description: "Bolso compacto con compartimentos interiores y correa ajustable.", images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80"] }
    ];
    localStorage.setItem('ph_products', JSON.stringify(products));
}

// Retirar el producto eliminado de catálogos creados antes de esta actualización.
const previousProductCount = products.length;
products = products.filter(p => p.name !== "Blusa de Seda Estampada");
if (products.length !== previousProductCount) {
    localStorage.setItem('ph_products', JSON.stringify(products));
}

const saveCart = () => {
    localStorage.setItem('ph_cart', JSON.stringify(shoppingCart));
    const totalItems = shoppingCart.reduce((acc, item) => acc + (item.qty || 1), 0);
    document.getElementById('nav-cart-count').textContent = totalItems;
};
saveCart(); // Inicializar contador

document.querySelector('.btn-instagram').href = CONTACT_INFO.instagramUrl;
document.querySelector('.btn-facebook').href = CONTACT_INFO.facebookUrl;

// --- 3. NAVEGACIÓN ---
let currentFilter = "Todos";
let searchQuery = "";
let currentSort = "default";

const views = {
    catalog: document.getElementById('view-catalog'),
    detail: document.getElementById('view-detail'),
    cart: document.getElementById('view-cart'),
    login: document.getElementById('view-login'),
    admin: document.getElementById('view-admin')
};

const switchView = (viewName) => {
    Object.values(views).forEach(v => v.classList.remove('active'));
    views[viewName].classList.add('active');
    
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    if (viewName === 'catalog') {
        document.getElementById('btn-catalog').classList.add('active');
        renderCatalog();
    } else if (viewName === 'cart') {
        document.getElementById('btn-cart').classList.add('active');
        renderCart();
    } else if (viewName === 'admin') {
        renderAdminTable();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

document.getElementById('btn-catalog').addEventListener('click', () => switchView('catalog'));
document.getElementById('btn-cart').addEventListener('click', () => switchView('cart'));
document.getElementById('btn-back-catalog').addEventListener('click', () => switchView('catalog'));

// --- 4. CATÁLOGO Y BÚSQUEDA ---
const handleSearch = debounce((e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    visibleProductCount = 8;
    renderCatalog();
}, 300);
document.getElementById('search-input').addEventListener('input', handleSearch);

document.getElementById('clear-search').addEventListener('click', () => {
    const input = document.getElementById('search-input');
    input.value = '';
    searchQuery = '';
    input.focus();
    document.getElementById('clear-search').classList.add('hidden');
    visibleProductCount = 8;
    renderCatalog();
});

document.getElementById('search-input').addEventListener('input', (e) => {
    document.getElementById('clear-search').classList.toggle('hidden', e.target.value.length === 0);
});

document.getElementById('sort-select').addEventListener('change', (e) => {
    currentSort = e.target.value;
    visibleProductCount = 8;
    renderCatalog();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.getAttribute('data-filter');
        visibleProductCount = 8;
        renderCatalog();
    });
});

const renderCatalog = () => {
    const container = document.getElementById('product-container');
    const noResults = document.getElementById('no-results');
    const resultCount = document.getElementById('result-count');
    const loadMore = document.getElementById('catalog-load-more');
    container.innerHTML = '';
    
    let filtered = products.filter(p => {
        const catMatch = currentFilter === "Todos"
            || (currentFilter === "Favoritos" && favorites.includes(p.id))
            || p.gender === currentFilter;
        const searchMatch = p.name.toLowerCase().includes(searchQuery) || p.brand.toLowerCase().includes(searchQuery);
        return catMatch && searchMatch;
    });

    if (currentSort === "price-asc") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === "price-desc") {
        filtered.sort((a, b) => b.price - a.price);
    } else if (currentSort === "name-asc") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (filtered.length === 0) {
        noResults.classList.remove('hidden');
        resultCount.textContent = '0 productos encontrados';
        loadMore.classList.add('hidden');
        return;
    }
    noResults.classList.add('hidden');
    resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'producto encontrado' : 'productos encontrados'}`;

    filtered.slice(0, visibleProductCount).forEach((prod, index) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.style.setProperty('--card-delay', `${index * 55}ms`);
        card.onclick = () => openProductDetail(prod.id);
        const mainImg = prod.images[0] || '';
        const isFavorite = favorites.includes(prod.id);
        card.innerHTML = `
            <button class="favorite-btn ${isFavorite ? 'active' : ''}" type="button" aria-label="${isFavorite ? 'Quitar de' : 'Agregar a'} favoritos" onclick="event.stopPropagation(); toggleFavorite(${prod.id})">♥</button>
            <div class="product-media">
                <img src="${mainImg}" alt="${prod.name}" class="product-img" loading="lazy">
                <div class="card-actions">
                    <button type="button" onclick="event.stopPropagation(); openQuickView(${prod.id})">Vista rápida</button>
                    <button type="button" onclick="event.stopPropagation(); quickAddToCart(${prod.id})">Añadir</button>
                </div>
            </div>
            <div class="product-info">
                <h3>${prod.name}</h3>
                <p>${formatPrice(prod.price)}</p>
                <span class="gender-tag-small">${prod.gender}</span>
            </div>
        `;
        container.appendChild(card);
    });

    loadMore.classList.toggle('hidden', visibleProductCount >= filtered.length);
};

document.getElementById('btn-load-more').addEventListener('click', () => {
    visibleProductCount += 8;
    renderCatalog();
});

// --- 5. DETALLE DE PRODUCTO ---
window.openProductDetail = (id) => {
    const prod = products.find(p => p.id === id);
    const container = document.getElementById('product-detail-container');
    recentlyViewed = [id, ...recentlyViewed.filter(viewedId => viewedId !== id)].slice(0, 6);
    localStorage.setItem('ph_recently_viewed', JSON.stringify(recentlyViewed));
    
    const sizes = prod.sizes.map(s => `<option value="${s.trim()}">${s.trim()}</option>`).join('');
    const colors = prod.colors.map(c => `<option value="${c.trim()}">${c.trim()}</option>`).join('');
    const thumbnails = prod.images.map((img, index) => `
        <div class="thumbnail-item ${index === 0 ? 'active' : ''}" onclick="changeMainImage(this, '${img}')">
            <img src="${img}" alt="thumbnail">
        </div>
    `).join('');

    container.innerHTML = `
        <div class="media-gallery">
            <div class="main-media-container"><img id="main-detail-img" src="${prod.images[0]}" alt="${prod.name}"></div>
            ${prod.images.length > 1 ? `<div class="thumbnails-container">${thumbnails}</div>` : ''}
        </div>
        <div class="detail-info">
            <div class="brand-gender-wrapper">
                <span class="detail-brand">${prod.brand}</span>
                <span class="gender-badge">${prod.gender}</span>
            </div>
            <h2>${prod.name}</h2>
            <div class="detail-price">${formatPrice(prod.price)}</div>
            <p class="detail-desc">${prod.description}</p>
            <div class="detail-actions">
                <button type="button" class="secondary-btn" onclick="toggleFavorite(${prod.id})">${favorites.includes(prod.id) ? '♥ En favoritos' : '♡ Añadir a favoritos'}</button>
                <button type="button" class="secondary-btn" onclick="shareProduct(${prod.id})">Compartir</button>
            </div>
            
            <div class="spec-group">
                <label><strong>Color:</strong></label>
                <select id="select-color" class="option-select">${colors}</select>
            </div>
            <div class="spec-group">
                <label><strong>Talla:</strong></label>
                <select id="select-size" class="option-select">${sizes}</select>
            </div>
            <div class="detail-buy-row">
                <div class="detail-qty" aria-label="Cantidad">
                    <button type="button" onclick="changeDetailQty(-1)">−</button>
                    <span id="detail-qty">1</span>
                    <button type="button" onclick="changeDetailQty(1)">+</button>
                </div>
                <button onclick="addToCart(${prod.id})" class="btn-add-cart">Añadir al Carrito</button>
            </div>
        </div>
    `;
    switchView('detail');
};

window.changeMainImage = (el, src) => {
    document.getElementById('main-detail-img').src = src;
    document.querySelectorAll('.thumbnail-item').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
};

window.shareProduct = async (id) => {
    const prod = products.find(p => p.id === id);
    const text = `${prod.name} - ${formatPrice(prod.price)} en Comercializadora PH`;
    try {
        if (navigator.share) {
            await navigator.share({ title: prod.name, text, url: window.location.href });
        } else {
            await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
            showToast("Enlace copiado");
        }
    } catch (error) {
        if (error.name !== 'AbortError') showToast("No se pudo compartir", "error");
    }
};

window.changeDetailQty = (delta) => {
    const qtyElement = document.getElementById('detail-qty');
    if (!qtyElement) return;
    qtyElement.textContent = Math.max(1, Math.min(10, (parseInt(qtyElement.textContent, 10) || 1) + delta));
};

const animateCartButton = () => {
    const cartButton = document.getElementById('btn-cart');
    cartButton.classList.remove('cart-bump');
    void cartButton.offsetWidth;
    cartButton.classList.add('cart-bump');
};

window.quickAddToCart = (id) => {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
    const color = prod.colors[0];
    const size = prod.sizes[0];
    const existing = shoppingCart.find(item => item.id === id && item.color === color && item.size === size);
    if (existing) existing.qty += 1;
    else shoppingCart.push({ id: prod.id, name: prod.name, price: prod.price, color, size, image: prod.images[0], qty: 1 });
    saveCart();
    animateCartButton();
    showToast("Producto añadido al carrito");
};

window.openQuickView = (id) => {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
    const modal = document.getElementById('quick-view-modal');
    const container = document.getElementById('quick-view-container');
    container.innerHTML = `
        <div class="quick-view-layout">
            <img src="${prod.images[0]}" alt="${prod.name}" class="quick-view-img">
            <div class="quick-view-info">
                <span class="detail-brand">${prod.brand}</span>
                <h2 id="quick-view-name">${prod.name}</h2>
                <div class="detail-price">${formatPrice(prod.price)}</div>
                <p class="detail-desc">${prod.description}</p>
                <div class="quick-view-options">
                    <select id="quick-color" class="option-select" aria-label="Color">${prod.colors.map(color => `<option value="${color.trim()}">${color.trim()}</option>`).join('')}</select>
                    <select id="quick-size" class="option-select" aria-label="Talla">${prod.sizes.map(size => `<option value="${size.trim()}">${size.trim()}</option>`).join('')}</select>
                </div>
                <button type="button" class="btn-add-cart" onclick="quickAddSelected(${prod.id})">Añadir al carrito</button>
                <button type="button" class="quick-view-detail" onclick="closeQuickView(); openProductDetail(${prod.id})">Ver detalles completos</button>
            </div>
        </div>
    `;
    modal.classList.remove('hidden');
    document.body.classList.add('modal-open');
};

window.closeQuickView = () => {
    document.getElementById('quick-view-modal').classList.add('hidden');
    document.body.classList.remove('modal-open');
};

window.quickAddSelected = (id) => {
    const prod = products.find(p => p.id === id);
    const color = document.getElementById('quick-color').value;
    const size = document.getElementById('quick-size').value;
    const existing = shoppingCart.find(item => item.id === id && item.color === color && item.size === size);
    if (existing) existing.qty += 1;
    else shoppingCart.push({ id: prod.id, name: prod.name, price: prod.price, color, size, image: prod.images[0], qty: 1 });
    saveCart();
    animateCartButton();
    closeQuickView();
    showToast("Producto añadido al carrito");
};

window.addToCart = (id) => {
    const prod = products.find(p => p.id === id);
    const color = document.getElementById('select-color').value;
    const size = document.getElementById('select-size').value;
    const qtyElement = document.getElementById('detail-qty');
    const quantity = qtyElement ? parseInt(qtyElement.textContent, 10) : 1;
    
    const existing = shoppingCart.find(item => item.id === id && item.color === color && item.size === size);
    
    if (existing) {
        existing.qty += quantity;
    } else {
        shoppingCart.push({
            id: prod.id, name: prod.name, price: prod.price,
            color: color, size: size, image: prod.images[0], qty: quantity
        });
    }
    saveCart();
    animateCartButton();
    showToast(`${quantity} ${quantity === 1 ? 'producto añadido' : 'productos añadidos'} 🛒`);
};

// --- 6. CARRITO Y CHECKOUT ---
const renderCart = () => {
    const container = document.getElementById('cart-container');
    const summary = document.getElementById('cart-summary');
    const clearBtn = document.getElementById('btn-clear-cart');
    container.innerHTML = '';
    
    if (shoppingCart.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <h2>Tu carrito está vacío</h2>
                <button onclick="switchView('catalog')" class="secondary-btn" style="margin-top:1rem; width: auto; padding: 0.8rem 2rem;">Volver a la tienda</button>
            </div>`;
        summary.classList.add('hidden');
        clearBtn.classList.add('hidden');
        return;
    }

    clearBtn.classList.remove('hidden');
    let total = 0;
    shoppingCart.forEach((item, index) => {
        const qty = item.qty || 1;
        total += (item.price * qty);
        container.innerHTML += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <img src="${item.image}" class="cart-item-img">
                    <div>
                        <h4>${item.name}</h4>
                        <p style="font-size: 0.85rem; color: var(--text-light);">Talla: ${item.size} | Color: ${item.color}</p>
                        <strong>${formatPrice(item.price * qty)}</strong>
                    </div>
                </div>
                <div class="cart-item-controls">
                    <div class="cart-item-qty">
                        <button class="qty-btn" onclick="updateQty(${index}, -1)">-</button>
                        <input type="text" class="qty-input" value="${qty}" readonly>
                        <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
                    </div>
                    <button onclick="removeFromCart(${index})" class="action-btn btn-delete">Quitar</button>
                </div>
            </div>
        `;
    });
    document.getElementById('cart-total').textContent = formatPrice(total);
    summary.classList.remove('hidden');
};

window.updateQty = (index, delta) => {
    if (!shoppingCart[index].qty) shoppingCart[index].qty = 1;
    shoppingCart[index].qty += delta;
    if (shoppingCart[index].qty <= 0) {
        shoppingCart.splice(index, 1);
    }
    saveCart();
    renderCart();
};

window.removeFromCart = (index) => {
    shoppingCart.splice(index, 1);
    saveCart();
    renderCart();
};

document.getElementById('btn-clear-cart').addEventListener('click', () => {
    if (confirm('¿Estás seguro de vaciar todo el carrito?')) {
        shoppingCart = [];
        saveCart();
        renderCart();
        showToast("Carrito vaciado");
    }
});

// Lógica del Modal de Checkout
const modal = document.getElementById('checkout-modal');
document.getElementById('btn-checkout').addEventListener('click', () => modal.classList.remove('hidden'));
document.getElementById('close-checkout').addEventListener('click', () => modal.classList.add('hidden'));
document.getElementById('close-quick-view').addEventListener('click', closeQuickView);
document.getElementById('quick-view-modal').addEventListener('click', (e) => {
    if (e.target.id === 'quick-view-modal') closeQuickView();
});
modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        modal.classList.add('hidden');
        closeQuickView();
    }
});

document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('client-name').value;
    const city = document.getElementById('client-city').value;
    const payment = document.getElementById('client-payment').value;
    
    let message = `Hola Comercializadora PH, soy *${name}* de *${city}*.\nMe interesa realizar el siguiente pedido pagando por *${payment}*:\n\n`;
    let total = 0;
    
    shoppingCart.forEach(item => {
        const qty = item.qty || 1;
        message += `- ${qty}x ${item.name} (Talla: ${item.size}, Color: ${item.color}) - ${formatPrice(item.price * qty)}\n`;
        total += (item.price * qty);
    });
    
    message += `\n*Total Estimado: ${formatPrice(total)}*`;
    window.open(`https://wa.me/${CONTACT_INFO.whatsappPhone}?text=${encodeURIComponent(message)}`, '_blank');
    
    shoppingCart = [];
    saveCart();
    modal.classList.add('hidden');
    switchView('catalog');
    showToast("¡Redirigiendo a WhatsApp!");
});

// --- 7. ADMINISTRACIÓN ---
document.getElementById('footer-admin-link').addEventListener('click', (e) => {
    e.preventDefault();
    switchView('login');
});

document.getElementById('prod-images').addEventListener('input', (e) => {
    const urls = e.target.value.split(',').map(i => i.trim()).filter(i => i !== "");
    let previewContainer = document.getElementById('img-preview-container');
    if (!previewContainer) {
        previewContainer = document.createElement('div');
        previewContainer.id = 'img-preview-container';
        previewContainer.style.display = 'flex';
        previewContainer.style.gap = '10px';
        previewContainer.style.marginTop = '10px';
        e.target.parentNode.appendChild(previewContainer);
    }
    previewContainer.innerHTML = urls.map(url => `<img src="${url}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;" onerror="this.style.display='none'">`).join('');
});

document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (document.getElementById('password').value === '1234') { // Mock Login
        document.getElementById('btn-logout').classList.remove('hidden');
        switchView('admin');
        showToast("Bienvenido");
    } else {
        document.getElementById('login-error').textContent = 'Credenciales incorrectas.';
    }
});

document.getElementById('btn-add-new').addEventListener('click', () => {
    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('form-title').textContent = 'Agregar Producto';
    document.getElementById('product-form-container').classList.remove('hidden');
});

document.getElementById('btn-cancel-form').addEventListener('click', () => {
    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('form-title').textContent = 'Agregar Producto';
    document.getElementById('product-form-container').classList.add('hidden');
});

document.getElementById('product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('prod-name').value.trim();
    const brand = document.getElementById('prod-brand').value.trim();
    const price = parseFloat(document.getElementById('prod-price').value);
    const sizes = document.getElementById('prod-sizes').value.split(',').map(item => item.trim()).filter(Boolean);
    const colors = document.getElementById('prod-colors').value.split(',').map(item => item.trim()).filter(Boolean);
    const images = document.getElementById('prod-images').value.split(',').map(item => item.trim()).filter(Boolean);
    const description = document.getElementById('prod-desc').value.trim();

    // Validaciones
    if (!name || !brand || !description) return showToast("Completa todos los datos del producto", "error");
    if (price <= 0) return showToast("El precio debe ser mayor a 0", "error");
    if (sizes.length === 0 || colors.length === 0) return showToast("Agrega al menos una talla y un color", "error");
    if (images.length === 0) return showToast("Se requiere al menos una imagen válida", "error");

    const newProduct = {
        name,
        price,
        brand,
        gender: document.getElementById('prod-gender').value,
        sizes,
        colors,
        description,
        images
    };

    const idField = document.getElementById('prod-id').value;
    if (idField) {
        newProduct.id = parseInt(idField);
        const index = products.findIndex(p => p.id === newProduct.id);
        products[index] = newProduct;
        showToast("Actualizado correctamente");
    } else {
        newProduct.id = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push(newProduct);
        showToast("Creado con éxito");
    }
    
    localStorage.setItem('ph_products', JSON.stringify(products));
    document.getElementById('product-form-container').classList.add('hidden');
    renderAdminTable();
});

const renderAdminTable = () => {
    const tbody = document.getElementById('admin-product-list');
    tbody.innerHTML = '';
    document.getElementById('admin-product-count').textContent = products.length;
    document.getElementById('admin-favorite-count').textContent = favorites.length;
    document.getElementById('admin-stock-genders').textContent = new Set(products.map(product => product.gender)).size;
    products.forEach(prod => {
        tbody.innerHTML += `
            <tr>
                <td><img src="${prod.images[0]}" alt=""><span style="font-weight:500">${prod.name}</span></td>
                <td><span class="badge">${prod.gender}</span></td>
                <td>${formatPrice(prod.price)}</td>
                <td>
                    <button class="action-btn btn-edit" onclick="editProduct(${prod.id})">Editar</button>
                    <button class="action-btn btn-delete" onclick="deleteProduct(${prod.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
};

window.editProduct = (id) => {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
    document.getElementById('prod-id').value = prod.id;
    document.getElementById('prod-name').value = prod.name;
    document.getElementById('prod-price').value = prod.price;
    document.getElementById('prod-brand').value = prod.brand;
    document.getElementById('prod-gender').value = prod.gender;
    document.getElementById('prod-sizes').value = prod.sizes.join(', ');
    document.getElementById('prod-colors').value = prod.colors.join(', ');
    document.getElementById('prod-images').value = prod.images.join(', ');
    document.getElementById('prod-desc').value = prod.description;
    document.getElementById('form-title').textContent = 'Editar Producto';
    document.getElementById('product-form-container').classList.remove('hidden');
    document.getElementById('product-form-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
};

window.deleteProduct = (id) => {
    if(confirm('¿Eliminar producto?')) {
        products = products.filter(p => p.id !== id);
        shoppingCart = shoppingCart.filter(item => item.id !== id);
        favorites = favorites.filter(favoriteId => favoriteId !== id);
        recentlyViewed = recentlyViewed.filter(viewedId => viewedId !== id);
        localStorage.setItem('ph_products', JSON.stringify(products));
        localStorage.setItem('ph_cart', JSON.stringify(shoppingCart));
        localStorage.setItem('ph_favorites', JSON.stringify(favorites));
        localStorage.setItem('ph_recently_viewed', JSON.stringify(recentlyViewed));
        saveCart();
        renderAdminTable();
        renderCatalog();
        showToast("Eliminado", "error");
    }
};

// Init
renderCatalog();

document.getElementById('btn-logout').addEventListener('click', () => {
    document.getElementById('btn-logout').classList.add('hidden');
    document.getElementById('login-form').reset();
    document.getElementById('login-error').textContent = '';
    switchView('catalog');
    showToast("Sesión cerrada");
});

const backToTop = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
    backToTop.classList.toggle('visible', window.scrollY > 500);
}, { passive: true });
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// --- 8. INSTALACIÓN APP (PWA) Y ADMIN ---
document.querySelector('.nav-brand').addEventListener('dblclick', () => switchView('login'));

let deferredPrompt;
const installBtn = document.getElementById('btn-install-app');

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').then(reg => {
            console.log('ServiceWorker registrado', reg);
        }).catch(err => {
            console.log('Error al registrar ServiceWorker', err);
        });
    });
}

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) {
        installBtn.style.display = 'flex';
        installBtn.classList.remove('hidden');
    }
});

if (installBtn) {
    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                installBtn.style.display = 'none';
            }
            deferredPrompt = null;
        }
    });
}
