/* ================================
   PAYLESS - Main JavaScript
   Cart + Products + UI helpers
   ================================ */

const defaultProducts = [
  {id:1,name:"2023 Range Rover Sport – Fully Loaded",category:"Cars",price:85000000,oldPrice:95000000,emoji:"🚗",badge:"Hot",description:"Fully loaded 2023 Range Rover Sport imported directly from the USA. Premium leather interior, panoramic roof, advanced driver assistance systems. Inspected and verified before shipping.",stock:2,status:"active"},
  {id:2,name:"75\" Samsung QLED 4K Smart TV",category:"TVs",price:1850000,oldPrice:2200000,emoji:"📺",badge:null,description:"Stunning 75-inch Samsung QLED 4K Smart TV with Quantum Dot technology, HDR10+, and built-in streaming apps. Perfect for your living room.",stock:15,status:"active"},
  {id:3,name:"Premium Orthopedic King Size Bed",category:"Orthopedic Beds",price:1450000,oldPrice:null,emoji:"🛏️",badge:"New",description:"Therapeutic orthopedic king-size bed designed for superior back support and comfort. High-density foam and adjustable base options available.",stock:8,status:"active"},
  {id:4,name:"Segway Ninebot Max G2",category:"Electric Scooters",price:980000,oldPrice:1150000,emoji:"🛴",badge:null,description:"Powerful electric scooter with long range, robust build, and excellent suspension. Ideal for city commuting.",stock:12,status:"active"},
  {id:5,name:"Trek Domane SL 6 Road Bike",category:"Bicycles",price:2100000,oldPrice:null,emoji:"🚲",badge:null,description:"High-performance carbon road bike with Shimano 105 groupset. Lightweight, fast, and comfortable for long rides.",stock:5,status:"active"},
  {id:6,name:"Crystal Luxury Chandelier – 12 Lights",category:"Chandeliers",price:780000,oldPrice:950000,emoji:"💎",badge:null,description:"Elegant crystal chandelier with 12 lights. Adds luxury and brilliance to any dining or living space.",stock:7,status:"active"},
  {id:7,name:"Frameless Shower Door – 60\"",category:"Shower Doors",price:650000,oldPrice:780000,emoji:"🚿",badge:null,description:"Modern frameless glass shower door. Tempered glass, easy-clean coating, and premium hardware.",stock:10,status:"active"},
  {id:8,name:"Ergonomic Office Chair – Mesh Back",category:"Chairs",price:320000,oldPrice:410000,emoji:"🪑",badge:"Sale",description:"Breathable mesh office chair with lumbar support, adjustable arms, and smooth-rolling casters.",stock:20,status:"active"},
  {id:9,name:"Stacked Stone Panel – Natural Grey",category:"Stacked Stone Panels",price:185000,oldPrice:null,emoji:"🧱",badge:null,description:"Realistic stacked stone wall panels. Easy to install, weather-resistant, perfect for indoor or outdoor feature walls.",stock:50,status:"active"},
  {id:10,name:"Persian-Style Area Rug 8x10",category:"Rugs",price:420000,oldPrice:550000,emoji:"🪞",badge:null,description:"Luxurious Persian-style area rug. Soft underfoot, stain-resistant, and timeless design.",stock:9,status:"active"},
  {id:11,name:"65\" LG OLED C3 Smart TV",category:"TVs",price:2450000,oldPrice:2800000,emoji:"📺",badge:"Hot",description:"True blacks and infinite contrast with LG OLED technology. Perfect gaming and movie experience.",stock:6,status:"active"},
  {id:12,name:"2022 Toyota Highlander XLE",category:"Cars",price:42000000,oldPrice:48000000,emoji:"🚗",badge:null,description:"Reliable family SUV with spacious interior, advanced safety features, and excellent fuel economy. Direct USA import.",stock:1,status:"active"}
];

