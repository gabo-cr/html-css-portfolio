const disclosure = document.querySelector('.navigation-disclosure');
const toggle = disclosure?.querySelector('summary') ?? document.querySelector('.hamb');
const navigation = document.getElementById('primary-navigation');
const desktop = window.matchMedia(disclosure ? '(min-width: 75em)' : '(width > 768px)');
let updateHeaderLayout = () => {};

// Error pages set a base URL; keep the skip link on the current document.
const skipLink = document.querySelector('[data-current-document]');
if (skipLink) {
    skipLink.href = location.pathname + location.search + '#main-content';
}

if (toggle && navigation) {
    const header = document.querySelector('.header');
    const openLabel = toggle.getAttribute('aria-label');
    const isOpen = () => disclosure ? disclosure.open : toggle.getAttribute('aria-expanded') === 'true';
    const setOpen = open => {
        const next = disclosure && header.hasAttribute('data-wide') ? true : open;
        if (!next && navigation.contains(document.activeElement)) {
            toggle.focus({ preventScroll: true });
        }
        if (disclosure) {
            disclosure.open = next;
        } else {
            toggle.setAttribute('aria-expanded', String(next));
            toggle.setAttribute('aria-label', next ? toggle.dataset.closeLabel : openLabel);
            navigation.classList.toggle('is-open', next);
        }
    };

    if (disclosure) {
        // Respect a native menu opened before this deferred script became available.
        let waitForNativeClose = disclosure.open;
        updateHeaderLayout = () => {
            const wide = desktop.matches && !waitForNativeClose;
            const changed = header.hasAttribute('data-wide') !== wide;
            const focusedToggle = document.activeElement === toggle;
            header.toggleAttribute('data-wide', wide);
            if (changed) setOpen(wide);

            const styles = getComputedStyle(header);
            const barHeight = wide ? header.getBoundingClientRect().height
                : Math.max(header.querySelector('.menu-logo').getBoundingClientRect().height,
                    toggle.getBoundingClientRect().height)
                    + parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom)
                    + parseFloat(styles.borderTopWidth) + parseFloat(styles.borderBottomWidth);
            const pinned = !waitForNativeClose && barHeight <= Math.min(160, innerHeight * 0.3);
            header.toggleAttribute('data-pinned', pinned);
            header.style.setProperty('--header-height', `${Math.ceil(barHeight)}px`);
            document.documentElement.style.setProperty('--anchor-offset', `${pinned ? Math.ceil(barHeight) + 16 : 16}px`);

            if (wide && focusedToggle) navigation.querySelector('a')?.focus({ preventScroll: true });
            if (!pinned && header.contains(document.activeElement)) {
                document.activeElement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
            }
        };
        disclosure.addEventListener('toggle', () => {
            if (!disclosure.open) waitForNativeClose = false;
            updateHeaderLayout();
        });

        // Keep keyboard targets clear of the pinned bar; top-layer dialogs are already above it.
        document.addEventListener('focusin', event => {
            const target = event.target;
            if (!header.hasAttribute('data-pinned') || header.contains(target)
                || target.closest('.skip-link, dialog')) return;
            const rect = target.getBoundingClientRect();
            const bottom = header.getBoundingClientRect().bottom;
            if (rect.bottom > 0 && rect.top < bottom + 8) {
                window.scrollBy({ top: rect.top - bottom - 8, behavior: 'instant' });
            }
        });
    } else {
        // Preserve the existing error-page menu and its no-JavaScript fallback.
        toggle.addEventListener('click', () => setOpen(!isOpen()));
        navigation.dataset.collapsible = '';
        toggle.hidden = false;
    }

    navigation.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link) return;
        setOpen(false);
        const destination = new URL(link.href);
        if (destination.origin === location.origin && destination.pathname === location.pathname && destination.hash) {
            const target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
            if (target) {
                target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
            }
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && isOpen() && !header.hasAttribute('data-wide')) {
            setOpen(false);
            toggle.focus();
        }
    });
    document.addEventListener('click', event => {
        if (!event.target.closest('.header')) setOpen(false);
    });
    header.addEventListener('focusout', event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    });
    desktop.addEventListener('change', () => {
        if (disclosure) updateHeaderLayout();
        else setOpen(false);
    });
}

