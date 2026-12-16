/**
 * QHSE Requirements — Lightweight Core Script
 * Strictly uses safe DOM APIs (addEventListener, classList, setAttribute).
 * Handles responsive navigation, subtle scroll reveals, and future module hooks.
 */
(function () {
  'use strict';

  /**
   * Responsive mobile navigation toggle with keyboard & focus hygiene.
   */
  function initMobileNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var menu = document.querySelector('[data-nav-menu]');

    if (!toggle || !menu) {
      return;
    }

    var desktopQuery = window.matchMedia('(min-width: 48.0625rem)');

    function setNavState(isOpen) {
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      menu.classList.toggle('is-open', isOpen);
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      setNavState(!expanded);
    });

    // Close menu when selecting any link (including smooth-scroll anchors)
    menu.addEventListener('click', function (event) {
      if (event.target && event.target.closest('a')) {
        setNavState(false);
      }
    });

    // Close menu on Escape key and return focus to toggle button
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setNavState(false);
        toggle.focus();
      }
    });

    // Close menu when clicking outside the header
    document.addEventListener('click', function (event) {
      if (toggle.getAttribute('aria-expanded') !== 'true') {
        return;
      }
      var target = event.target;
      if (target && !menu.contains(target) && !toggle.contains(target)) {
        setNavState(false);
      }
    });

    // Reset open state if viewport expands to desktop layout
    function handleViewportChange(e) {
      if (e.matches) {
        setNavState(false);
      }
    }

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleViewportChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(handleViewportChange);
    }
  }

  /**
   * Calm, zero-CLS scroll reveal for below-the-fold sections and cards.
   */
  function initScrollReveal() {
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      return;
    }

    var targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length) {
      return;
    }

    var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            entry.target.classList.add('reveal-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.08
      }
    );

    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      // Only hide elements that start comfortably below the initial viewport
      if (rect.top > viewportHeight * 0.96) {
        el.classList.add('reveal-pending');
        observer.observe(el);
      }
    });
  }

  /**
   * Lightweight hook registry for plugging future interactive consulting
   * modules into [data-qhse-module] slots without modifying core layout code.
   */
  function initModuleHooks() {
    var registry = Object.create(null);

    function registerModule(slotName, initializer) {
      if (typeof slotName !== 'string' || typeof initializer !== 'function') {
        return;
      }
      registry[slotName] = initializer;
      var slots = document.querySelectorAll('[data-qhse-module]');
      for (var i = 0; i < slots.length; i += 1) {
        if (slots[i].getAttribute('data-qhse-module') === slotName) {
          initializer(slots[i], {
            lang: document.documentElement.lang || 'ar',
            dir: document.documentElement.dir || 'rtl'
          });
        }
      }
    }

    window.QHSEModules = Object.freeze({
      register: registerModule
    });
  }

  function bootstrap() {
    initMobileNav();
    initScrollReveal();
    initModuleHooks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
