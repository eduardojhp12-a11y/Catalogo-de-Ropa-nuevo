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

// --- 2. GESTIÓN DE DATOS ---
let products = JSON.parse(localStorage.getItem('ph_products')) || [];
let shoppingCart = JSON.parse(localStorage.getItem('ph_cart')) || [];

// Base de datos inicial por defecto
if (products.length === 0) {
    products = [
        { id: 1, name: "Saco Ejecutivo de Lino", price: 145.00, brand: "PH Premium", gender: "Hombre", sizes: ["S", "M", "L", "XL"], colors: ["Azul Marino", "Beige"], description: "Saco ejecutivo ligero.", images: ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80"] },
        // ... (Agrega aquí tus otros productos por defecto)
    ];
    localStorage.setItem('ph_products', JSON.stringify(products));
}

const saveCart = () => {
    localStorage.setItem('ph_cart', JSON.stringify(shoppingCart));
    const totalItems = shoppingCart.reduce((acc, item) => acc + (item.qty || 1), 0);
    document.getElementById('nav-cart-count').textContent = totalItems;
};
saveCart(); // Inicializar contador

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
    renderCatalog();
}, 300);
document.getElementById('search-input').addEventListener('input', handleSearch);

document.getElementById('sort-select').addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderCatalog();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.getAttribute('data-filter');
        renderCatalog();
    });
});

const renderCatalog = () => {
    const container = document.getElementById('product-container');
    const noResults = document.getElementById('no-results');
    container.innerHTML = '';
    
    let filtered = products.filter(p => {
        const catMatch = currentFilter === "Todos" || p.gender === currentFilter;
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
        return;
    }
    noResults.classList.add('hidden');

    filtered.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.onclick = () => openProductDetail(prod.id);
        const mainImg = prod.images[0] || '';
        card.innerHTML = `
            <img src="${mainImg}" alt="${prod.name}" class="product-img" loading="lazy">
            <div class="product-info">
                <h3>${prod.name}</h3>
                <p>${formatPrice(prod.price)}</p>
                <span class="gender-tag-small">${prod.gender}</span>
            </div>
        `;
        container.appendChild(card);
    });
};

// --- 5. DETALLE DE PRODUCTO ---
window.openProductDetail = (id) => {
    const prod = products.find(p => p.id === id);
    const container = document.getElementById('product-detail-container');
    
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
            
            <div class="spec-group">
                <label><strong>Color:</strong></label>
                <select id="select-color" class="option-select">${colors}</select>
            </div>
            <div class="spec-group">
                <label><strong>Talla:</strong></label>
                <select id="select-size" class="option-select">${sizes}</select>
            </div>
            
            <button onclick="addToCart(${prod.id})" class="btn-add-cart">Añadir al Carrito</button>
        </div>
    `;
    switchView('detail');
};

window.changeMainImage = (el, src) => {
    document.getElementById('main-detail-img').src = src;
    document.querySelectorAll('.thumbnail-item').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
};

window.addToCart = (id) => {
    const prod = products.find(p => p.id === id);
    const color = document.getElementById('select-color').value;
    const size = document.getElementById('select-size').value;
    
    const existing = shoppingCart.find(item => item.id === id && item.color === color && item.size === size);
    
    if (existing) {
        existing.qty += 1;
    } else {
        shoppingCart.push({
            id: prod.id, name: prod.name, price: prod.price,
            color: color, size: size, image: prod.images[0], qty: 1
        });
    }
    saveCart();
    showToast("Producto añadido 🛒");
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
        switchView('admin');
        showToast("Bienvenido");
    } else {
        document.getElementById('login-error').textContent = 'Credenciales incorrectas.';
    }
});

document.getElementById('btn-add-new').addEventListener('click', () => {
    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('product-form-container').classList.remove('hidden');
});

document.getElementById('product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const price = parseFloat(document.getElementById('prod-price').value);
    const images = document.getElementById('prod-images').value.split(',').map(i => i.trim()).filter(i => i !== "");

    // Validaciones
    if (price <= 0) return showToast("El precio debe ser mayor a 0", "error");
    if (images.length === 0) return showToast("Se requiere al menos una imagen válida", "error");

    const newProduct = {
        name: document.getElementById('prod-name').value,
        price, brand: document.getElementById('prod-brand').value,
        gender: document.getElementById('prod-gender').value,
        sizes: document.getElementById('prod-sizes').value.split(','),
        colors: document.getElementById('prod-colors').value.split(','),
        description: document.getElementById('prod-desc').value,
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

window.deleteProduct = (id) => {
    if(confirm('¿Eliminar producto?')) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('ph_products', JSON.stringify(products));
        renderAdminTable();
        showToast("Eliminado", "error");
    }
};

// Init
renderCatalog();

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
