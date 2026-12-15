/* qstored-shared 759d6ba · qs-loading.js · sha256:55247dad6b88c9eb · a copy: change it in no5tyle/qstored-shared, then run its scripts/sync.mjs */
/*
 * <qs-loading>: what a qStored page shows while its data, or the sign-in, is on its way, instead of a blank space
 * inside the app frame. shadcn/ui's Skeleton (a muted, rounded shape that pulses), drawn in the shape of the page
 * that's coming: a title, then a card of lines, a table, a list, cards or a form. Styled by qs-loading.css; light DOM
 * and no inline styles, so it works under each app's strict Content-Security-Policy and in any framework.
 *
 *   <qs-loading></qs-loading>                                   a page: a title over a card of lines
 *   <qs-loading layout="table" rows="6" label="Loading the members…"></qs-loading>
 *   <qs-loading layout="lines" rows="3" bare></qs-loading>        inside a card that's already there
 *
 * Attributes:
 *   layout  page (default: a title and a card of lines), table (a card with a header and rows), list (rows with a
 *           round picture and two lines), cards (a grid of cards), form (labels over fields), lines (lines of text)
 *   rows    how many rows, lines, cards or fields (each layout has its own default)
 *   label   what a screen reader hears (default "Loading…"); it's said once, as a status
 *   bare    no page title and no card around it: for a space inside a card or a dialog
 *
 * It shows after a moment (qs-loading.css), so a page that loads quickly never flickers.
 *
 * This is no5tyle/qstored-shared's src/qs-loading.js; each app has a copy (scripts/sync.mjs): change it there.
 */
(function () {
  if (customElements.get('qs-loading')) return;

  const LAYOUTS = { page: 4, table: 5, list: 4, cards: 3, form: 3, lines: 3 };
  // Lines of text end at different places, as text does
  const WIDTHS = ['qs-w-90', 'qs-w-70', 'qs-w-80', 'qs-w-55', 'qs-w-75', 'qs-w-60'];

  function div(cls, ...children) {
    const e = document.createElement('div');
    e.className = cls;
    e.setAttribute('aria-hidden', 'true');
    e.append(...children);
    return e;
  }
  const bone = (cls) => div(`ui-skeleton ${cls}`);

  function body(layout, rows) {
    const out = [];
    for (let i = 0; i < rows; i++) {
      if (layout === 'table') {
        out.push(div('qs-skel-row', bone('qs-skel-cell qs-w-90'), bone('qs-skel-cell qs-w-60'), bone('qs-skel-cell qs-w-75'), bone('qs-skel-cell qs-skel-end')));
      } else if (layout === 'list') {
        out.push(div('qs-skel-item', bone('qs-skel-avatar'), div('qs-skel-stack', bone(`qs-skel-line ${WIDTHS[i % WIDTHS.length]}`), bone('qs-skel-line qs-skel-small qs-w-40'))));
      } else if (layout === 'cards') {
        out.push(div('qs-skel-card', bone('qs-skel-line qs-skel-heading qs-w-60'), bone('qs-skel-line qs-w-90'), bone('qs-skel-line qs-w-70')));
      } else if (layout === 'form') {
        out.push(div('qs-skel-field', bone('qs-skel-line qs-skel-small qs-w-30'), bone('qs-skel-input')));
      } else {
        out.push(bone(`qs-skel-line ${WIDTHS[i % WIDTHS.length]}`));
      }
    }
    if (layout === 'table') out.unshift(div('qs-skel-row qs-skel-head', bone('qs-skel-cell qs-w-40'), bone('qs-skel-cell qs-w-30'), bone('qs-skel-cell qs-w-30'), div('qs-skel-cell qs-skel-end')));
    if (layout === 'form') out.push(div('qs-skel-actions', bone('qs-skel-button')));
    return out;
  }

  class QsLoading extends HTMLElement {
    static get observedAttributes() { return ['layout', 'rows', 'label', 'bare']; }

    connectedCallback() {
      this.setAttribute('role', 'status');
      this.setAttribute('aria-busy', 'true');
      this._render();
    }

    attributeChangedCallback() { if (this.isConnected) this._render(); }

    _render() {
      const asked = this.getAttribute('layout');
      const layout = asked in LAYOUTS ? asked : 'page';
      const n = parseInt(this.getAttribute('rows'), 10);
      const rows = Math.min(Math.max(Number.isFinite(n) ? n : LAYOUTS[layout], 1), 24);
      const bare = this.hasAttribute('bare');
      this.dataset.layout = layout;

      const label = document.createElement('span');
      label.className = 'qs-loading-label';
      label.textContent = this.getAttribute('label') || 'Loading…';

      const parts = body(layout, rows);
      const inner = layout === 'cards' ? div('qs-skel-grid', ...parts) : bare ? div('qs-skel-body', ...parts) : div('qs-skel-card', ...parts);
      this.replaceChildren(label, ...(bare ? [] : [bone('qs-skel-title')]), inner);
    }
  }

  customElements.define('qs-loading', QsLoading);
})();
