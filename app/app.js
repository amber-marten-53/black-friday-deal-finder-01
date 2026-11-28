const controls = {
  q: document.querySelector('#search'),
  category: document.querySelector('#category'),
  store: document.querySelector('#store'),
  discount: document.querySelector('#discount'),
  sort: document.querySelector('#sort'),
};
const grid = document.querySelector('#deal-grid');
const emptyState = document.querySelector('#empty-state');
const activeFilters = document.querySelector('#active-filters');
const priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const sortModes = ['discount', 'price-asc', 'price-desc', 'name'];
const discountSteps = ['0', '20', '30', '40', '50', '60'];
const categoryTokens = {
  Accessories: 'AC',
  Audio: 'AU',
  Cameras: 'CA',
  'Computers & Tablets': 'PC',
  Gaming: 'GG',
  'Home & Kitchen': 'HK',
  Phones: 'PH',
  'Smart Home': 'SH',
  'TV & Home Theater': 'TV',
  Wearables: 'WR',
};
let offers = [];
let state = defaultState();

function defaultState() {
  return { q: '', category: '', store: '', discount: '0', sort: 'discount', max: '' };
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function externalLink(url, className, text) {
  const anchor = node('a', className, text);
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  return anchor;
}

function normalized(text) {
  return text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function choices(field) {
  return [...new Set(offers.map(offer => offer[field]))].sort((a, b) => a.localeCompare(b, 'en'));
}

function populateFilters() {
  for (const field of ['category', 'store']) {
    for (const value of choices(field)) {
      const count = offers.filter(offer => offer[field] === value).length;
      const option = node('option', '', `${value} (${count})`);
      option.value = value;
      controls[field].append(option);
    }
  }
  document.querySelector('#total-deals').textContent = offers.length;
  document.querySelector('#total-stores').textContent = choices('store').length;
  document.querySelector('#total-categories').textContent = choices('category').length;
}

function readUrlState() {
  const params = new URLSearchParams(location.search);
  const next = defaultState();
  next.q = (params.get('q') || '').trim().slice(0, 160);
  for (const field of ['category', 'store']) {
    const value = params.get(field) || '';
    if (choices(field).includes(value)) next[field] = value;
  }
  if (discountSteps.includes(params.get('discount'))) next.discount = params.get('discount');
  if (sortModes.includes(params.get('sort'))) next.sort = params.get('sort');
  if (params.get('max') === '50') next.max = '50';
  return next;
}

function syncControls() {
  for (const [field, control] of Object.entries(controls)) {
    if (control.value !== state[field]) control.value = state[field];
  }
}

function writeUrlState(replace) {
  const params = new URLSearchParams();
  const defaults = defaultState();
  for (const key of Object.keys(defaults)) {
    const value = key === 'q' ? state[key].trim() : state[key];
    if (value !== defaults[key]) params.set(key, value);
  }
  const query = params.toString();
  const target = location.pathname + (query ? '?' + query : '') + location.hash;
  if (target !== location.pathname + location.search + location.hash) {
    history[replace ? 'replaceState' : 'pushState'](null, '', target);
  }
}

function matchingOffers() {
  const terms = normalized(state.q).split(/\s+/).filter(Boolean);
  return offers.filter(offer => {
    const searchable = normalized(`${offer.name} ${offer.store} ${offer.category}`);
    return terms.every(term => searchable.includes(term))
      && (!state.category || offer.category === state.category)
      && (!state.store || offer.store === state.store)
      && offer.discount >= Number(state.discount)
      && (!state.max || offer.sale < Number(state.max));
  });
}

function sortOffers(items) {
  return items.sort((a, b) => {
    let order = 0;
    if (state.sort === 'discount') order = b.discount - a.discount || a.sale - b.sale;
    if (state.sort === 'price-asc') order = a.sale - b.sale;
    if (state.sort === 'price-desc') order = b.sale - a.sale;
    if (state.sort === 'name') order = a.name.localeCompare(b.name, 'en');
    return order || a.id.localeCompare(b.id, 'en');
  });
}

function readableCheckTime(iso) {
  const [date, clock] = iso.replace('Z', '').split('T');
  const [year, month, day] = date.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day} ${months[Number(month) - 1]} ${year} · ${clock.slice(0, 5)} UTC`;
}

function renderCard(offer) {
  const card = node('article', 'deal-card');
  card.id = offer.id;
  card.dataset.category = offer.category;
  card.dataset.price = offer.sale;
  card.dataset.discount = offer.discount;
  const top = node('div', 'card-top');
  const token = node('span', 'category-token', categoryTokens[offer.category] || 'DL');
  token.setAttribute('aria-hidden', 'true');
  const badge = node('span', 'discount-badge', `−${offer.discount}%`);
  badge.setAttribute('aria-label', `${offer.discount}% below source reference price`);
  top.append(token, node('span', 'card-category', offer.category), badge);
  const title = node('h3', '', offer.name);
  title.id = `${offer.id}-title`;
  card.setAttribute('aria-labelledby', title.id);
  const priceRow = node('div', 'price-row');
  const reference = node('span', 'reference-price', 'Ref. ');
  reference.append(node('s', '', priceFormat.format(offer.usual)));
  priceRow.append(node('span', 'sale-price', priceFormat.format(offer.sale)), reference);
  const signal = node('p', 'deal-signal');
  const caution = offer.discount >= 55 || offer.discount < 25;
  if (caution) signal.classList.add('caution');
  signal.append(node('span', 'signal-label', caution ? 'READ WITH CONTEXT' : 'LISTED PRICE CUT'), document.createTextNode(offer.signal));
  const checked = node('p', 'check-time', 'SOURCE CHECKED ');
  const timestamp = node('time', '', readableCheckTime(offer.checkedAt));
  timestamp.dateTime = offer.checkedAt;
  timestamp.title = offer.checkedAt;
  checked.append(timestamp);
  const actions = node('div', 'card-actions');
  const productLink = externalLink(offer.url, 'store-link', 'View at store');
  productLink.setAttribute('aria-label', `View ${offer.name} at ${offer.store} (opens in a new tab)`);
  const arrow = node('span', '', '↗');
  arrow.setAttribute('aria-hidden', 'true');
  productLink.append(arrow);
  const sourceLink = externalLink(offer.source, 'source-link', 'Source: CNET ↗');
  sourceLink.setAttribute('aria-label', `${offer.sourceName} for ${offer.name} (opens in a new tab)`);
  actions.append(productLink, sourceLink);
  const evidence = node('details', 'price-evidence');
  evidence.append(node('summary', '', 'Price evidence'), node('p', '', offer.evidence));
  card.append(top, title, node('p', 'card-store', offer.store), priceRow,
    node('p', 'savings', `Save ${priceFormat.format(offer.usual - offer.sale)} vs. source reference`),
    signal, checked, actions, evidence);
  return card;
}

function renderActiveFilters() {
  activeFilters.replaceChildren();
  const labels = {
    q: state.q.trim() ? `Search: ${state.q.trim()}` : '',
    category: state.category,
    store: state.store,
    discount: state.discount === '0' ? '' : `${state.discount}%+ discount`,
    max: state.max ? 'Under $50' : '',
  };
  for (const [field, label] of Object.entries(labels)) {
    if (!label) continue;
    const chip = node('button', 'filter-chip', label);
    chip.type = 'button';
    chip.setAttribute('aria-label', `Remove filter: ${label}`);
    const cross = node('span', '', '×');
    cross.setAttribute('aria-hidden', 'true');
    chip.append(cross);
    chip.addEventListener('click', () => {
      state[field] = defaultState()[field];
      updateView();
      const target = controls[field] || document.querySelector('#reset');
      (target.getClientRects().length ? target : document.querySelector('#mobile-filter-toggle')).focus();
    });
    activeFilters.append(chip);
  }
  const count = Object.values(labels).filter(Boolean).length;
  document.querySelector('#mobile-filter-label').textContent = count ? `Filter offers (${count} active)` : 'Filter offers';
}

function renderResults() {
  const visible = sortOffers(matchingOffers());
  const fragment = document.createDocumentFragment();
  for (const offer of visible) fragment.append(renderCard(offer));
  grid.replaceChildren(fragment);
  grid.setAttribute('aria-busy', 'false');
  emptyState.hidden = visible.length > 0;
  document.querySelector('#result-count').textContent = visible.length;
  const filtered = visible.length !== offers.length;
  document.querySelector('#result-label').textContent = filtered ? `of ${offers.length} offers` : 'offers to explore';
  document.querySelector('#result-status').textContent = `${visible.length} of ${offers.length} offers shown.`;
  renderActiveFilters();
}

function updateView(replace = false) {
  syncControls();
  writeUrlState(replace);
  renderResults();
}

function resetFilters() {
  state = defaultState();
  updateView();
}

function connectControls() {
  document.querySelector('#filters-form').addEventListener('submit', event => event.preventDefault());
  for (const [field, control] of Object.entries(controls)) {
    control.addEventListener(field === 'q' ? 'input' : 'change', () => {
      state[field] = field === 'q' ? control.value.slice(0, 160) : control.value;
      updateView(field === 'q');
    });
  }
  document.querySelector('#reset').addEventListener('click', resetFilters);
  document.querySelector('#empty-reset').addEventListener('click', resetFilters);
  document.querySelector('#mobile-filter-toggle').addEventListener('click', event => {
    const expanded = document.querySelector('.filters').classList.toggle('is-expanded');
    event.currentTarget.setAttribute('aria-expanded', String(expanded));
    document.querySelector('#mobile-filter-icon').textContent = expanded ? '−' : '+';
  });
  for (const button of document.querySelectorAll('[data-preset]')) {
    button.addEventListener('click', () => {
      state = defaultState();
      if (button.dataset.preset === 'audio') Object.assign(state, { category: 'Audio', discount: '30' });
      if (button.dataset.preset === 'under50') Object.assign(state, { max: '50', sort: 'price-asc' });
      if (button.dataset.preset === 'bigcuts') state.discount = '50';
      updateView();
    });
  }
  window.addEventListener('popstate', () => {
    state = readUrlState();
    syncControls();
    renderResults();
  });
}

async function startLedger() {
  try {
    const response = await fetch('./deals.json');
    if (!response.ok) throw new Error('The local deal file is unavailable.');
    offers = await response.json();
    if (!Array.isArray(offers) || offers.length !== 57) throw new Error('The ledger must hold 57 offers.');
    populateFilters();
    state = readUrlState();
    connectControls();
    updateView(true);
  } catch (error) {
    grid.replaceChildren();
    grid.setAttribute('aria-busy', 'false');
    document.querySelector('#load-error').hidden = false;
    document.querySelector('#result-count').textContent = '0';
    console.error(error.message);
  }
}

startLedger();
