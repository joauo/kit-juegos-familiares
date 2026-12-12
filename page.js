// Set localized file paths here when the artwork is ready.
const media = {
  en: { hero: './media/hero-family-holiday-games-kit.jpg' },
  es: {
    hero: './media/hero-kit-juegos-familiares-es-final.png?v=1',
    gincana: './media/bonus-busqueda-tesoro-familiar-es.jpg',
    historias: './media/bonus-2-tarjetas-historias-comprimida.png',
    amigoSecreto: './media/bonus-amigo-invisible-pistas-es.jpg',
    capsula: './media/bonus-capsula-tiempo-ano-nuevo-es.jpg',
    extras: './media/bonus-juegos-fiesta-sin-imprimir-es.jpg',
    garantia: './media/garantia-7-dias-es.jpg',
    planoBasico: './media/plano-basico-es.jpg',
    planoCompleto: './media/plano-completo-es.jpg'
  }
};
const language = document.documentElement.lang;
const sources = media[language];
const addAssetFallback = image => {
  image.addEventListener('error', () => {
    if (!image.src.endsWith('.jpg')) return;
    image.onerror = null;
    image.src = image.src.replace(/\.jpg$/, '.png');
  }, { once: true });
};

// Prioritize every local visual so the sales page never reveals empty image slots first.
document.querySelectorAll('img').forEach(image => {
  addAssetFallback(image);
  image.loading = 'eager';
  image.fetchPriority = 'high';
});

if (sources.hero) {
  const hero = document.querySelector('#hero-video');
  if (hero) {
    const image = document.createElement('img');
    addAssetFallback(image);
    image.src = sources.hero;
    image.alt = language === 'es' ? 'Kit digital de juegos familiares para Navidad y Año Nuevo' : 'Family Holiday Games Kit with Christmas and New Year\'s Eve editions';
    image.loading = 'eager';
    image.fetchPriority = 'high';
    image.decoding = 'async';
    hero.replaceChildren(image);
    hero.classList.add('hero-mockup');
  }
}

// Prices are defined in USD and displayed in the visitor's local currency.
const basePrices = { basic: 10, complete: 21.90, special: 15.90 };
const checkoutUrls = {
  basic: 'https://pay.hotmart.com/L108897809V?off=93yyik1p&checkoutMode=10&_gl=1*1ekvef9*_gcl_au*MTAxOTQxNDAzOS4xNzk2OTIxMDI4*FPAU*MTAxOTQxNDAzOS4xNzk2OTIxMDI4*_ga*MTMzNDQ1ODI0OS4xNzk2OTIxMDI0*_ga_GQH2V1F11Q*czE3OTcwMjQ4ODUkbzgkZzEkdDE3OTcwMjQ2OTkkajIwJGwwJGg2OTg5OTM5NzE.&bid=1797025472750',
  special: 'https://pay.hotmart.com/L108897809V?off=vy6iz60k&checkoutMode=10&_gl=1*tnph31*_gcl_au*MTAxOTQxNDAzOS4xNzk2OTIxMDI4*FPAU*MTAxOTQxNDAzOS4xNzk2OTIxMDI4*_ga*MTMzNDQ1ODI0OS4xNzk2OTIxMDI0*_ga_GQH2V1F11Q*czE3OTcwMjQ4ODUkbzgkZzEkdDE3OTcwMjQ3NDQkajE1JGwwJGg2OTg5OTM5NzE.&bid=1797025480230',
  complete: 'https://pay.hotmart.com/L108897809V?off=40ogqvwm&checkoutMode=10&_gl=1*ua24qy*_gcl_au*MTAxOTQxNDAzOS4xNzk2OTIxMDI4*FPAU*MTAxOTQxNDAzOS4xNzk2OTIxMDI4*_ga*MTMzNDQ1ODI0OS4xNzk2OTIxMDI0*_ga_GQH2V1F11Q*czE3OTcwMjQ4ODUkbzgkZzEkdDE3OTcwMjU0ODAkajkkbDAkaDY5ODk5Mzk3MQ..&bid=1797025488391'
};
const fallbackCurrencies = {
  USD: ['US', 'CA', 'AU', 'NZ', 'MX', 'AR', 'BO', 'CL', 'CO', 'CR', 'DO', 'EC', 'GT', 'HN', 'NI', 'PA', 'PE', 'PR', 'PY', 'SV', 'UY', 'VE'],
  EUR: ['AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK'],
  GBP: ['GB'],
  COP: ['CO'], CLP: ['CL'], ARS: ['AR'], PEN: ['PE'], MXN: ['MX']
};
const currencyForLocale = () => {
  const region = (navigator.language || '').split('-')[1]?.toUpperCase();
  return Object.entries(fallbackCurrencies).find(([, regions]) => regions.includes(region))?.[0] || 'USD';
};
const formatPrice = (amount, currency) => new Intl.NumberFormat(navigator.language || 'en-US', {
  style: 'currency', currency, maximumFractionDigits: 2
}).format(amount);
const showPrices = (currency, rates = {}) => {
  document.querySelectorAll('.plan .price').forEach((node, index) => {
    const key = index === 0 ? 'basic' : 'complete';
    node.textContent = formatPrice(basePrices[key] * (rates[currency] || 1), currency);
  });
  const modalCopy = document.querySelector('#upgrade .sub');
  if (modalCopy) modalCopy.innerHTML = language === 'es'
    ? `Llévate las dos ediciones y los cinco extras con un solo pago de <strong>${formatPrice(basePrices.special * (rates[currency] || 1), currency)}</strong>.`
    : `Get both holiday editions and all five bonuses with a one-time payment of <strong>${formatPrice(basePrices.special * (rates[currency] || 1), currency)}</strong>.`;
};
const applyLocalPricing = async () => {
  let currency = currencyForLocale();
  try {
    const response = await fetch('/api/geo');
    if (response.ok) currency = (await response.json()).currency || currency;
  } catch { /* Local preview uses browser locale. */ }
  let rates = {};
  if (currency !== 'USD') {
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD');
      if (response.ok) rates = await response.json().then(data => data.rates || {});
    } catch { /* Keep USD if the exchange-rate service is unavailable. */ }
  }
  // Never display a local currency with an unconverted USD amount.
  if (currency !== 'USD' && !rates[currency]) currency = 'USD';
  showPrices(currency, rates);
};
applyLocalPricing();

