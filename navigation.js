// Hover opens a dropdown; clicking pins it open until dismissed.
(() => {
  const dropdowns = Array.from(document.querySelectorAll('.nav .drop')).map(drop => ({
    drop,
    trigger: drop.querySelector('.drop-trigger'),
    menu: drop.querySelector('.drop-menu'),
    timer: null,
    pinned: false,
  }));

  function close(item) {
    clearTimeout(item.timer);
    item.pinned = false;
    item.menu.hidden = true;
    item.trigger.setAttribute('aria-expanded', 'false');
  }

  function open(item) {
    clearTimeout(item.timer);
    dropdowns.forEach(other => { if (other !== item) close(other); });
    item.menu.hidden = false;
    item.trigger.setAttribute('aria-expanded', 'true');
  }

  const wideLayout = window.matchMedia('(min-width: 961px)');

  dropdowns.forEach(item => {
    item.drop.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && wideLayout.matches) open(item);
    });
    item.drop.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse' || !wideLayout.matches) return;
      clearTimeout(item.timer);
      // Allow diagonal movement and brief excursions beyond the menu edge.
      item.timer = setTimeout(() => {
        if (!item.pinned && !item.drop.contains(document.activeElement)) close(item);
      }, 300);
    });
    item.trigger.addEventListener('click', () => {
      if (item.pinned) close(item);
      else {
        open(item);
        item.pinned = true;
      }
    });
    item.trigger.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        open(item);
        item.menu.querySelector('a').focus();
      }
    });
    item.drop.addEventListener('focusout', event => {
      if (!item.drop.contains(event.relatedTarget)) close(item);
    });
    item.drop.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !item.menu.hidden) {
        event.preventDefault();
        close(item);
        item.trigger.focus();
      }
    });
  });

  document.addEventListener('click', event => {
    dropdowns.forEach(item => {
      if (!item.drop.contains(event.target)) close(item);
    });
  });

  // Mobile menu: full-width panel under the header.
  const toggle = document.querySelector('.nav-toggle');
  const links = document.getElementById('primary-links');
  const nav = document.querySelector('.nav');
  if (!toggle || !links || !nav) return;

  function set(open) {
    if (open) {
      const bounds = nav.getBoundingClientRect();
      nav.style.setProperty('--nav-h', Math.round(bounds.height) + 'px');
      nav.style.setProperty('--nav-bottom', Math.round(bounds.bottom) + 'px');
    } else {
      dropdowns.forEach(close);
    }
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    links.classList.toggle('mobile-open', open);
    document.body.classList.toggle('nav-open', open);
  }

  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (links.classList.contains('mobile-open') && (!nav.contains(event.target) || event.target.closest('.nav a'))) set(false);
  });
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) set(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && links.classList.contains('mobile-open')) {
      set(false);
      toggle.focus();
    }
  });
  wideLayout.addEventListener('change', event => {
    if (event.matches) set(false);
    else dropdowns.forEach(close);
  });
})();
