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
});
