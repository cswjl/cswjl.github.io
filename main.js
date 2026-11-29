(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll Separation
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => {
      header.dataset.scrolled = window.scrollY > 10 ? 'true' : 'false';
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. Active Section Scroll Spy (reliable across short & tall sections)
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sectionMap = navLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      const section = document.getElementById(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (sectionMap.length) {
    const syncActiveNav = () => {
      const headerHeight = header ? header.getBoundingClientRect().height : 64;
      const offset = headerHeight + 48;
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

      let activeId = '';
      if (nearBottom) {
        activeId = sectionMap[sectionMap.length - 1].section.id;
      } else if (window.scrollY > 40) {
        for (const { section } of sectionMap) {
          if (section.getBoundingClientRect().top <= offset) {
            activeId = section.id;
          }
        }
      }

      sectionMap.forEach(({ link, section }) => {
        if (section.id === activeId) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    syncActiveNav();
    window.addEventListener('scroll', syncActiveNav, { passive: true });
    window.addEventListener('resize', syncActiveNav, { passive: true });
  }

  /* ------------------------------------------------------------------------
     3. Connected Segmented Publication Filter (All / First author)
     ------------------------------------------------------------------------ */
  const filterTabs = Array.from(document.querySelectorAll('.pub-filter-btn'));
  const pubItems = Array.from(document.querySelectorAll('.pub-item'));
  const countStatus = document.getElementById('pub-count-status');

  if (filterTabs.length && pubItems.length) {
    const applyFilter = (mode) => {
      let shown = 0;
      pubItems.forEach((item) => {
        const isFirst = item.dataset.firstAuthor === 'true';
        const visible = mode === 'all' || (mode === 'first' && isFirst);
        item.hidden = !visible;
        if (visible) shown += 1;
      });

      filterTabs.forEach((tab) => {
        const active = tab.dataset.filter === mode;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });

      if (countStatus) {
        countStatus.textContent =
          mode === 'first'
            ? `Showing ${shown} first-author papers of ${pubItems.length}`
            : `Showing all ${shown} papers`;
      }
    };

    filterTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => applyFilter(tab.dataset.filter));
      tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const next = filterTabs[(index + 1) % filterTabs.length];
          next.focus();
          applyFilter(next.dataset.filter);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. One-Click Email Copy with Live Confirmation
     ------------------------------------------------------------------------ */
  const copyButtons = Array.from(document.querySelectorAll('.copy-btn'));
  const copyFeedback = document.getElementById('copy-feedback');
  let copyTimer = null;

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    return ok;
  };

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copy;
      if (!email) return;

      try {
        await copyText(email);
        copyButtons.forEach((b) => (b.dataset.copied = 'false'));
        btn.dataset.copied = 'true';

        if (copyFeedback) {
          copyFeedback.textContent = 'Copied';
          copyFeedback.dataset.visible = 'true';
        }

        clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          btn.dataset.copied = 'false';
          if (copyFeedback) {
            copyFeedback.dataset.visible = 'false';
          }
        }, 1800);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Publication Figure Lightbox (<dialog>)
     ------------------------------------------------------------------------ */
  const dialog = document.getElementById('figure-dialog');
  const dialogImg = document.getElementById('dialog-img');
  const dialogVenue = document.getElementById('dialog-venue');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogAuthors = document.getElementById('dialog-authors');
  const dialogClose = document.getElementById('dialog-close');

  if (dialog && typeof dialog.showModal === 'function') {
    const figureButtons = Array.from(document.querySelectorAll('.pub-figure-btn'));

    figureButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const img = btn.querySelector('img');
        const item = btn.closest('.pub-item');
        if (!img || !item) return;

        dialogImg.src = img.getAttribute('src') || '';
        dialogImg.alt = img.alt || '';
        dialogVenue.textContent = item.dataset.venue || '';
        dialogTitle.innerHTML = item.querySelector('.pub-title')?.innerHTML || '';
        dialogAuthors.textContent = item.querySelector('.pub-authors')?.textContent || '';

        dialog.showModal();
      });
    });

    if (dialogClose) {
      dialogClose.addEventListener('click', () => dialog.close());
    }

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', () => {
      dialogImg.removeAttribute('src');
      dialogImg.alt = '';
    });
  }
})();