// The single-page documents use native anchors; no content routing is needed.
if (document.body.classList.contains('home-page') && document.getElementById('projects')) {
    const header = document.querySelector('.header');
    const links = [...navigation.querySelectorAll('.menu a')];
    const languages = [...navigation.querySelectorAll('.language-menu a')];

    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    // A fragment in a new document can match :focus-visible even after a pointer click.
    // Carry only that language change across the navigation; never move or blur its focus.
    const pointerFocusKey = 'portfolio:language-pointer-focus';
    try {
        const destination = sessionStorage.getItem(pointerFocusKey);
        sessionStorage.removeItem(pointerFocusKey);
        const target = sections.find(section => '#' + section.id === location.hash);
        if (destination === location.pathname + location.hash && target) {
            target.dataset.pointerFocus = '';
            const clearPointerFocus = () => {
                target.removeAttribute('data-pointer-focus');
                document.removeEventListener('keydown', clearPointerFocus, true);
            };
            target.addEventListener('blur', clearPointerFocus, { once: true });
            document.addEventListener('keydown', clearPointerFocus, true);
        }
    } catch {
        // If storage is unavailable, retain the section's accessible focus indicator.
    }
    for (const link of languages) {
        link.addEventListener('click', event => {
            if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            try {
                sessionStorage.removeItem(pointerFocusKey);
                if (event.detail > 0 && link.pathname !== location.pathname) {
                    sessionStorage.setItem(pointerFocusKey, link.pathname + link.hash);
                }
            } catch {
                // Language navigation remains native when storage is unavailable.
            }
        });
    }
    let activeSection = null;
    let anchorTarget = null;
    let settledAnchorY = null;
    let frame = null;
    let settleTimer;

    const setActive = id => {
        if (id === activeSection) return;
        activeSection = id;
        for (const link of links) {
            if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        }
        for (const link of languages) link.hash = `#${id}`;
    };

    const updateVisibleSection = () => {
        frame = null;
        if (anchorTarget) return;
        const headerBottom = header.getBoundingClientRect().bottom;
        const readingLine = headerBottom + Math.min(120, (innerHeight - headerBottom) / 4);
        let current = sections[0].id;
        for (const section of sections) {
            if (section.getBoundingClientRect().top <= readingLine) current = section.id;
        }
        const contact = sections[sections.length - 1].getBoundingClientRect();
        // The final section may never reach the reading line on a tall screen.
        if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && contact.top < innerHeight) current = 'contact';
        setActive(current);
    };

    const queueUpdate = () => {
        if (frame === null) frame = requestAnimationFrame(updateVisibleSection);
    };
    const releaseAnchor = () => {
        clearTimeout(settleTimer);
        anchorTarget = null;
        settledAnchorY = null;
        queueUpdate();
    };
    const waitForScroll = () => {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
            // The last content section and footer can share the same scroll limit.
            // Keep the clicked section selected until the visitor scrolls again.
            if (anchorTarget && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
                settledAnchorY = scrollY;
            } else releaseAnchor();
        }, 180);
    };
    const updateHashLinks = () => {
        settledAnchorY = null;
        let target;
        try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); }
        catch { target = null; }
        const id = target?.closest('section[id], footer[id]')?.id;
        if (sections.some(section => section.id === id)) {
            anchorTarget = id;
            setActive(id);
            waitForScroll();
        } else releaseAnchor();
    };
    const updateAnchorOffset = () => {
        if (disclosure) updateHeaderLayout();
        else {
            const height = Math.ceil(header.getBoundingClientRect().height);
            document.documentElement.style.setProperty('--anchor-offset', `${height + 16}px`);
        }
        queueUpdate();
    };

    header.dataset.enhanced = '';
    updateAnchorOffset();
    updateHashLinks();
    window.addEventListener('hashchange', updateHashLinks);
    for (const link of links) {
        link.addEventListener('click', () => {
            if (link.hash === location.hash) updateHashLinks();
        });
    }
    window.addEventListener('scroll', () => {
        if (settledAnchorY !== null && Math.abs(scrollY - settledAnchorY) > 2) releaseAnchor();
        if (anchorTarget) waitForScroll();
        queueUpdate();
    }, { passive: true });
    // Explicit manual input cancels a pending smooth-anchor scroll selection.
    window.addEventListener('wheel', releaseAnchor, { passive: true });
    window.addEventListener('touchstart', releaseAnchor, { passive: true });
    window.addEventListener('keydown', event => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) releaseAnchor();
    });
    window.addEventListener('resize', updateAnchorOffset);
    if ('ResizeObserver' in window) new ResizeObserver(updateAnchorOffset).observe(header);
}
