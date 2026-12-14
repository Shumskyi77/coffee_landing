/* ═══════════════════════════════════════════════════════════════════════
   PROMYK — skrypty
   Bez frameworków i bez budowania. Każdy blok możesz usunąć osobno.
   ═══════════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  document.documentElement.classList.add('js');

  /* ── 1. ROK W STOPCE ───────────────────────────────────────────── */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ── 2. ANIMACJE WEJŚCIA ───────────────────────────────────────── */
  const reveals = $$('.reveal');
  if (reveals.length) {
    if (reduced.matches || !('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('is-in'));
    } else {
      $$('.hero__copy .reveal').forEach((el, i) => el.style.setProperty('--d', i));
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      reveals.forEach(el => {
        el.classList.add('is-armed');
        io.observe(el);
      });
      // Страховка: если observer не сработает (фоновая вкладка, headless),
      // через 1.2 с показываем всё, что ещё скрыто.
      setTimeout(() => reveals.forEach(el => el.classList.add('is-in')), 1200);
    }
  }

  /* ── 3. NAGŁÓWEK: stan po przewinięciu ─────────────────────────── */
  const onScrollHead = () => {
    document.body.classList.toggle('is-stuck', window.scrollY > 24);
  };
  onScrollHead();
  addEventListener('scroll', onScrollHead, { passive: true });

  /* ── 4. MENU MOBILNE ───────────────────────────────────────────── */
  const burger = $('.burger');
  const sheet  = $('#mobile-menu');

  const closeSheet = () => {
    if (!sheet || sheet.hidden) return;
    sheet.classList.remove('is-open');
    burger?.setAttribute('aria-expanded', 'false');
    burger?.setAttribute('aria-label', 'Otwórz menu');
    document.body.classList.remove('is-locked');
    setTimeout(() => { if (!sheet.classList.contains('is-open')) sheet.hidden = true; }, 380);
  };

  const openSheet = () => {
    if (!sheet) return;
    sheet.hidden = false;
    requestAnimationFrame(() => sheet.classList.add('is-open'));
    burger?.setAttribute('aria-expanded', 'true');
    burger?.setAttribute('aria-label', 'Zamknij menu');
    document.body.classList.add('is-locked');
    setTimeout(() => $('a', sheet)?.focus({ preventScroll: true }), 120);
  };

  const sheetClose = $('.sheet__close');

  burger?.addEventListener('click', () => {
    burger.getAttribute('aria-expanded') === 'true' ? closeSheet() : openSheet();
  });
  sheetClose?.addEventListener('click', () => { closeSheet(); burger?.focus(); });

  // prosta pułapka fokusa w otwartym menu
  sheet?.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const items = $$('a[href], button', sheet).filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $$('a', sheet || document.createElement('div')).forEach(a => a.addEventListener('click', closeSheet));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  addEventListener('resize', () => { if (innerWidth > 860) closeSheet(); }, { passive: true });

  /* ── 5. SEKCJA "CZTERY SKŁADNIKI": podmiana zdjęcia ────────────── */
  const swapItems = $$('.swap__item');
  const swapImgs  = $$('#swap-photo img');
  const swapCaption = $('.swap__caption');

  if (swapItems.length && swapImgs.length) {
    const activate = (index) => {
      swapItems.forEach((item, i) => item.classList.toggle('is-active', i === index));
      swapImgs.forEach((img, i) => img.classList.toggle('is-active', i === index));
      if (swapCaption) {
        swapCaption.textContent = `${String(index + 1).padStart(2, '0')} — ${String(swapImgs.length).padStart(2, '0')} · wypieki z dnia`;
      }
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) activate(swapItems.indexOf(entry.target));
        });
      }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
      swapItems.forEach(item => io.observe(item));
    }
    swapItems.forEach((item, i) => item.addEventListener('mouseenter', () => activate(i)));
    swapItems.forEach((item, i) => item.addEventListener('focusin', () => activate(i)));
    activate(0);
  }

  /* ── 6. PODŚWIETLENIE AKTYWNEJ POZYCJI W NAWIGACJI ─────────────── */
  const navLinks = $$('.nav a');
  const sections = navLinks
    .map(a => ({ a, el: $(a.getAttribute('href')) }))
    .filter(x => x.el);

  if (sections.length) {
    let navTick = false;
    const setCurrent = () => {
      const probe = window.scrollY + innerHeight * 0.34;
      let hit = null;
      sections.forEach(s => { if (s.el.offsetTop <= probe) hit = s; });
      navLinks.forEach(a => a.removeAttribute('aria-current'));
      if (hit) hit.a.setAttribute('aria-current', 'true');
      navTick = false;
    };
    addEventListener('scroll', () => {
      if (navTick) return;
      navTick = true;
      requestAnimationFrame(setCurrent);
    }, { passive: true });
    setCurrent();
  }

  /* ── 7. SŁOŃCE: delikatny paralaks ─────────────────────────────── */
  const sun = $('.sun');
  if (sun && !reduced.matches) {
    let ticking = false;
    const move = () => {
      if (innerWidth < 861) { sun.style.transform = ''; ticking = false; return; }
      const y = Math.min(window.scrollY, 900);
      sun.style.transform = `translate3d(0, ${y * -0.12}px, 0) scale(${1 + y / 6000})`;
      ticking = false;
    };
    addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(move);
    }, { passive: true });
  }

  /* ── 8. POLARYDY: przeciąganie myszką ──────────────────────────── */
  const rail = $('.polaroids');
  if (rail) {
    let down = false, startX = 0, startLeft = 0, moved = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      down = true; moved = 0;
      startX = e.clientX; startLeft = rail.scrollLeft;
      rail.classList.add('is-dragging');
    });
    rail.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      moved = Math.abs(dx);
      rail.scrollLeft = startLeft - dx;
    });
    const end = () => { down = false; rail.classList.remove('is-dragging'); };
    rail.addEventListener('pointerup', end);
    rail.addEventListener('pointercancel', end);
    rail.addEventListener('pointerleave', end);
    // nie klikaj linków/przycisków po przeciągnięciu
    rail.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); moved = 0; } }, true);
  }

  /* ── 9. FORMULARZ KONTAKTOWY ───────────────────────────────────── */
  const form = $('#contact-form');
  if (form) {
    const fields = {
      name:    { el: $('#f-name'),    test: v => v.trim().length >= 2 },
      email:   { el: $('#f-email'),   test: v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) },
      message: { el: $('#f-msg'),     test: v => v.trim().length >= 10 }
    };
    const submit = $('.form__submit', form);
    const status = $('.form__status', form);
    const errorOf = (key) => $(`[data-error-for="f-${key === 'message' ? 'msg' : key}"]`, form);

    const validateField = (key) => {
      const { el, test } = fields[key];
      const ok = test(el.value);
      const err = errorOf(key);
      el.setAttribute('aria-invalid', String(!ok));
      if (err) err.hidden = ok || !el.dataset.touched;
      return ok;
    };

    Object.entries(fields).forEach(([key, { el }]) => {
      el.addEventListener('blur', () => {
        if (!el.value) { el.removeAttribute('aria-invalid'); const e = errorOf(key); if (e) e.hidden = true; return; }
        el.dataset.touched = '1';
        validateField(key);
      });
      el.addEventListener('input', () => {
        if (el.dataset.touched) validateField(key);
        if (status) status.textContent = '';
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      Object.keys(fields).forEach(key => {
        fields[key].el.dataset.touched = '1';
        if (!validateField(key) && !firstBad) firstBad = fields[key].el;
      });

      if (firstBad) {
        firstBad.focus({ preventScroll: false });
        if (status) status.textContent = 'Popraw zaznaczone pola i wyślij jeszcze raz.';
        return;
      }

      submit.disabled = true;
      submit.querySelector('span').textContent = 'Wysyłam…';
      if (status) status.textContent = '';

      // ── Tu podłącz swój backend (Formspree, Netlify Forms, własne API).
      //    Domyślnie otwieramy program pocztowy — działa bez serwera.
      const body = [
        `Imię: ${fields.name.el.value.trim()}`,
        `E-mail: ${fields.email.el.value.trim()}`,
        '',
        fields.message.el.value.trim()
      ].join('\n');

      setTimeout(() => {
        window.location.href = `mailto:hej@promyk.pl?subject=${encodeURIComponent('Zapytanie ze strony')}&body=${encodeURIComponent(body)}`;
        submit.disabled = false;
        submit.querySelector('span').textContent = 'Wyślij wiadomość';
        if (status) status.textContent = 'Dziękujemy! Otwieramy Twój program pocztowy. Jeśli nic się nie stało — napisz na hej@promyk.pl.';
        form.reset();
        Object.values(fields).forEach(({ el }) => { el.removeAttribute('aria-invalid'); delete el.dataset.touched; });
      }, 550);
    });
  }

  /* ── 10. KOTWICE: kompensacja sticky headera ───────────────────── */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - (innerWidth > 860 ? 96 : 76);
      window.scrollTo({ top, behavior: reduced.matches ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });
})();
