/* ============================================
   Banahatti Lawns – Main Script
   Handles: Navigation, Gallery, Lightbox,
   Counters, Reveal, Filters, Forms
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ========== NAVBAR ========== */
  const navbar = document.querySelector('.navbar');
  const updateNavbar = () => navbar.classList.toggle('scrolled', window.scrollY > 50);
  window.addEventListener('scroll', updateNavbar);
  updateNavbar();

  /* ========== HAMBURGER MOBILE MENU ========== */
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ========== ACTIVE NAV LINK HIGHLIGHT ========== */
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 120;
      if (window.scrollY >= top) current = section.id;
    });
    navItems.forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href') && a.getAttribute('href').includes(current) && current) {
        a.classList.add('active');
      }
    });
  });

  /* ========== GALLERY LOADER ========== */
  const galleryGrid = document.getElementById('gallery-grid');
  const galleryLoader = document.getElementById('gallery-loader');
  // Determine JSON path (gallery page or home page)
  const isGalleryPage = window.location.pathname.includes('gallery');
  const jsonPath = isGalleryPage ? 'data/gallery.json' : 'data/gallery.json';
  let allGalleryItems = [];

  if (galleryGrid) {
    fetch(jsonPath)
      .then(r => { if (!r.ok) throw new Error('Gallery load failed'); return r.json(); })
      .then(data => {
        if (galleryLoader) galleryLoader.remove();
        allGalleryItems = data.gallery;
        // On home page show only first 6
        const items = isGalleryPage ? data.gallery : data.gallery.slice(0, 6);
        renderGallery(items);
        initRevealObserver();
      })
      .catch(err => {
        if (galleryLoader) galleryLoader.textContent = 'Unable to load gallery. Please try again later.';
        console.error(err);
      });
  }

  function renderGallery(items) {
    // Keep loader out, clear existing items (not loader)
    const existing = galleryGrid.querySelectorAll('.gallery-item');
    existing.forEach(el => el.remove());

    items.forEach((item, i) => {
      const div = document.createElement('div');
      div.className = 'gallery-item reveal';
      div.dataset.category = item.category || 'all';
      div.style.transitionDelay = `${i * 0.06}s`;
      div.innerHTML = `
        <img src="${item.image}" alt="${item.title}" loading="lazy">
        <div class="gallery-overlay"><span>${item.title}</span></div>
      `;
      div.addEventListener('click', () => openLightbox(item.image, item.title));
      galleryGrid.appendChild(div);
    });
    // Re-trigger reveal
    setTimeout(() => initRevealObserver(), 50);
  }

  /* ========== GALLERY FILTERS (gallery page) ========== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.filter;
        const filtered = cat === 'all' ? allGalleryItems : allGalleryItems.filter(it => it.category === cat);
        renderGallery(filtered);
      });
    });
  }

  /* ========== LIGHTBOX ========== */
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    window.openLightbox = (src, alt) => {
      lbImg.src = src; lbImg.alt = alt;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    };
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  /* ========== SCROLL REVEAL ========== */
  function initRevealObserver() {
    const els = document.querySelectorAll('.reveal:not(.visible), .reveal-left:not(.visible), .reveal-right:not(.visible)');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(el => obs.observe(el));
  }
  initRevealObserver();

  /* ========== COUNTER ANIMATION ========== */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCount(e.target);
          countObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => countObs.observe(c));
  }

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ========== CONTACT FORM ========== */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('.btn');
      const origText = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;
      setTimeout(() => {
        alert('Thank you for your enquiry! We will contact you shortly to discuss your event.');
        form.reset();
        btn.textContent = origText;
        btn.disabled = false;
      }, 800);
    });
  }

  /* ========== SMOOTH SCROLL FOR ANCHOR LINKS ========== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
