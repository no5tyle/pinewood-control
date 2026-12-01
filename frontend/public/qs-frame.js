/* qstored-shared 9afb200 · qs-frame.js · sha256:bf8ff9aa8ab86edd · a copy: change it in no5tyle/qstored-shared, then run its scripts/sync.mjs */
/*
 * <qs-frame>: the top bar of every qStored app. The app switcher and the app's own controls are its children;
 * it adds the rest and lays them out: the menu button for a phone's side menu, the app's name, and the profile
 * menu (or Sign in). Styled by qstored-frame.css (the .qf-* classes); no shadow DOM, no inline styles, so it works
 * under each app's strict Content-Security-Policy, and a framework's children stay the framework's.
 *
 *   <qs-frame app="gear" brand="Quarters Master" nav="sidenav" version="1a2b3c4">
 *     <qs-app-switcher current="gear">…the app's mark…</qs-app-switcher>
 *     <qs-group-switcher></qs-group-switcher>          after the name, in order
 *     <form class="search">…</form>
 *     <button data-frame-end>Export</button>           data-frame-end: at the right, before the profile menu
 *   </qs-frame>
 *
 * Attributes: brand (the name; none: no name), brand-sub (a line under it), brand-href (where it goes; "/"),
 * nav (the id of the side menu the menu button opens, on a phone), nav-badge (a dot on the menu button, with this
 * label), version (at the foot of the profile menu), no-account (no Account link: the account site itself),
 * signin="off" (no Sign in button when signed out: an app with accounts turned off).
 *
 * Properties: user — { name, email, sub } signed in, null signed out (Sign in), undefined not known yet (nothing);
 * menuItems — the app's own items in the profile menu, before Account and Sign out:
 *   [{ label, hint?, href?, target?, icon? (SVG path data), id?, onSelect?() }]
 *
 * Events (bubbling): qs-sign-in, qs-sign-out, qs-nav ({ detail: { open } }: the menu button; the app opens its side
 * menu, and says so with frame.navOpen = …).
 *
 * This is no5tyle/qstored-shared's src/qs-frame.js; each app has a copy (scripts/sync.mjs): change it there.
 */
