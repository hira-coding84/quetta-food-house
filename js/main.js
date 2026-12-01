/**
 * QUETTA FOOD HOUSE - CORE INTERACTIVITY
 * Cart system, Menu filtering, Table reservation, Modals & Toast
 */

// Initialize Cart from LocalStorage
let cart = JSON.parse(localStorage.getItem('qfh_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCart();
  initMenuFilters();
  initReservationForm();
  initBackToTop();
  updateCartUI();
});

/* ========================================================
   NAVIGATION & ACTIVE STATES
   ======================================================== */
function initNavbar() {
  const header = document.querySelector('.main-header');
  const mobileToggle = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  // Sticky header scroll shadow
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        if (navLinks.classList.contains('active')) {
          icon.classList.remove('fa-bars');
          icon.classList.add('fa-xmark');
        } else {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !mobileToggle.contains(e.target)) {
        navLinks.classList.remove('active');
        const icon = mobileToggle.querySelector('i');
        if (icon) {
          icon.classList.remove('fa-xmark');
          icon.classList.add('fa-bars');
        }
      }
    });
  }

  // Highlight current active link based on URL
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const allNavLinks = document.querySelectorAll('.nav-link');
  allNavLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* ========================================================
   CART SYSTEM (LOCAL STORAGE & WHATSAPP INTEGRATION)
   ======================================================== */
function initCart() {
  const cartToggleBtn = document.querySelector('.cart-toggle-btn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const closeCartBtn = document.getElementById('closeCartBtn');

  if (cartToggleBtn && cartDrawer && cartOverlay) {
    cartToggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });

    closeCartBtn?.addEventListener('click', closeCart);
    cartOverlay?.addEventListener('click', closeCart);
  }

  // Event Delegation for "Add to Cart" buttons
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.btn-add-to-cart');
    if (addBtn) {
      e.preventDefault();
      const id = addBtn.dataset.id;
      const name = addBtn.dataset.name;
      const price = parseFloat(addBtn.dataset.price);
      const img = addBtn.dataset.img;

      addToCart({ id, name, price, img });
    }
  });
}

function openCart() {
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  if (cartDrawer && cartOverlay) {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeCart() {
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  if (cartDrawer && cartOverlay) {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function addToCart(item) {
  const existing = cart.find(i => i.id === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  saveCart();
  updateCartUI();
  showToast(`Added "${item.name}" to your order!`);
}

function updateCartQty(id, change) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty += change;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.id !== id);
    }
    saveCart();
    updateCartUI();
  }
}

function removeCartItem(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('qfh_cart', JSON.stringify(cart));
}

function updateCartUI() {
  // Update badge
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const badges = document.querySelectorAll('.cart-badge');
  badges.forEach(b => {
    b.textContent = totalCount;
    b.style.display = totalCount > 0 ? 'flex' : 'none';
  });

  // Update Drawer items list
  const container = document.getElementById('cartDrawerItems');
  const subtotalEl = document.getElementById('cartSubtotalAmount');
  const checkoutBtn = document.getElementById('cartWhatsAppCheckout');

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-message">
        <i class="fa-solid fa-utensils"></i>
        <h4>Your plate is empty</h4>
        <p>Explore our menu and add authentic Quetta delicacies to your order.</p>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = 'Rs. 0';
    if (checkoutBtn) {
      checkoutBtn.setAttribute('disabled', 'disabled');
      checkoutBtn.style.opacity = '0.5';
      checkoutBtn.style.pointerEvents = 'none';
    }
    return;
  }

  let subtotal = 0;
  let html = '';

  cart.forEach(item => {
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;

    html += `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=150&q=80'">
        <div class="cart-item-details">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">Rs. ${item.price.toLocaleString()}</div>
          <div class="cart-item-qty-controls">
            <button class="qty-btn" onclick="updateCartQty('${item.id}', -1)" title="Decrease">-</button>
            <span style="font-size:0.85rem; font-weight:700; padding:0 4px;">${item.qty}</span>
            <button class="qty-btn" onclick="updateCartQty('${item.id}', 1)" title="Increase">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeCartItem('${item.id}')" title="Remove item">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `;
  });

  container.innerHTML = html;
  if (subtotalEl) subtotalEl.textContent = `Rs. ${subtotal.toLocaleString()}`;

  // Configure WhatsApp checkout URL
  if (checkoutBtn) {
    checkoutBtn.removeAttribute('disabled');
    checkoutBtn.style.opacity = '1';
    checkoutBtn.style.pointerEvents = 'auto';

    let orderSummaryText = 'Assalam-o-Alaikum Quetta Food House! 🍽️%0A%0AI would like to place an order:%0A';
    cart.forEach(item => {
      orderSummaryText += `• ${item.qty}x ${item.name} - Rs. ${(item.price * item.qty).toLocaleString()}%0A`;
    });
    orderSummaryText += `%0A*Total Order Amount:* Rs. ${subtotal.toLocaleString()}%0A`;
    orderSummaryText += `Please let me know estimated preparation and delivery/takeaway details. Shukriya!`;

    checkoutBtn.href = `https://wa.me/923008392110?text=${orderSummaryText}`;
  }
}

/* ========================================================
   MENU FILTERING & SEARCH
   ======================================================== */
