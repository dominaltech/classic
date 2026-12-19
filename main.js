// CLASSIC COLLECTION SOLAPUR STOREFRONT CORE JAVASCRIPT SYSTEM

(function() {
  'use strict';

  // 1. EMBEDDED SUPABASE CREDENTIALS DIRECTLY IN JS
  const SUPABASE_URL = "https://mizbiarhnxzrpfuodqnj.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pemJpYXJobnh6cnBmdW9kcW5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0OTg3NTYsImV4cCI6MjEwNDA3NDc1Nn0.plMkDTZJ7wy2D6yLWtRmJU_gvJ9z-zZYXumbOlWHCrU";

  window.UR_CONFIG = window.UR_CONFIG || {};
  window.UR_CONFIG.SUPABASE_URL = SUPABASE_URL;
  window.UR_CONFIG.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;
  window.UR_CONFIG.BRAND_NAME = "Classic Collection Solapur";
  window.CLASSIC_CONFIG = window.UR_CONFIG;

  // Global Store Delivery & Shipping Defaults (Hydrated from cache or Supabase)
  const cachedSettings = localStorage.getItem('classic_store_settings');
  if (cachedSettings) {
    try {
      const parsed = JSON.parse(cachedSettings);
      window.UR_CONFIG.DELIVERY_FEE = parsed.delivery_fee !== undefined ? parseFloat(parsed.delivery_fee) : 60;
      window.UR_CONFIG.FREE_SHIPPING_ABOVE = parsed.free_shipping_above !== undefined ? parseFloat(parsed.free_shipping_above) : 999;
    } catch(e) {
      window.UR_CONFIG.DELIVERY_FEE = 60;
      window.UR_CONFIG.FREE_SHIPPING_ABOVE = 999;
    }
  } else {
    window.UR_CONFIG.DELIVERY_FEE = 60;
    window.UR_CONFIG.FREE_SHIPPING_ABOVE = 999;
  }

  // Global client reference
  window.urSupabase = null;

  async function fetchStoreSettings() {
    const client = window.urSupabase || createSupabaseClient();
    if (!client) return;
    try {
      const { data, error } = await client
        .from('store_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (data) {
        if (data.delivery_fee !== undefined) window.UR_CONFIG.DELIVERY_FEE = parseFloat(data.delivery_fee);
        if (data.free_shipping_above !== undefined) window.UR_CONFIG.FREE_SHIPPING_ABOVE = parseFloat(data.free_shipping_above);
        localStorage.setItem('classic_store_settings', JSON.stringify(data));
      }
    } catch(e) {
      console.log('Store settings fetch bypass:', e);
    }
  }

  function createSupabaseClient() {
    if (window.urSupabase) return window.urSupabase;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      try {
        window.urSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('Storefront Supabase initialized successfully');
        fetchStoreSettings();
        return window.urSupabase;
      } catch (e) {
        console.error('Error creating Supabase client:', e);
      }
    }
    return null;
  }

  // Synchronous attempt; only run async retry loop if CDN script has not evaluated yet
  if (!createSupabaseClient()) {
    let retryCount = 0;
    const initInterval = setInterval(function() {
      if (createSupabaseClient() || retryCount > 20) {
        clearInterval(initInterval);
        fetchStoreSettings();
        document.dispatchEvent(new CustomEvent('urSupabaseReady'));
      }
      retryCount++;
    }, 100);
  }

  // 2. GLOBAL DRAWER CONTROLS FOR MOBILE MENU & TASKBAR (Parse-time global attachment)
  window.openCatDrawer = function() {
    let overlay = document.getElementById('hamburgerOverlay') || document.getElementById('catOverlay') || document.querySelector('.hamburger-overlay') || document.querySelector('.drawer-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'hamburger-overlay';
      overlay.id = 'hamburgerOverlay';
      overlay.innerHTML = `
        <div class="hamburger-drawer">
          <div class="ham-head">
            <img src="images/logo.png" alt="Classic Collection" style="height:34px;width:auto;object-fit:contain;" />
            <button class="ham-close" id="hamCloseBtn" onclick="closeCatDrawer()"><svg viewBox="0 0 24 24" style="width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>
          <div class="ham-body">
            <a href="index.html" class="ham-link">Home</a>
            <a href="shop.html" class="ham-link">All Products Catalog</a>
            <div class="ham-cat-title">Categories</div>
            <div class="ham-sublinks">
              <a href="plan-tshirt.html">Plan T-shirt</a>
              <a href="printing-tshirt.html">Printing T-shirt</a>
              <a href="oversize.html">Oversize</a>
              <a href="hoodies.html">Hoodies</a>
              <a href="pants.html">Pants</a>
              <a href="baggy.html">Baggy</a>
              <!-- <a href="women.html">Women</a> -->
            </div>
            <div class="ham-divider" style="height:1px;background:var(--border);margin:16px 0;"></div>
            <a href="my-orders.html" class="ham-link">My Orders</a>
            <a href="cart.html" class="ham-link">My Shopping Bag</a>
            <a href="about.html" class="ham-link">About Us</a>
            <a href="policy.html" class="ham-link">Policy</a>
            <a href="contact.html" class="ham-link">Contact Us</a>
            <a href="signin.html" class="ham-link">Account / Sign In</a>
          </div>
        </div>
      `;
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) window.closeCatDrawer();
      });
      document.body.appendChild(overlay);
    }
    setTimeout(function() {
      overlay.classList.add('active');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }, 10);
  };

  window.closeCatDrawer = function(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.classList.contains('hamburger-overlay') && !e.target.classList.contains('drawer-overlay') && !e.target.classList.contains('ham-close')) {
      return;
    }
    let overlays = document.querySelectorAll('#hamburgerOverlay, #catOverlay, .hamburger-overlay, .drawer-overlay');
    overlays.forEach(overlay => {
      overlay.classList.remove('active');
      overlay.classList.remove('open');
    });
    document.body.style.overflow = '';
  };

  // 3. SHOPPING CART STATE MANAGEMENT
  window.UR_CART = {
    get: function() {
      try {
        return JSON.parse(localStorage.getItem('classic_cart')) || [];
      } catch (e) {
        return [];
      }
    },
    set: function(items) {
      localStorage.setItem('classic_cart', JSON.stringify(items));
      this.updateBadge();
    },
    add: function(item) {
      let cart = this.get();
      const itemColor = item.color || '';
      let existingIndex = cart.findIndex(
        i => i.id === item.id && i.size === item.size && (i.color || '') === itemColor
      );
      if (existingIndex > -1) {
        cart[existingIndex].quantity += (item.quantity || 1);
        cart[existingIndex].price = parseFloat(item.price);
        if (item.image) cart[existingIndex].image = item.image;
        if (item.colorHex) cart[existingIndex].colorHex = item.colorHex;
      } else {
        cart.push({
          id: item.id,
          name: item.name,
          price: parseFloat(item.price),
          image: item.image,
          size: item.size || 'Standard Cut',
          color: itemColor,
          colorHex: item.colorHex || '',
          quantity: item.quantity || 1
        });
      }
      this.set(cart);
      window.UR_TOAST('Added to cart!');
    },
    remove: function(id, size, color = '') {
      const targetColor = color || '';
      let cart = this.get().filter(i => !(i.id === id && i.size === size && (i.color || '') === targetColor));
      this.set(cart);
    },
    updateQty: function(id, size, delta, color = '') {
      const targetColor = color || '';
      let cart = this.get();
      let item = cart.find(i => i.id === id && i.size === size && (i.color || '') === targetColor);
      if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
          cart = cart.filter(i => !(i.id === id && i.size === size && (i.color || '') === targetColor));
        }
      }
      this.set(cart);
    },
    calculateTotals: function() {
      let cart = this.get();
      let subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price || 0) * parseInt(item.quantity || 1)), 0);
      let isOnlyTestProduct = cart.length > 0 && cart.every(item => item.name && (item.name.includes('Test Product') || item.name.includes('1 Rupee') || item.name.includes('₹1')));
      
      let deliveryFee = (window.UR_CONFIG && window.UR_CONFIG.DELIVERY_FEE !== undefined) ? window.UR_CONFIG.DELIVERY_FEE : 60;
      let freeThreshold = (window.UR_CONFIG && window.UR_CONFIG.FREE_SHIPPING_ABOVE !== undefined) ? window.UR_CONFIG.FREE_SHIPPING_ABOVE : 999;

      let isFreeShipping = isOnlyTestProduct || (freeThreshold > 0 && subtotal >= freeThreshold);
      let shippingFee = isFreeShipping ? 0 : (subtotal > 0 ? deliveryFee : 0);

      // Dynamic Coupon discount calculation
      let coupon = window.UR_COUPON ? window.UR_COUPON.get() : null;
      let discount = 0;
      let discountType = null;
      let discountValue = 0;
      let couponCode = null;

      if (coupon && subtotal > 0) {
        const minOrder = parseFloat(coupon.min_order_value || 0);
        if (subtotal >= minOrder) {
          couponCode = coupon.code;
          discountType = coupon.discount_type || 'PERCENTAGE';
          discountValue = parseFloat(coupon.discount_value || 0);

          if (discountType === 'PERCENTAGE') {
            discount = (subtotal * (discountValue / 100));
            if (coupon.max_discount && discount > parseFloat(coupon.max_discount)) {
              discount = parseFloat(coupon.max_discount);
            }
          } else {
            // Flat amount discount
            discount = Math.min(subtotal, discountValue);
          }
          discount = Math.round(discount * 100) / 100;
        }
      }

      let total = Math.max(0, subtotal - discount + shippingFee);
      return { 
        subtotal, 
        discount, 
        discountType,
        discountValue, 
        couponCode, 
        coupon, 
        shippingFee, 
        total, 
        isOnlyTestProduct, 
        deliveryFee, 
        freeThreshold, 
        isFreeShipping 
      };
    },
    updateBadge: function() {
      let cart = this.get();
      let count = cart.reduce((sum, item) => sum + item.quantity, 0);
      document.querySelectorAll('.cart-count-badge').forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'flex' : 'none';
      });
    }
  };

  // 3.5 DYNAMIC STORE COUPON & EVENT BANNER ENGINE
  window.UR_COUPON = {
    get: function() {
      try {
        const raw = localStorage.getItem('ur_applied_coupon');
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },
    set: function(couponObj) {
      if (couponObj) {
        localStorage.setItem('ur_applied_coupon', JSON.stringify(couponObj));
      } else {
        localStorage.removeItem('ur_applied_coupon');
      }
    },
    fetchActiveCoupons: async function() {
      const client = window.urSupabase || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(window.UR_CONFIG.SUPABASE_URL, window.UR_CONFIG.SUPABASE_ANON_KEY) : null);
      if (!client) return [];
      try {
        const { data, error } = await client
          .from('coupons')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });
        return data || [];
      } catch (err) {
        return [];
      }
    },
    fetchHomeBannerCoupon: async function() {
      const client = window.urSupabase || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(window.UR_CONFIG.SUPABASE_URL, window.UR_CONFIG.SUPABASE_ANON_KEY) : null);
      if (!client) return null;
      try {
        const { data, error } = await client
          .from('coupons')
          .select('*')
          .eq('is_active', true)
          .eq('show_home_banner', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        return data || null;
      } catch (err) {
        return null;
      }
    },
    fetchProductBannerCoupon: async function() {
      const client = window.urSupabase || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(window.UR_CONFIG.SUPABASE_URL, window.UR_CONFIG.SUPABASE_ANON_KEY) : null);
      if (!client) return null;
      try {
        const { data, error } = await client
          .from('coupons')
          .select('*')
          .eq('is_active', true)
          .eq('show_product_banner', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        return data || null;
      } catch (err) {
        return null;
      }
    },
    apply: async function(code) {
      const clean = (code || '').trim().toUpperCase();
      if (!clean) {
        if (typeof window.UR_TOAST === 'function') window.UR_TOAST('Please enter a coupon code');
        return { success: false, message: 'Please enter a coupon code' };
      }

      const client = window.urSupabase || (window.supabase && typeof window.supabase.createClient === 'function' ? window.supabase.createClient(window.UR_CONFIG.SUPABASE_URL, window.UR_CONFIG.SUPABASE_ANON_KEY) : null);
      
      let couponData = null;
      if (client) {
        try {
          const { data, error } = await client
            .from('coupons')
            .select('*')
            .eq('code', clean)
            .eq('is_active', true)
            .maybeSingle();
          if (data) couponData = data;
        } catch (e) {}
      }

      // Fallback defaults
      if (!couponData && (clean === 'URBAN5' || clean === 'RAKHI5')) {
        couponData = {
          code: clean,
          title: 'Special Discount',
          discount_type: 'PERCENTAGE',
          discount_value: 5,
          min_order_value: 0
        };
      }

      if (couponData) {
        const couponObj = {
          code: couponData.code,
          title: couponData.title,
          discount_type: couponData.discount_type || 'PERCENTAGE',
          discount_value: parseFloat(couponData.discount_value || 0),
          min_order_value: parseFloat(couponData.min_order_value || 0),
          max_discount: couponData.max_discount ? parseFloat(couponData.max_discount) : null
        };
        this.set(couponObj);
        const desc = couponObj.discount_type === 'PERCENTAGE' ? `${couponObj.discount_value}% OFF` : `₹${couponObj.discount_value} OFF`;
        if (typeof window.UR_TOAST === 'function') {
          window.UR_TOAST(`Coupon ${couponObj.code} applied! (${desc})`);
        }
        return { success: true, coupon: couponObj };
      } else {
        if (typeof window.UR_TOAST === 'function') {
          window.UR_TOAST('Invalid or expired coupon code.');
        }
        return { success: false, message: 'Invalid or expired coupon code' };
      }
    },
    toggle: async function(code) {
      const current = this.get();
      if (current && current.code === (code || '').toUpperCase()) {
        this.remove();
        return false;
      } else {
        const res = await this.apply(code);
        return res.success;
      }
    },
    remove: function() {
      this.set(null);
      if (typeof window.UR_TOAST === 'function') {
        window.UR_TOAST('Coupon removed.');
      }
    },
    isApplied: function(code) {
      const current = this.get();
      return !!(current && current.code === (code || '').toUpperCase());
    }
  };

  // 4. TOAST NOTIFICATION UTILITY
  window.UR_TOAST = function(message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    let toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  };

  // 5. ANIMATIONS & OVERLAY EVENT LISTENERS
  function initAnimations() {
    const fadeEls = document.querySelectorAll('.fade-up');
    fadeEls.forEach(el => el.classList.add('visible'));
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      }, { threshold: 0.05 });
      fadeEls.forEach(el => obs.observe(el));
    }
  }

  // 2b. GLOBAL SEARCH OVERLAY CONTROLS
  window.openSearchOverlay = function() {
    let overlay = document.getElementById('searchOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'search-overlay';
      overlay.id = 'searchOverlay';
      overlay.innerHTML = `
        <button class="search-overlay-close" aria-label="Close search" onclick="closeSearchOverlay()">
          <svg viewBox="0 0 24 24" style="width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <div class="search-box">
          <svg viewBox="0 0 24 24" style="width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="search" class="search-input" placeholder="Search for products…" autocomplete="off" />
        </div>
        <div class="search-label">Top Searches</div>
        <div class="search-tags">
          <a href="plan-tshirt.html" class="search-tag">Plain Tees</a>
          <a href="printing-tshirt.html" class="search-tag">Graphic Tees</a>
          <a href="oversize.html" class="search-tag">Oversize Tees</a>
          <a href="baggy.html" class="search-tag">Baggy Jeans</a>
          <a href="pants.html" class="search-tag">Linen Pants</a>
          <a href="hoodies.html" class="search-tag">Hoodies</a>
        </div>
      `;
      document.body.appendChild(overlay);
    }
    setTimeout(function() {
      overlay.classList.add('active');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      const input = overlay.querySelector('.search-input');
      if (input) input.focus();
    }, 10);
  };

  window.closeSearchOverlay = function() {
    let overlay = document.getElementById('searchOverlay');
    if (overlay) {
      overlay.classList.remove('active');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  function initOverlayListeners() {
    document.querySelectorAll('.js-search-open').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.openSearchOverlay();
      });
    });
    document.querySelectorAll('.search-overlay-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.closeSearchOverlay();
      });
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && e.target && e.target.classList.contains('search-input')) {
        e.preventDefault();
        const val = e.target.value.trim();
        if (val) {
          window.closeSearchOverlay();
          window.location.href = `shop.html?search=${encodeURIComponent(val)}`;
        }
      }
      if (e.key === 'Escape') {
        window.closeSearchOverlay();
        window.closeCatDrawer();
      }
    });

    document.querySelectorAll('.js-hamburger-open').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.openCatDrawer();
      });
    });
    const hamClose = document.getElementById('hamCloseBtn');
    if (hamClose) {
      hamClose.addEventListener('click', () => {
        window.closeCatDrawer();
      });
    }
    const hamOverlay = document.getElementById('hamburgerOverlay') || document.getElementById('catOverlay');
    if (hamOverlay) {
      hamOverlay.addEventListener('click', (e) => {
        if (e.target === hamOverlay) window.closeCatDrawer();
      });
    }
  }

    // 7. DYNAMIC CATEGORY NAVIGATION LOADER WITH SMART SESSION CACHING
    window.fetchStoreCategories = async function(forceRefresh = false) {
      const cacheKey = 'ur_cached_categories';
      const cacheTimeKey = 'ur_cached_categories_time';
      const now = Date.now();

      if (!forceRefresh) {
        const cached = sessionStorage.getItem(cacheKey);
        const cachedTime = sessionStorage.getItem(cacheTimeKey);
        if (cached && cachedTime && (now - parseInt(cachedTime, 10)) < 5000) {
          try {
            return JSON.parse(cached);
          } catch(e) {}
        }
      }

      const client = window.urSupabase || createSupabaseClient();
      if (!client) return [];
      try {
        const { data, error } = await client
          .from('categories')
          .select('id, name, slug, display_order, banner_url, image_url, is_active')
          .eq('is_active', true)
          .order('display_order', { ascending: true });

        if (data && data.length > 0) {
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify(data));
            sessionStorage.setItem(cacheTimeKey, now.toString());
          } catch(e) {}
        }
        return data || [];
      } catch (err) {
        console.error('fetchStoreCategories error:', err);
        return [];
      }
    };

    async function initDynamicCategoriesNav() {
      const categories = await window.fetchStoreCategories();
      if (!categories || categories.length === 0) return;

      // Update Desktop Nav Links
      const navLinksContainer = document.querySelector('.site-header .nav-links');
      if (navLinksContainer) {
        let html = '<div class="nav-item"><a href="shop.html" class="nav-link">Shop All</a></div>';
        categories.forEach(cat => {
          // Omit Women & Test categories from top bar & menu
          if (cat.slug === 'women' || (cat.name && cat.name.toLowerCase() === 'women')) {
            html += `\n          <!-- <div class="nav-item"><a href="women.html" class="nav-link">Women</a></div> -->`;
            return;
          }
          if (cat.slug === 'test-items' || (cat.name && cat.name.toLowerCase().includes('test'))) {
            return;
          }

          // Map known slugs to specific static files or shop.html?category=slug
          let targetUrl = `shop.html?category=${encodeURIComponent(cat.slug || cat.id)}`;
          if (cat.slug === 'oversize' || cat.slug === 'oversized') targetUrl = 'oversize.html';
          else if (cat.slug === 'baggy') targetUrl = 'baggy.html';
          else if (cat.slug === 'hoodies') targetUrl = 'hoodies.html';
          else if (cat.slug === 'pants' || cat.slug === 'linen-pants') targetUrl = 'pants.html';
          else if (cat.slug === 'plan-tshirt' || cat.slug === 'plain-t-shirts') targetUrl = 'plan-tshirt.html';
          else if (cat.slug === 'printing-tshirt' || cat.slug === 'printed-t-shirts') targetUrl = 'printing-tshirt.html';

          html += `<div class="nav-item"><a href="${targetUrl}" class="nav-link">${cat.name}</a></div>`;
        });
        navLinksContainer.innerHTML = html;
      }

      // Update Mobile Drawer Sublinks
      const hamSublinks = document.querySelector('.hamburger-drawer .ham-sublinks');
      if (hamSublinks) {
        let subHtml = '';
        categories.forEach(cat => {
          // Omit Women & Test categories from drawer
          if (cat.slug === 'women' || (cat.name && cat.name.toLowerCase() === 'women')) {
            subHtml += `\n              <!-- <a href="women.html">Women</a> -->`;
            return;
          }
          if (cat.slug === 'test-items' || (cat.name && cat.name.toLowerCase().includes('test'))) {
            return;
          }

          let targetUrl = `shop.html?category=${encodeURIComponent(cat.slug || cat.id)}`;
          if (cat.slug === 'oversize' || cat.slug === 'oversized') targetUrl = 'oversize.html';
          else if (cat.slug === 'baggy') targetUrl = 'baggy.html';
          else if (cat.slug === 'hoodies') targetUrl = 'hoodies.html';
          else if (cat.slug === 'pants' || cat.slug === 'linen-pants') targetUrl = 'pants.html';
          else if (cat.slug === 'plan-tshirt' || cat.slug === 'plain-t-shirts') targetUrl = 'plan-tshirt.html';
          else if (cat.slug === 'printing-tshirt' || cat.slug === 'printed-t-shirts') targetUrl = 'printing-tshirt.html';

          subHtml += `<a href="${targetUrl}">${cat.name}</a>`;
        });
        hamSublinks.innerHTML = subHtml;
      }
    }

    // 8. SHARED PRODUCT CARD RENDERER & COLOR-DOT PHOTO SWITCHER
    function escHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function normalizeColors(product, rawColorsOverride) {
      const src = Array.isArray(rawColorsOverride)
        ? rawColorsOverride
        : (product && Array.isArray(product.product_colors) ? product.product_colors : []);
      const valid = [...src]
        .filter(c => c && c.image_url)
        .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

      const mainImg = product && product.main_image ? String(product.main_image).trim() : '';
      const isRealCover = mainImg && !/images\/logo\.(png|jpg|jpeg)$/i.test(mainImg);
      if (valid.length > 0 && isRealCover) {
        const alreadyInColors = valid.some(c => String(c.image_url).trim() === mainImg);
        if (!alreadyInColors) {
          return [
            {
              id: '__cover__',
              color_name: 'Default',
              color_hex: '#20110A',
              image_url: mainImg,
              is_default: true,
              is_in_stock: true,
              isCover: true
            },
            ...valid.map(c => ({ ...c, is_default: false }))
          ];
        }
      }
      return valid;
    }

    function resolveSingleVariantPrice(product) {
      const variants = Array.isArray(product && product.product_variants) ? product.product_variants : [];
      if (variants.length !== 1) {
        return { displayPrice: product ? product.price : 0, singleSizeLabel: null };
      }
      const v = variants[0];
      let resolved = (v.price_override !== null && v.price_override !== undefined && v.price_override !== '')
        ? parseFloat(v.price_override)
        : NaN;
      if (isNaN(resolved)) {
        const m = String(v.size || '').match(/(\d+(?:\.\d+)?)/);
        const meters = m ? parseFloat(m[1]) : null;
        if (meters && meters > 0 && product && product.price) {
          resolved = Math.round(parseFloat(product.price) * meters * 100) / 100;
        } else {
          resolved = product ? parseFloat(product.price) : 0;
        }
      }
      return { displayPrice: resolved, singleSizeLabel: v.size || null };
    }

    window.UR_PRODUCT_CARD = {
      normalizeColors,
      resolveSingleVariantPrice,
      groupProducts: function(products) {
        const list = Array.isArray(products) ? products : [];
        const result = [];
        const seenGroups = {};
        list.forEach(p => {
          if (!p) return;
          const gid = p.group_id ? String(p.group_id).trim() : '';
          if (!gid) {
            result.push(p);
            return;
          }
          if (!seenGroups[gid]) {
            const rep = { ...p, __groupSiblings: [p] };
            seenGroups[gid] = rep;
            result.push(rep);
          } else {
            seenGroups[gid].__groupSiblings.push(p);
          }
        });
        return result;
      },
      render: function(p, options = {}) {
        const groupSiblings = Array.isArray(p.__groupSiblings) ? p.__groupSiblings.filter(s => s && s.main_image) : [];
        const hasGroup = groupSiblings.length > 1;
        const colors = hasGroup ? [] : normalizeColors(p);
        const defaultColor = colors.find(c => c.is_default) || colors[0] || null;
        const initialImg = hasGroup
          ? (p.main_image || groupSiblings[0].main_image || 'images/logo.png')
          : ((defaultColor && defaultColor.image_url) || p.main_image || 'images/logo.png');
        const initialColorParam = (!hasGroup && defaultColor && !defaultColor.isCover && defaultColor.color_name)
          ? `&color=${encodeURIComponent(defaultColor.color_name)}`
          : '';
        const productHref = `product.html?id=${encodeURIComponent(p.id)}${initialColorParam}`;
        const categoryLabel = options.categoryLabel
          || (p.categories && p.categories.name ? p.categories.name : 'CLASSIC COLLECTION SOLAPUR');
        const displayTitle = hasGroup ? (p.group_name || p.name) : p.name;
        const { displayPrice } = resolveSingleVariantPrice(p);
        const mrpNum = p.mrp ? parseFloat(p.mrp) : 0;
        const priceNum = parseFloat(displayPrice) || 0;
        const hasDiscount = mrpNum > priceNum && mrpNum > 0;

        // Exact-image square thumbnail boxes for Linked Product Color Groups
        const groupThumbsHtml = hasGroup ? `
          <div class="prod-group-thumbs" role="group" aria-label="Available colors for ${escHtml(displayTitle)}">
            ${groupSiblings.slice(0, 8).map((s, idx) => {
              const sLabel = s.color_label || s.name || `Option ${idx + 1}`;
              const sPriceRes = resolveSingleVariantPrice(s);
              return `
                <button
                  type="button"
                  class="prod-group-thumb-btn${s.id === p.id ? ' active' : ''}"
                  data-target-product-id="${escHtml(s.id)}"
                  data-image-url="${escHtml(s.main_image || 'images/logo.png')}"
                  data-label="${escHtml(sLabel)}"
                  data-price="${escHtml(sPriceRes.displayPrice)}"
                  data-mrp="${escHtml(s.mrp || '')}"
                  title="${escHtml(sLabel)}"
                  aria-label="Preview ${escHtml(sLabel)}"
                >
                  <img src="${escHtml(s.main_image || 'images/logo.png')}" alt="${escHtml(sLabel)}" loading="lazy" decoding="async">
                </button>
              `;
            }).join('')}
            ${groupSiblings.length > 8 ? `<a href="${productHref}" class="prod-group-more js-product-link">+${groupSiblings.length - 8}</a>` : ''}
          </div>
        ` : '';

        // Existing single-product color dots (only when not a linked product group)
        const dotsHtml = (!hasGroup && colors.length > 0) ? `
          <div class="prod-color-dots" role="group" aria-label="Available colors for ${escHtml(p.name)}">
            ${colors.map((c, idx) => {
              const isActive = defaultColor ? (c.id ? c.id === defaultColor.id : idx === 0) : idx === 0;
              const stockNote = c.is_in_stock === false ? ' (Out of stock)' : '';
              return `
                <button
                  type="button"
                  class="prod-color-dot${isActive ? ' active' : ''}${c.is_in_stock === false ? ' out-of-stock' : ''}"
                  data-product-id="${escHtml(p.id)}"
                  data-image-url="${escHtml(c.image_url)}"
                  data-color-name="${escHtml(c.color_name)}"
                  data-color-hex="${escHtml(c.color_hex || '#111111')}"
                  data-is-cover="${c.isCover ? '1' : '0'}"
                  style="background-color:${escHtml(c.color_hex || '#f4efe6')};"
                  title="${escHtml(c.isCover ? 'Cover / Default' : c.color_name)}${stockNote}"
                  aria-label="Show ${escHtml(c.isCover ? 'cover photo' : c.color_name + ' photo')}"
                >
                  <img src="${escHtml(c.image_url)}" alt="${escHtml(c.color_name)}" loading="lazy" decoding="async">
                </button>
              `;
            }).join('')}
            <span class="prod-active-color-label">${escHtml(defaultColor ? (defaultColor.isCover ? 'Cover' : defaultColor.color_name) : '')}</span>
          </div>
        ` : '';

        return `
          <div class="product-card" data-product-id="${escHtml(p.id)}">
            <div class="prod-image-wrap">
              ${p.is_new_arrival ? '<span class="prod-tag">NEW</span>' : ''}
              <a href="${productHref}" class="js-product-link">
                <img src="${escHtml(initialImg)}" class="prod-main-img" alt="${escHtml(displayTitle)}" loading="lazy" decoding="async">
              </a>
            </div>
            ${groupThumbsHtml || dotsHtml}
            <div class="prod-info">
              <div class="product-category" style="font-size:11px;color:var(--text-muted);font-weight:700;">${escHtml(categoryLabel)}${hasGroup ? ` · ${groupSiblings.length} COLORS` : ''}</div>
              <a href="${productHref}" class="prod-name js-product-link" style="font-weight:700;font-size:14px;margin:4px 0;">${escHtml(displayTitle)}</a>
              <div class="prod-price-row">
                <span class="prod-price">₹${displayPrice}</span>
                ${hasDiscount ? `<span class="prod-mrp">₹${p.mrp}</span>` : ''}
                ${hasDiscount ? `<span class="prod-off">${Math.round(((mrpNum - priceNum) / mrpNum) * 100)}% OFF</span>` : ''}
              </div>
            </div>
          </div>
        `;
      },

      fetchPublishedProducts: async function(client, opts = {}) {
        if (!client) return { data: [], error: null };
        const baseWithGroup = opts.includeCategories
          ? 'id, name, price, mrp, main_image, is_new_arrival, category_id, group_id, group_name, color_label, updated_at, categories(id, slug, name)'
          : 'id, name, price, mrp, main_image, is_new_arrival, category_id, group_id, group_name, color_label, updated_at';
        const baseLegacy = opts.includeCategories
          ? 'id, name, price, mrp, main_image, is_new_arrival, category_id, updated_at, categories(id, slug, name)'
          : 'id, name, price, mrp, main_image, is_new_arrival, category_id, updated_at';
        const colorSelect = 'product_colors(id, color_name, color_hex, image_url, is_default, is_in_stock, display_order)';
        const variantSelect = 'product_variants(size, price_override, is_in_stock, stock_quantity)';

        const shouldGroup = opts.groupProducts !== false;
        const fetchLimit = opts.limit ? (shouldGroup ? Math.max(opts.limit * 6, 60) : opts.limit) : null;

        const runQuery = async (fields) => {
          let q = client.from('products').select(fields).eq('status', 'published');
          if (opts.categoryId) q = q.eq('category_id', opts.categoryId);
          if (opts.orderByCreated !== false) q = q.order('created_at', { ascending: false });
          if (fetchLimit) q = q.limit(fetchLimit);
          return await q;
        };

        const fieldCandidates = [
          `${baseWithGroup}, ${colorSelect}, ${variantSelect}`,
          `${baseWithGroup}, ${variantSelect}`,
          `${baseWithGroup}, ${colorSelect}`,
          baseWithGroup,
          `${baseLegacy}, ${colorSelect}, ${variantSelect}`,
          `${baseLegacy}, ${variantSelect}`,
          `${baseLegacy}, ${colorSelect}`,
          baseLegacy
        ];

        let res = { data: [], error: null };
        for (let i = 0; i < fieldCandidates.length; i++) {
          res = await runQuery(fieldCandidates[i]);
          if (!res.error) break;
        }
        let rows = res.data || [];
        if (shouldGroup) {
          rows = this.groupProducts(rows);
        }
        if (opts.limit && rows.length > opts.limit) {
          rows = rows.slice(0, opts.limit);
        }
        return { data: rows, error: res.error };
      },

      fetchProductColors: async function(client, productId) {
        if (!client || !productId) return [];
        try {
          const { data, error } = await client
            .from('product_colors')
            .select('id, color_name, color_hex, image_url, is_default, is_in_stock, display_order')
            .eq('product_id', productId)
            .order('display_order', { ascending: true });
          if (error || !Array.isArray(data)) return [];
          return data;
        } catch (e) {
          return [];
        }
      }
    };

    // Global delegated handler for clicking color dots & group image thumbnails on cards
    document.addEventListener('click', function(e) {
      const grpBtn = e.target && e.target.closest ? e.target.closest('.prod-group-thumb-btn') : null;
      if (grpBtn) {
        e.preventDefault();
        e.stopPropagation();

        const card = grpBtn.closest('.product-card');
        if (!card) return;

        const targetId = grpBtn.getAttribute('data-target-product-id');
        const newImgUrl = grpBtn.getAttribute('data-image-url');
        const newPrice = parseFloat(grpBtn.getAttribute('data-price'));
        const newMrp = parseFloat(grpBtn.getAttribute('data-mrp'));

        card.querySelectorAll('.prod-group-thumb-btn').forEach(b => b.classList.remove('active'));
        grpBtn.classList.add('active');

        const mainImg = card.querySelector('.prod-main-img') || card.querySelector('.prod-image-wrap img');
        if (mainImg && newImgUrl && mainImg.getAttribute('src') !== newImgUrl) {
          mainImg.classList.add('is-switching');
          mainImg.src = newImgUrl;
          setTimeout(() => mainImg.classList.remove('is-switching'), 160);
        }

        if (targetId) {
          const nextHref = `product.html?id=${encodeURIComponent(targetId)}`;
          card.querySelectorAll('a.js-product-link').forEach(link => {
            link.setAttribute('href', nextHref);
          });
        }

        if (!isNaN(newPrice)) {
          const priceEl = card.querySelector('.prod-price');
          if (priceEl) priceEl.textContent = `₹${newPrice}`;
          const mrpEl = card.querySelector('.prod-mrp');
          const offEl = card.querySelector('.prod-off');
          const hasDisc = !isNaN(newMrp) && newMrp > newPrice && newMrp > 0;
          if (mrpEl) {
            mrpEl.style.display = hasDisc ? 'inline' : 'none';
            if (hasDisc) mrpEl.textContent = `₹${newMrp}`;
          }
          if (offEl) {
            offEl.style.display = hasDisc ? 'inline' : 'none';
            if (hasDisc) offEl.textContent = `${Math.round(((newMrp - newPrice) / newMrp) * 100)}% OFF`;
          }
        }
        return;
      }

      const dot = e.target && e.target.closest ? e.target.closest('.prod-color-dot') : null;
      if (!dot) return;

      e.preventDefault();
      e.stopPropagation();

      const card = dot.closest('.product-card');
      if (!card) return;

      const newImgUrl = dot.getAttribute('data-image-url');
      const colorName = dot.getAttribute('data-color-name') || '';
      const isCover = dot.getAttribute('data-is-cover') === '1';
      const productId = dot.getAttribute('data-product-id') || card.getAttribute('data-product-id') || '';

      card.querySelectorAll('.prod-color-dot').forEach(btn => btn.classList.remove('active'));
      dot.classList.add('active');

      const labelEl = card.querySelector('.prod-active-color-label');
      if (labelEl) labelEl.textContent = isCover ? 'Cover' : colorName;

      const mainImg = card.querySelector('.prod-main-img') || card.querySelector('.prod-image-wrap img');
      if (mainImg && newImgUrl && mainImg.getAttribute('src') !== newImgUrl) {
        mainImg.classList.add('is-switching');
        mainImg.src = newImgUrl;
        setTimeout(() => mainImg.classList.remove('is-switching'), 160);
      }

      if (productId) {
        const nextHref = `product.html?id=${encodeURIComponent(productId)}${(!isCover && colorName) ? `&color=${encodeURIComponent(colorName)}` : ''}`;
        card.querySelectorAll('a.js-product-link').forEach(link => {
          link.setAttribute('href', nextHref);
        });
      }
    });

    // DOM INITIALIZATION
    document.addEventListener('DOMContentLoaded', function() {
      window.UR_CART.updateBadge();
      initAnimations();
      initOverlayListeners();
      initDynamicCategoriesNav();
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
          .then(reg => console.log('Storefront SW registered:', reg))
          .catch(err => console.error('Storefront SW registration failed:', err));
      }
    });

    document.addEventListener('urSupabaseReady', function() {
      initDynamicCategoriesNav();
    });

  })();

