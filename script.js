

let cart = []; 


const cartSidebar  = document.getElementById('cartSidebar');
const cartOverlay  = document.getElementById('cartOverlay');
const cartBadge    = document.getElementById('cartBadge');
const cartItems    = document.getElementById('cartItems');
const cartEmpty    = document.getElementById('cartEmpty');
const cartFooter   = document.getElementById('cartFooter');
const cartCount    = document.getElementById('cartCount');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartTax      = document.getElementById('cartTax');
const cartTotal    = document.getElementById('cartTotal');
const navbar       = document.getElementById('navbar');
const hamburger    = document.getElementById('hamburger');
const navLinks     = document.getElementById('navLinks');
const cartBtn      = document.getElementById('cartBtn');
const toast        = document.getElementById('toast');



/**
 * addToCart — called when user clicks "Add" on a food card
 * @param {string} name   — item name
 * @param {number} price  — item price in ₹
 * @param {string} image  — image URL for thumbnail
 */
function addToCart(name, price, image) {
  // Generate a simple unique ID from the name
  const id = name.toLowerCase().replace(/\s+/g, '-');

  // Check if item already exists in cart
  const existing = cart.find(item => item.id === id);

  if (existing) {
    // If already in cart, increase quantity
    existing.quantity += 1;
  } else {
    // Otherwise, add new item to cart array
    cart.push({ id, name, price, image, quantity: 1 });
  }

  // Update all cart UI elements
  updateCartUI();

  // Show a friendly toast notification
  showToast(`🛒 ${name} added to cart!`, 'success');

  // Animate the cart button to draw attention
  cartBtn.classList.add('pulse');
  setTimeout(() => cartBtn.classList.remove('pulse'), 400);
}

/**
 * removeFromCart — removes an item entirely from the cart
 * @param {string} id — item ID to remove
 */
function removeFromCart(id) {
  // Filter out the item with the matching ID
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
  showToast('Item removed from cart', 'error');
}

/**
 * changeQuantity — increase or decrease an item's quantity
 * @param {string} id     — item ID
 * @param {number} delta  — +1 to increase, -1 to decrease
 */
function changeQuantity(id, delta) {
  const item = cart.find(item => item.id === id);
  if (!item) return;

  item.quantity += delta;

  // If quantity drops to 0 or below, remove the item
  if (item.quantity <= 0) {
    removeFromCart(id);
    return;
  }

  updateCartUI();
}

/**
 * clearCart — empties the entire cart
 */
function clearCart() {
  cart = [];
  updateCartUI();
  showToast('Cart cleared!');
}

/* ----------------------------------------------------------------
   updateCartUI — re-renders the entire cart UI from the cart array
   Called after every cart modification
   ---------------------------------------------------------------- */
function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal   = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax        = Math.round(subtotal * 0.05); // 5% GST
  const total      = subtotal + tax;

  /* --- Update badge count on cart button --- */
  cartBadge.textContent = totalItems;
  if (totalItems > 0) {
    cartBadge.classList.add('show');
  } else {
    cartBadge.classList.remove('show');
  }

  /* --- Update cart item count text --- */
  cartCount.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;

  /* --- Render cart items list --- */
  if (cart.length === 0) {
    // Show empty state, hide footer totals
    cartEmpty.style.display = 'block';
    cartFooter.style.display = 'none';
    cartItems.innerHTML = '';
    cartItems.appendChild(cartEmpty);
  } else {
    // Hide empty state, show footer totals
    cartEmpty.style.display = 'none';
    cartFooter.style.display = 'flex';

    // Build HTML for each cart item
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item" id="cart-item-${item.id}">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/56x56?text=🍽'"/>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeQuantity('${item.id}', -1)" aria-label="Decrease quantity">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn" onclick="changeQuantity('${item.id}', 1)" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove-btn" onclick="removeFromCart('${item.id}')" aria-label="Remove item">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    `).join('');
  }

  /* --- Update price totals --- */
  cartSubtotal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  cartTax.textContent      = `₹${tax.toLocaleString('en-IN')}`;
  cartTotal.textContent    = `₹${total.toLocaleString('en-IN')}`;
}


function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden'; // Prevent background scroll
}

/** closeCart — slides out the cart sidebar */
function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = ''; // Restore scroll
}

/** Toggle on cart button click */
cartBtn.addEventListener('click', () => {
  if (cartSidebar.classList.contains('open')) {
    closeCart();
  } else {
    openCart();
  }
});

/* ================================================================
   CHECKOUT SIMULATION
   ================================================================ */
function checkout() {
  if (cart.length === 0) {
    showToast('Your cart is empty!', 'error');
    return;
  }

  // Simulate a checkout confirmation
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  showToast(`🎉 Order placed! Total: ₹${total.toLocaleString('en-IN')}`, 'success');

  // Clear the cart and close after a short delay
  setTimeout(() => {
    clearCart();
    closeCart();
  }, 1800);
}