function initMenuFilters() {
  const filterPills = document.querySelectorAll('.category-pill');
  const foodCards = document.querySelectorAll('.food-card[data-category]');
  const searchInput = document.getElementById('menuSearchInput');
  const categoryHeaders = document.querySelectorAll('.menu-category-group');

  if (!filterPills.length && !searchInput) return;

  // Filter Pills Click
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const filterValue = pill.dataset.filter;
      applyMenuFilter(filterValue, searchInput?.value.toLowerCase().trim() || '');
    });
  });

  // Live Search Input
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const activePill = document.querySelector('.category-pill.active');
      const currentCategory = activePill ? activePill.dataset.filter : 'all';
      applyMenuFilter(currentCategory, e.target.value.toLowerCase().trim());
    });
  }

  function applyMenuFilter(category, searchTerm) {
    let visibleCount = 0;

    foodCards.forEach(card => {
      const cardCategory = card.dataset.category;
      const cardTitle = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const cardDesc = card.querySelector('.food-card-desc')?.textContent.toLowerCase() || '';

      const matchesCategory = (category === 'all' || cardCategory === category);
      const matchesSearch = searchTerm === '' || cardTitle.includes(searchTerm) || cardDesc.includes(searchTerm);

      if (matchesCategory && matchesSearch) {
        card.style.display = 'flex';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    // Handle Category Section headings visibility
    categoryHeaders.forEach(group => {
      const cardsInGroup = group.querySelectorAll('.food-card');
      let anyVisible = false;
      cardsInGroup.forEach(c => {
        if (c.style.display !== 'none') anyVisible = true;
      });
      group.style.display = anyVisible ? 'block' : 'none';
    });

    // No Results Notice
    const noResults = document.getElementById('menuNoResults');
    if (noResults) {
      noResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }
}

/* ========================================================
   RESERVATION FORMS & MODAL CONFIRMATION
   ======================================================== */
function initReservationForm() {
  const forms = document.querySelectorAll('.reservation-form');
  const todayStr = new Date().toISOString().split('T')[0];
  
  // Set min date and default value for all date inputs
  document.querySelectorAll('input[type="date"]').forEach(dateInput => {
    dateInput.min = todayStr;
    if (!dateInput.value) {
      dateInput.value = todayStr;
    }
  });

  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.querySelector('[name="customer_name"]')?.value || 'Valued Guest';
      const phone = form.querySelector('[name="customer_phone"]')?.value || '';
      const guests = form.querySelector('[name="guests"]')?.value || '2';
      const date = form.querySelector('[name="reservation_date"]')?.value || todayStr;
      const time = form.querySelector('[name="reservation_time"]')?.value || 'Dinner';
      const seating = form.querySelector('[name="seating_preference"]')?.value || 'Traditional Floor Dera';

      const bookingRef = 'QFH-' + Math.floor(1000 + Math.random() * 9000);

      showReservationSuccessModal({
        name,
        phone,
        guests,
        date,
        time,
        seating,
        bookingRef
      });

      form.reset();
      const newDateInput = form.querySelector('input[type="date"]');
      if (newDateInput) newDateInput.value = todayStr;
    });
  });
}

function showReservationSuccessModal(data) {
  let modalOverlay = document.getElementById('reservationSuccessModal');
  if (!modalOverlay) {
    modalOverlay = document.createElement('div');
    modalOverlay.id = 'reservationSuccessModal';
    modalOverlay.className = 'modal-overlay';
    document.body.appendChild(modalOverlay);
  }

  modalOverlay.innerHTML = `
    <div class="modal-box text-center" style="text-align: center;">
      <button class="modal-close-btn" onclick="closeReservationModal()">&times;</button>
      <div class="modal-icon-badge">
        <i class="fa-solid fa-check"></i>
      </div>
      <h3 style="font-size: 1.8rem; margin-bottom: 0.5rem; color: var(--primary);">Reservation Confirmed!</h3>
      <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 1.5rem;">
        Khushamdeed! We look forward to welcoming you to Quetta Food House.
      </p>

      <div style="background: var(--bg-cream); border: 1px dashed var(--border-medium); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1.5rem; text-align: left;">
        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.9rem;">
          <strong style="color:var(--text-dark);">Booking Reference:</strong>
          <span style="color:var(--primary); font-weight:800; font-family:'Playfair Display', serif;">${data.bookingRef}</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.9rem;">
          <strong style="color:var(--text-dark);">Guest Name:</strong>
          <span>${data.name}</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.9rem;">
          <strong style="color:var(--text-dark);">Date & Time:</strong>
          <span>${data.date} at ${data.time}</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem; font-size:0.9rem;">
          <strong style="color:var(--text-dark);">Guests & Area:</strong>
          <span>${data.guests} Guests (${data.seating})</span>
        </div>
      </div>

      <div style="display: flex; gap: 0.8rem; justify-content: center; flex-wrap: wrap;">
        <a href="https://wa.me/923008392110?text=Assalam-o-Alaikum!%20I%20have%20booked%20table%20${data.bookingRef}%20for%20${data.guests}%20guests%20on%20${data.date}%20at%20${data.time}." target="_blank" class="btn btn-primary" style="background:#25D366; border-color:#25D366;">
          <i class="fa-brands fa-whatsapp"></i> Confirm on WhatsApp
        </a>
        <button class="btn btn-outline-primary" onclick="closeReservationModal()">Done</button>
      </div>
    </div>
  `;

  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeReservationModal() {
  const modalOverlay = document.getElementById('reservationSuccessModal');
  if (modalOverlay) {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/* ========================================================
   TOAST NOTIFICATION
   ======================================================== */
function showToast(message) {
  let toast = document.getElementById('qfhToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'qfhToast';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--primary-light);"></i> <span>${message}</span>`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/* ========================================================
   BACK TO TOP BUTTON
   ======================================================== */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Global window assignments for inline event handlers
window.updateCartQty = updateCartQty;
window.removeCartItem = removeCartItem;
window.closeReservationModal = closeReservationModal;