if (language === 'es') {
  const basicPlan = document.querySelector('.plan:not(.complete)');
  const firstItem = basicPlan?.querySelector('li');
  if (firstItem) firstItem.textContent = '60 juegos y actividades (30 de Navidad + 30 de Año Nuevo)';
}

document.querySelectorAll('[data-media]').forEach(slot => {
  if (slot.querySelector('img')) return;
  const source = sources[slot.dataset.media];
  if (!source) return;
  const image = document.createElement('img');
  addAssetFallback(image);
  image.src = source;
  image.alt = slot.dataset.alt || '';
  image.loading = 'eager';
  image.fetchPriority = 'high';
  image.decoding = 'async';
  slot.append(image);
});

document.querySelectorAll('.carousel-track').forEach(track => {
  const loop = track.firstElementChild.cloneNode(true);
  loop.setAttribute('aria-hidden', 'true');
  track.append(loop);
});

const countdown = document.querySelector('#christmas-count');
const date = new Date();
const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
const year = date.getMonth() === 11 && date.getDate() > 25
  ? date.getFullYear() + 1
  : date.getFullYear();
const christmas = Date.UTC(year, 11, 25);
const days = Math.ceil((christmas - today) / 86400000);
countdown.textContent = language === 'es'
  ? (days === 1 ? 'Falta 1 día para Navidad' : `Faltan ${days} días para Navidad`)
  : (days === 1 ? '1 day until Christmas' : `${days} days until Christmas`);

const upgrade = document.querySelector('#upgrade');
const modalStatus = document.querySelector('#modal-status');
const offerWheel = document.querySelector('#offer-wheel');
const wheelStage = document.querySelector('#wheel-stage');
const wheelResult = document.querySelector('#wheel-result');
const wheelSpecial = document.querySelector('#wheel-special');
const spinWheel = document.querySelector('#spin-wheel');
let wheelTimer;
document.querySelector('#basic').addEventListener('click', () => {
  modalStatus.textContent = '';
  clearTimeout(wheelTimer);
  offerWheel.classList.remove('is-spinning');
  offerWheel.classList.remove('is-finished');
  wheelStage.hidden = false;
  wheelResult.hidden = true;
  wheelSpecial.disabled = true;
  spinWheel.disabled = false;
  spinWheel.textContent = '🎉 Girar ruleta';
  upgrade.showModal();
});
const spinOffer = () => {
  if (spinWheel.disabled) return;
  spinWheel.disabled = true;
  spinWheel.textContent = 'La ruleta está girando…';
  offerWheel.classList.remove('is-spinning');
  void offerWheel.offsetWidth;
  offerWheel.classList.add('is-spinning');
  wheelTimer = setTimeout(() => {
    offerWheel.classList.add('is-finished');
    wheelStage.hidden = true;
    wheelResult.hidden = false;
    wheelSpecial.disabled = false;
    const burst = document.createElement('div');
    burst.className = 'confetti-burst';
    for (let i = 0; i < 290; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      const angle = Math.random() * Math.PI * 2;
      const distance = 110 + Math.random() * 560;
      piece.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
      piece.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
      piece.style.setProperty('--spin', `${360 + Math.random() * 1080}deg`);
      piece.style.setProperty('--size', `${6 + Math.random() * 8}px`);
      piece.style.animationDelay = `${Math.random() * .18}s`;
      burst.append(piece);
    }
    wheelResult.append(burst);
  }, 3000);
};
spinWheel.addEventListener('click', spinOffer);
offerWheel.addEventListener('click', spinOffer);
document.querySelector('#close-upgrade').addEventListener('click', () => upgrade.close());

document.querySelectorAll('[data-checkout]').forEach(button => {
  button.addEventListener('click', () => {
    const url = checkoutUrls[button.dataset.checkout];
    if (url) window.location.assign(url);
  });
});

document.querySelectorAll('[data-language]').forEach(link => {
  const url = new URL(link.href);
  url.search = location.search;
  url.hash = location.hash;
  link.href = url.href;
});
document.querySelectorAll('[data-language][lang="en"]').forEach(link => link.remove());