/* ================================================================
   TOAST NOTIFICATION
   ================================================================ */

/**
 * showToast — shows a brief notification at the bottom
 * @param {string} message — text to display
 * @param {string} type    — 'success' | 'error' | '' (default dark)
 */
function showToast(message, type = '') {
  toast.textContent = message;
  toast.className = `toast ${type}`;         // Reset classes
  toast.classList.add('show');               // Make visible

  // Auto-hide after 2.5 seconds
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

/* ================================================================
   NAVBAR — SCROLL BEHAVIOUR
   Adds .scrolled class when page is scrolled past 50px
   ================================================================ */
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Highlight active nav link based on scroll position
  highlightActiveNav();
});

/* ================================================================
   MOBILE HAMBURGER MENU TOGGLE
   ================================================================ */
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

// Close mobile menu when a nav link is clicked
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});


const filterTabs = document.querySelectorAll('.filter-tab');
const foodCards  = document.querySelectorAll('.food-card');

filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // Update active tab styling
    filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const filter = tab.dataset.filter; // e.g. 'snacks', 'mains', 'all'

    // Show/hide cards based on their category
    foodCards.forEach((card, index) => {
      const category = card.dataset.category;

      if (filter === 'all' || category === filter) {
        // Show card with staggered animation
        card.style.display = 'block';
        card.style.animationDelay = `${index * 0.05}s`;
        card.style.animation = 'none';
        // Force reflow to restart animation
        void card.offsetWidth;
        card.style.animation = '';
      } else {
        // Hide card
        card.style.display = 'none';
      }
    });
  });
});

/* ================================================================
   WISHLIST / HEART BUTTON TOGGLE
   ================================================================ */
document.querySelectorAll('.wishlist-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // Toggle liked state
    btn.classList.toggle('liked');

    // Toggle between empty heart and solid heart icon
    const icon = btn.querySelector('i');
    if (btn.classList.contains('liked')) {
      icon.classList.remove('far');
      icon.classList.add('fas');
      showToast('❤️ Added to wishlist!');
    } else {
      icon.classList.remove('fas');
      icon.classList.add('far');
      showToast('Removed from wishlist');
    }
  });
});

/* ================================================================
   ACTIVE NAV LINK HIGHLIGHTING
   Tracks scroll position and highlights the current section
   ================================================================ */
function highlightActiveNav() {
  // All sections with IDs to track
  const sections = document.querySelectorAll('section[id], footer[id]');
  const links    = document.querySelectorAll('.nav-link');
  const scrollY  = window.scrollY + 100; // Offset for navbar height

  sections.forEach(section => {
    const top    = section.offsetTop;
    const bottom = top + section.offsetHeight;
    const id     = section.getAttribute('id');

    if (scrollY >= top && scrollY < bottom) {
      // Remove active from all links
      links.forEach(l => l.classList.remove('active'));
      // Add active to matching link
      const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
      if (activeLink) activeLink.classList.add('active');
    }
  });
}

/* ================================================================
   NEWSLETTER SUBSCRIPTION (Frontend simulation)
   ================================================================ */
function subscribeNewsletter() {
  const input = document.getElementById('newsletterInput');
  const msg   = document.getElementById('newsletterMsg');
  const email = input.value.trim();

  // Basic email validation using regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {
    msg.textContent = '⚠️ Please enter your email.';
    msg.style.color = '#FF4E1A';
    return;
  }
  if (!emailRegex.test(email)) {
    msg.textContent = '⚠️ Please enter a valid email address.';
    msg.style.color = '#FF4E1A';
    return;
  }

  // Simulate success
  msg.textContent = '✅ You\'re subscribed! 10% off your next order.';
  msg.style.color = '#1DB954';
  input.value = '';

  // Clear message after 4 seconds
  setTimeout(() => { msg.textContent = ''; }, 4000);
}


const observerOptions = {
  threshold: 0.12,      // Trigger when 12% of element is visible
  rootMargin: '0px 0px -50px 0px'
};

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      // Stop observing once revealed
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

// Apply initial hidden state and observe elements
function initScrollReveal() {
  // Animate food cards with stagger
  document.querySelectorAll('.food-card').forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`;
    revealObserver.observe(card);
  });

  // Animate review cards
  document.querySelectorAll('.review-card').forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = `opacity 0.5s ease ${i * 0.15}s, transform 0.5s ease ${i * 0.15}s`;
    revealObserver.observe(card);
  });

  // Animate special cards
  document.querySelectorAll('.special-card').forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s`;
    revealObserver.observe(card);
  });
}


document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart();
    if  (navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
      hamburger.classList.remove('open');
    }
  }
});


document.addEventListener('DOMContentLoaded', () => {

  updateCartUI();

  initScrollReveal();

                              highlightActiveNav();
 
  console.log('🍽️ Foodie\'s Hub loaded successfully!');
});