function getAllProducts() {
  try {
    const stored = localStorage.getItem('payless_products');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error parsing products:', e);
  }
  // Initialize with default products if nothing stored
  localStorage.setItem('payless_products', JSON.stringify(defaultProducts));
  return defaultProducts;
}

function getProducts() {
  const allProducts = getAllProducts();
  return allProducts.filter(p => p.status !== 'draft');
}

let products = getProducts();

function getCart() {
  try { return JSON.parse(localStorage.getItem('payless_cart')) || []; } catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem('payless_cart', JSON.stringify(cart));
  updateCartCount();
}
function addToCart(productId, qty = 1) {
  const cart = getCart();
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.qty += qty;
  else cart.push({ id: productId, qty });
  saveCart(cart);
  showToast('Added to cart!');
}
function removeFromCart(productId) {
  saveCart(getCart().filter(item => item.id !== productId));
  if (typeof renderCartPage === 'function') renderCartPage();
}
function updateQty(productId, newQty) {
  if (newQty < 1) { removeFromCart(productId); return; }
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (item) { item.qty = newQty; saveCart(cart); }
  if (typeof renderCartPage === 'function') renderCartPage();
}
function getCartTotal() {
  return getCart().reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}
function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'flex' : 'none';
  });
}
function formatPrice(n) { return '₦' + n.toLocaleString('en-NG'); }

function createProductCard(p) {
  const media = p.image
    ? `<img src="${p.image}" alt="${p.name || ""}" style="width:100%;height:100%;object-fit:cover;display:block;">`
    : (p.emoji || "📦");

  return `
    <div class="product-card">
      <a href="product.html?id=${p.id}">
        <div class="product-img">
          ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
          ${media}
        </div>
      </a>
      <div class="product-body">
        <div class="product-cat">${p.category || ""}</div>
        <a href="product.html?id=${p.id}">
          <h3 class="product-title">${p.name || ""}</h3>
        </a>
        <div class="product-price">
          ${formatPrice(p.price)}
          ${p.oldPrice ? `<span class="old">${formatPrice(p.oldPrice)}</span>` : ""}
        </div>
        <div class="product-actions">
          <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})">Add to Cart</button>
          <a href="product.html?id=${p.id}" class="btn btn-outline btn-sm">View</a>
        </div>
      </div>
    </div>
  `;
}

function renderProducts(containerId, filterCategory = null, limit = null) {
  const container = document.getElementById(containerId);
  if (!container) return;
  let list = filterCategory ? products.filter(p => p.category === filterCategory) : [...products];
  if (limit) list = list.slice(0, limit);
  if (list.length === 0) {
    container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#64748b;padding:40px;">No products found in this category.</p>';
    return;
  }
  container.innerHTML = list.map(createProductCard).join('');
}

function renderProductDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  const product = products.find(p => p.id === id);
  const container = document.getElementById('product-detail');
  if (!container) return;
  if (!product) {
    container.innerHTML = '<p>Product not found. <a href="products.html">Back to products</a></p>';
    return;
  }
  document.title = product.name + ' | PAYLESS';
  container.innerHTML = `
    <div class="product-gallery">
  ${product.image
    ? `<img src="${product.image}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;border-radius:16px;">`
    : product.emoji}
</div>
    <div class="product-info">
      <div class="category">${product.category}</div>
      <h1>${product.name}</h1>
      <div class="price">${formatPrice(product.price)}${product.oldPrice ? `<span class="old">${formatPrice(product.oldPrice)}</span>` : ''}</div>
      <p class="desc">${product.description}</p>
      <div class="qty-control">
        <button onclick="changeDetailQty(-1)">−</button>
        <span id="detail-qty">1</span>
        <button onclick="changeDetailQty(1)">+</button>
      </div>
      <button class="btn btn-primary" style="margin-right:10px;" onclick="addFromDetail(${product.id})">Add to Cart</button>
      <a href="https://wa.me/2340000000000?text=I'm%20interested%20in%20${encodeURIComponent(product.name)}" class="btn btn-outline" target="_blank" rel="noopener">Chat on WhatsApp</a>
    </div>`;
}

