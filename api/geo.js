const countryCurrencies = {
  GB: 'GBP',
  AT: 'EUR', BE: 'EUR', CY: 'EUR', DE: 'EUR', EE: 'EUR', ES: 'EUR', FI: 'EUR', FR: 'EUR', GR: 'EUR', IE: 'EUR', IT: 'EUR', LT: 'EUR', LU: 'EUR', LV: 'EUR', MT: 'EUR', NL: 'EUR', PT: 'EUR', SI: 'EUR', SK: 'EUR',
  CO: 'COP', CL: 'CLP', AR: 'ARS', PE: 'PEN', MX: 'MXN'
};

export default function handler(request, response) {
  const country = (request.headers['x-vercel-ip-country'] || '').toUpperCase();
  response.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  response.status(200).json({ country, currency: countryCurrencies[country] || 'USD' });
}

