// Dany Chaker (SDragonex) - Site Utilities
// High performance, zero dependency scripts

document.addEventListener('DOMContentLoaded', function() {
  // Wrap markdown tables inside .table-wrapper to enable smooth horizontal scrolling on mobile
  var tables = document.querySelectorAll('main table');
  tables.forEach(function(table) {
    if (table.closest('pre')) return; // Ignore syntax-highlighting line number tables
    if (!table.parentElement.classList.contains('table-wrapper')) {
      var wrapper = document.createElement('div');
      wrapper.className = 'table-wrapper';
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }
  });

  // 2. Keyboard shortcut for search: "/" or "Ctrl+K" / "Cmd+K" to open, "Escape" to close

  document.addEventListener('keydown', function(e) {
    var searchBar = document.getElementById('search-bar');
    var searchToggle = document.getElementById('search-toggle');
    var searchContainer = document.getElementById('search-container');
    
    // Press "/" (when not typing in an input/textarea) or "Ctrl+K" / "Cmd+K"
    var isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === '/' && !isInput) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      if (searchContainer && !searchContainer.classList.contains('active')) {
        if (searchToggle) searchToggle.click();
      } else if (searchBar) {
        searchBar.focus();
        searchBar.select();
      }
    } else if (e.key === 'Escape' && searchContainer && searchContainer.classList.contains('active')) {
      if (searchToggle) searchToggle.click();
    }
  });

  // 3. Mobile navigation hamburger menu toggle
  var siteNav = document.getElementById('site-nav');
  var menuToggle = document.getElementById('nav-menu-toggle');
  if (siteNav && menuToggle) {
    var closeMenu = function() {
      siteNav.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      siteNav.querySelectorAll('.nav-link-item details[open]').forEach(function(detail) {
        detail.open = false;
      });
    };

    menuToggle.addEventListener('click', function() {
      var isOpen = siteNav.classList.toggle('menu-open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (!isOpen) {
        siteNav.querySelectorAll('.nav-link-item details[open]').forEach(function(detail) {
          detail.open = false;
        });
      }
    });

    // Close menu when opening search or any header utility dropdown (language, theme, feed)
    var searchBtn = document.getElementById('search-toggle');
    if (searchBtn) {
      searchBtn.addEventListener('click', function() {
        if (siteNav.classList.contains('menu-open')) {
          closeMenu();
        }
      });
    }

    ['language-switcher', 'theme-switcher', 'feed'].forEach(function(id) {
      var el = document.getElementById(id);
      var detail = el ? el.querySelector('details') : null;
      if (detail) {
        detail.addEventListener('toggle', function() {
          if (detail.open && siteNav.classList.contains('menu-open')) {
            closeMenu();
          }
        });
      }
    });

    // Close menu when selecting any nav link
    siteNav.querySelectorAll('.nav-link-item a').forEach(function(link) {
      link.addEventListener('click', function() {
        closeMenu();
      });
    });

    // Close menu on outside click
    document.addEventListener('click', function(e) {
      if (siteNav.classList.contains('menu-open') && !siteNav.contains(e.target)) {
        closeMenu();
      }
    }, { passive: true });

    // Close menu on Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && siteNav.classList.contains('menu-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // 4. Reading progress bar on articles & project docs
  var articleEl = document.querySelector('main article');
  var articleHeading = articleEl ? articleEl.querySelector('#heading') : null;
  if (articleEl && articleHeading) {
    var progressTrack = document.createElement('div');
    progressTrack.id = 'reading-progress';
    progressTrack.setAttribute('aria-hidden', 'true');
    var progressFill = document.createElement('div');
    progressFill.id = 'reading-progress-fill';
    progressTrack.appendChild(progressFill);
    document.body.appendChild(progressTrack);

    var ticking = false;
    var updateProgress = function() {
      ticking = false;
      var rect = articleEl.getBoundingClientRect();
      var total = articleEl.offsetHeight - window.innerHeight;
      var ratio = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      progressFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };

    var requestUpdate = function() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    updateProgress();
  }

  // 5. Accessible image & project preview lightbox
  var isCs = (document.documentElement.lang || '').toLowerCase().startsWith('cs');
  var lightbox = document.createElement('div');
  lightbox.id = 'site-lightbox';
  lightbox.className = 'lightbox-backdrop';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('hidden', '');

  var dialog = document.createElement('figure');
  dialog.className = 'lightbox-dialog';

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'lightbox-close';
  closeBtn.setAttribute('aria-label', isCs ? 'Zavřít náhled' : 'Close preview');
  closeBtn.textContent = '✕';

  var lightboxImg = document.createElement('img');
  lightboxImg.className = 'lightbox-img';
  lightboxImg.alt = '';
  lightboxImg.referrerPolicy = 'no-referrer';

  var lightboxCaption = document.createElement('figcaption');
  lightboxCaption.className = 'lightbox-caption';

  dialog.appendChild(lightboxImg);
  dialog.appendChild(lightboxCaption);
  lightbox.appendChild(closeBtn);
  lightbox.appendChild(dialog);
  document.body.appendChild(lightbox);

  var lastTrigger = null;
  var prevOverflow = '';

  var openLightbox = function(src, caption, triggerEl) {
    if (!src) return;
    lastTrigger = triggerEl || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    lightboxCaption.textContent = caption || '';
    lightboxCaption.style.display = caption ? 'block' : 'none';
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lightbox.removeAttribute('hidden');
    closeBtn.focus();
  };

  var closeLightbox = function() {
    if (lightbox.hasAttribute('hidden')) return;
    lightbox.setAttribute('hidden', '');
    lightboxImg.removeAttribute('src');
    document.body.style.overflow = prevOverflow;
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  };

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && !lightbox.hasAttribute('hidden')) {
      closeLightbox();
    }
  });

  var getLightboxTarget = function(target) {
    var previewBox = target.closest('.project-preview, .project-doc-preview');
    if (previewBox) {
      var previewImg = previewBox.querySelector('img');
      return {
        el: previewBox,
        src: previewBox.getAttribute('data-lightbox-src') || (previewImg ? previewImg.currentSrc || previewImg.src : ''),
        alt: previewBox.getAttribute('data-lightbox-alt') || (previewImg ? previewImg.alt : ''),
      };
    }
    var img = target.closest('main article img');
    if (
      img &&
      !img.closest('a') &&
      !img.classList.contains('no-hover') &&
      !img.classList.contains('full-bleed') &&
      !img.classList.contains('emoji') &&
      !img.classList.contains('cert-badge-img') &&
      !img.classList.contains('lightbox-img')
    ) {
      return {
        el: img,
        src: img.currentSrc || img.src,
        alt: img.alt || '',
      };
    }
    return null;
  };

  document.addEventListener('click', function(e) {
    var info = getLightboxTarget(e.target);
    if (info && info.src) {
      e.preventDefault();
      openLightbox(info.src, info.alt, info.el);
    }
  });

  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var previewBox = e.target.closest('.project-preview, .project-doc-preview');
    if (!previewBox) return;
    var info = getLightboxTarget(previewBox);
    if (info && info.src) {
      e.preventDefault();
      openLightbox(info.src, info.alt, info.el);
    }
  });
});