let detailQty = 1;
function changeDetailQty(delta) {
  detailQty = Math.max(1, detailQty + delta);
  const el = document.getElementById('detail-qty');
  if (el) el.textContent = detailQty;
}
function addFromDetail(id) { addToCart(id, detailQty); }

function renderCartPage() {
  const container = document.getElementById('cart-content');
  if (!container) return;
  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = `<div class="empty-cart"><div class="icon">🛒</div><h2>Your cart is empty</h2><p style="margin:12px 0 24px;">Looks like you haven't added any products yet.</p><a href="products.html" class="btn btn-primary">Browse Products</a></div>`;
    return;
  }
  let itemsHtml = '', subtotal = 0;
  cart.forEach(item => {
    const p = products.find(prod => prod.id === item.id);
    if (!p) return;
    const lineTotal = p.price * item.qty;
    subtotal += lineTotal;
    
    // Display image if available, otherwise use emoji
    const media = p.image
      ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;border-radius:8px;">`
      : (p.emoji || "📦");
    
    itemsHtml += `<div class="cart-item">
      <div class="cart-item-img">${media}</div>
      <div class="cart-item-info"><h3>${p.name}</h3><div class="price">${formatPrice(p.price)}</div></div>
      <div class="qty-control">
        <button onclick="updateQty(${p.id}, ${item.qty - 1})">−</button>
        <span>${item.qty}</span>
        <button onclick="updateQty(${p.id}, ${item.qty + 1})">+</button>
      </div>
      <div style="font-weight:700;min-width:110px;text-align:right;">${formatPrice(lineTotal)}</div>
      <button class="btn btn-sm" style="color:#ef4444;" onclick="removeFromCart(${p.id})">Remove</button>
    </div>`;
  });
  container.innerHTML = `${itemsHtml}
    <div class="cart-summary">
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
      <div class="summary-row"><span>Shipping</span><span>Calculated at checkout</span></div>
      <div class="summary-row total"><span>Total</span><span>${formatPrice(subtotal)}</span></div>
      <a href="https://wa.me/2340000000000?text=I%20want%20to%20place%20an%20order%20from%20PAYLESS" class="btn btn-primary btn-block" style="margin-top:20px;" target="_blank" rel="noopener">Checkout via WhatsApp</a>
      <a href="products.html" class="btn btn-outline btn-block" style="margin-top:10px;">Continue Shopping</a>
    </div>`;
}

function filterByCategory(category) {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === category || (category === null && btn.dataset.cat === 'all'));
  });
  renderProducts('products-grid', category === 'all' ? null : category);
}

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = 'position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#0f172a;color:white;padding:12px 24px;border-radius:10px;font-size:14px;font-weight:500;z-index:999;opacity:0;transition:opacity 0.3s;';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  setTimeout(() => { toast.style.opacity = '0'; }, 2000);
}

function toggleMenu() {
  document.getElementById('mobileMenu')?.classList.toggle('open');
}

function handleSearch(e) {
  e.preventDefault();
  const q = e.target.querySelector('input').value.trim().toLowerCase();
  if (!q) return;
  window.location.href = 'products.html?search=' + encodeURIComponent(q);
}

document.addEventListener('DOMContentLoaded', () => {
  products = getProducts();
  updateCartCount();
  if (document.getElementById('featured-products')) renderProducts('featured-products', null, 6);
  if (document.getElementById('products-grid')) {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    const search = params.get('search');
    if (search) {
      const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));
      const container = document.getElementById('products-grid');
      container.innerHTML = filtered.length ? filtered.map(createProductCard).join('') : '<p style="grid-column:1/-1;text-align:center;color:#64748b;padding:40px;">No products match your search.</p>';
    } else {
      renderProducts('products-grid', cat || null);
    }
  }
  if (document.getElementById('product-detail')) renderProductDetail();
  if (document.getElementById('cart-content')) renderCartPage();
});