(function () {
  if (customElements.get('qs-frame')) return;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ICONS = {
    menu: 'M4 6h16M4 12h16M4 18h16',
    account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
    signOut: 'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3',
  };
  const initials = (s) => (s || '').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';

  function el(tag, attrs = {}, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) e.setAttribute(k, v === true ? '' : String(v));
    e.append(...children.filter((c) => c != null));
    return e;
  }
  function icon(d) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
    return svg;
  }

  class QsFrame extends HTMLElement {
    static get observedAttributes() { return ['brand', 'brand-sub', 'brand-href', 'nav', 'nav-badge', 'version', 'no-account', 'signin']; }

    constructor() {
      super();
      this._user = undefined;
      this._items = [];
      this._navOpen = false;
    }

    connectedCallback() {
      if (this._built) return;
      this._built = true;
      this.classList.add('qf-top');
      this.setAttribute('role', 'banner');
      this._navBtn = el('button', { class: 'qf-icon qf-menu-btn', type: 'button', 'aria-label': 'Menu', 'aria-expanded': 'false' }, icon(ICONS.menu));
      this._navBtn.addEventListener('click', () => this.dispatchEvent(new CustomEvent('qs-nav', { bubbles: true, detail: { open: !this._navOpen } })));
      this._brand = el('a', { class: 'qf-brand' });
      this._spacer = el('div', { class: 'qf-spacer', 'aria-hidden': 'true' });
      this._me = el('div', { class: 'qf-me-wrap' });
      this.prepend(this._navBtn, this._brand);
      this.append(this._spacer, this._me);
      // Menus close on a click elsewhere, or Escape
      this._outside = (e) => { const d = this._me.querySelector('details[open]'); if (d && !d.contains(e.target)) d.open = false; };
      this._escape = (e) => { if (e.key === 'Escape') { const d = this._me.querySelector('details[open]'); if (d) { d.open = false; d.querySelector('summary')?.focus(); } } };
      document.addEventListener('click', this._outside);
      document.addEventListener('keydown', this._escape);
      this._renderBar();
      this._renderMe();
    }

    disconnectedCallback() {
      document.removeEventListener('click', this._outside);
      document.removeEventListener('keydown', this._escape);
    }

    attributeChangedCallback() {
      if (!this._built) return;
      this._renderBar();
      this._renderMe();
    }

    get user() { return this._user; }
    set user(u) { this._user = u; if (this._built) this._renderMe(); }
    get menuItems() { return this._items; }
    set menuItems(items) { this._items = Array.isArray(items) ? items : []; if (this._built) this._renderMe(); }
    get navOpen() { return this._navOpen; }
    set navOpen(open) { this._navOpen = !!open; if (this._built) this._navBtn.setAttribute('aria-expanded', String(this._navOpen)); }

    /** Opens the profile menu (for a keyboard shortcut, or a test). */
    openMenu() { const d = this._me.querySelector('details'); if (d) d.open = true; }

    _renderBar() {
      const nav = this.getAttribute('nav');
      this._navBtn.hidden = !nav;
      if (nav) this._navBtn.setAttribute('aria-controls', nav); else this._navBtn.removeAttribute('aria-controls');
      this._navBtn.querySelector('.qf-dot')?.remove();
      const badge = this.getAttribute('nav-badge');
      if (badge) this._navBtn.append(el('span', { class: 'qf-dot', 'aria-label': badge }));
      const brand = this.getAttribute('brand');
      this._brand.hidden = !brand;
      this._brand.href = this.getAttribute('brand-href') || '/';
      const sub = this.getAttribute('brand-sub');
      this._brand.replaceChildren(
        el('span', { class: 'qf-brand-text' }, el('span', { class: 'qf-brand-name' }, brand || ''), sub ? el('span', { class: 'qf-brand-sub' }, sub) : null),
      );
    }

    _renderMe() {
      const u = this._user;
      if (u === undefined) { this._me.replaceChildren(); return; }
      if (!u) {
        if (this.getAttribute('signin') === 'off') { this._me.replaceChildren(); return; }
        const b = el('button', { class: 'qf-signin', type: 'button' }, 'Sign in');
        b.addEventListener('click', () => this.dispatchEvent(new CustomEvent('qs-sign-in', { bubbles: true })));
        this._me.replaceChildren(b);
        return;
      }
      const name = u.name || u.email || '';
      const sub = u.sub ?? (u.name && u.email ? u.email : '');
      const summary = el('summary', { class: 'qf-avatar', 'aria-label': `Your account: ${name}`, title: name }, initials(name));
      const panel = el('div', { class: 'qf-panel', role: 'menu' });
      panel.append(el('div', { class: 'qf-me-head' },
        el('span', { class: 'qf-avatar qf-lg', 'aria-hidden': 'true' }, initials(name)),
        el('span', {}, el('strong', { class: 'qf-name' }, name), sub ? el('span', { class: 'qf-hint qf-sub' }, sub) : null)));
      const item = ({ label, hint, href, target, icon: d, id, onSelect }) => {
        const content = [el('span', { class: 'qf-item-icon' }, d ? icon(d) : null), el('span', {}, el('span', { class: 'qf-label' }, label), hint ? el('span', { class: 'qf-hint' }, hint) : null)];
        const node = href
          ? el('a', { class: 'qf-item', role: 'menuitem', href, id, ...(target ? { target, rel: 'noopener' } : {}) }, ...content)
          : el('button', { class: 'qf-item', role: 'menuitem', type: 'button', id }, ...content);
        node.addEventListener('click', () => { details.open = false; onSelect?.(); });
        return node;
      };
      for (const i of this._items) panel.append(item(i));
      if (!this.hasAttribute('no-account')) {
        panel.append(item({ label: 'Account', hint: 'Your plan, billing and data', href: 'https://account.qstored.org/', target: '_blank', icon: ICONS.account, id: 'qfAccount' }));
      }
      panel.append(item({ label: 'Sign out', icon: ICONS.signOut, id: 'qfSignOut', onSelect: () => this.dispatchEvent(new CustomEvent('qs-sign-out', { bubbles: true })) }));
      const v = this.getAttribute('version');
      if (v) panel.append(el('div', { class: 'qf-version', title: 'The commit this copy was built from' }, `Version ${v}`));
      const details = el('details', { class: 'qf-menu qf-me' }, summary, panel);
      this._me.replaceChildren(details);
    }
  }

  customElements.define('qs-frame', QsFrame);
})();
