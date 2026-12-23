/* 16:3 Faith — gated app-store links.
 *
 * ACTIVATION RULE: a store link may exist only after that store's public
 * listing is live. Flip exactly one boolean below for the approved store.
 * Do not edit a URL, badge, mount point, or style to activate a store.
 */
const STORE_LINKS = { play: false, apple: false };

const STORE_LINK_DATA = {
  play: {
    label: 'Google Play',
    eyebrow: 'GET IT ON',
    href: 'https://play.google.com/store/apps/details?id=com.sixteen3.sanctuary',
    badge: 'google-play-custom.svg',
    alt: 'Get the 16:3 Faith app on Google Play',
  },
  apple: {
    label: 'App Store',
    eyebrow: 'Download on the',
    href: 'https://apps.apple.com/app/id6846653605',
    badge: 'app-store-custom.svg',
    alt: 'Download the 16:3 Faith app on the App Store',
  },
};

const assetBase = new URL('../img/store-badges/', import.meta.url);

function enabledStores() {
  return Object.keys(STORE_LINK_DATA).filter((key) => STORE_LINKS[key] === true);
}

function badgeAnchor(key) {
  const store = STORE_LINK_DATA[key];
  const anchor = document.createElement('a');
  anchor.className = `faith-store-badge faith-store-badge--${key}`;
  anchor.href = store.href;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.setAttribute('aria-label', store.alt);
  anchor.dataset.storeLink = key;

  const image = document.createElement('img');
  image.src = new URL(store.badge, assetBase).href;
  image.alt = '';
  image.width = 188;
  image.height = 56;
  image.loading = 'lazy';
  anchor.appendChild(image);
  return anchor;
}

function badgeRow(className) {
  const row = document.createElement('div');
  row.className = className;
  enabledStores().forEach((key) => row.appendChild(badgeAnchor(key)));
  return row;
}

function mountFooter(footer) {
  if (!footer || footer.querySelector('[data-faith-store-links="footer"]')) return;
  if (!enabledStores().length) return;
  const mount = document.createElement('div');
  mount.className = 'faith-store-links-footer';
  mount.dataset.faithStoreLinks = 'footer';
  mount.setAttribute('aria-label', 'Download the 16:3 Faith app');
  mount.appendChild(badgeRow('faith-store-links-row'));
  footer.appendChild(mount);
}

function mountHome(pastorSection) {
  if (!pastorSection || document.querySelector('[data-faith-store-links="home"]')) return;
  if (!enabledStores().length) return;

  const section = document.createElement('section');
  section.className = 'faith-store-links-home';
  section.dataset.faithStoreLinks = 'home';
  section.setAttribute('aria-labelledby', 'faith-store-links-title');
  section.innerHTML = `
    <p class="faith-store-links-kicker">The 16:3 Faith App</p>
    <h2 id="faith-store-links-title">Take the house with you.</h2>
    <p class="faith-store-links-copy">Music, the Word, films, prayer and the family — in your pocket, wherever the road goes.</p>
  `;
  section.appendChild(badgeRow('faith-store-links-row faith-store-links-row--home'));
  pastorSection.insertAdjacentElement('afterend', section);
}

function mountStoreLinks() {
  // The public web is the surface for store discovery. The native wrapper
  // already is the app, so it never advertises a store download to itself.
  if (document.documentElement.classList.contains('app-shell')) return;
  mountFooter(document.querySelector('.house-footer'));
  mountHome(document.querySelector('#meet-the-pastor'));
}

const storeLinkObserver = new MutationObserver(mountStoreLinks);
storeLinkObserver.observe(document.documentElement, { childList: true, subtree: true });
mountStoreLinks();

window.FaithStoreLinks = Object.freeze({
  config: Object.freeze({ ...STORE_LINKS }),
  mount: mountStoreLinks,
});
