// ─── CURRENCIES LIST ──────────────────────────────────────────────────────────
const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD', 'CNY', 'INR',
  'BRL', 'MXN', 'SGD', 'HKD', 'NOK', 'SEK', 'DKK', 'ZAR', 'KES', 'RWF',
  'NGN', 'EGP', 'TZS', 'UGX', 'GHS', 'AED', 'SAR', 'TRY', 'PLN', 'CZK',
];

// ─── POPULATE SELECTS ─────────────────────────────────────────────────────────
function populateSelects() {
  const from = document.getElementById('from-currency');
  const to   = document.getElementById('to-currency');
  CURRENCIES.forEach(c => {
    from.innerHTML += `<option value="${c}" ${c === 'USD' ? 'selected' : ''}>${c}</option>`;
    to.innerHTML   += `<option value="${c}" ${c === 'RWF' ? 'selected' : ''}>${c}</option>`;
  });
}

// ─── SWAP ─────────────────────────────────────────────────────────────────────
function swapCurrencies() {
  const from = document.getElementById('from-currency');
  const to   = document.getElementById('to-currency');
  const tmp  = from.value;
  from.value = to.value;
  to.value   = tmp;
  hideResult();
}

// ─── QUICK PAIR ───────────────────────────────────────────────────────────────
function quickPair(from, to) {
  document.getElementById('from-currency').value = from;
  document.getElementById('to-currency').value   = to;
  convert();
}

// ─── CONVERT ─────────────────────────────────────────────────────────────────
async function convert() {
  const amount = parseFloat(document.getElementById('amount').value);
  const from   = document.getElementById('from-currency').value;
  const to     = document.getElementById('to-currency').value;

  if (isNaN(amount) || amount <= 0) {
    showError('Please enter a valid amount greater than 0.');
    return;
  }

  // Same currency — rate is 1
  if (from === to) {
    showResult(amount, from, to, 1);
    return;
  }

  setLoading(true);
  hideResult();
  hideError();

  try {
    const res  = await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const data = await res.json();
    const rate = data.rates[to];

    if (!rate) throw new Error(`Rate not found for ${to}`);

    showResult(amount, from, to, rate);
  } catch (err) {
    showError(`Could not fetch rates: ${err.message}. Check your internet connection.`);
  } finally {
    setLoading(false);
  }
}

// ─── POPULAR PAIRS RATES ──────────────────────────────────────────────────────
async function loadPopularRates() {
  try {
    // USD-based pairs
    const res  = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    if (!res.ok) return;
    const data = await res.json();

    setRate('USD', 'EUR', data.rates['EUR']);
    setRate('USD', 'GBP', data.rates['GBP']);
    setRate('USD', 'RWF', data.rates['RWF']);

    // EUR/JPY needs a separate call
    const res2  = await fetch('https://api.exchangerate-api.com/v4/latest/EUR');
    if (!res2.ok) return;
    const data2 = await res2.json();
    setRate('EUR', 'JPY', data2.rates['JPY']);
  } catch {
    // Silently fail — rate chips are non-critical
  }
}

function setRate(from, to, rate) {
  const el = document.getElementById(`rate-${from}-${to}`);
  if (el && rate) {
    el.textContent = rate < 1 ? rate.toFixed(4) : rate.toFixed(2);
    el.classList.remove('loading-rate');
  }
}

// ─── UI HELPERS ───────────────────────────────────────────────────────────────
function showResult(amount, from, to, rate) {
  const converted = amount * rate;
  const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
  document.getElementById('result-amount').textContent = `${fmt.format(converted)} ${to}`;
  document.getElementById('result-rate').textContent   = `1 ${from} = ${rate.toFixed(6)} ${to}`;
  document.getElementById('result-box').classList.add('show');
}

function hideResult() {
  document.getElementById('result-box').classList.remove('show');
}

function showError(msg) {
  document.getElementById('error-msg').textContent = msg;
  document.getElementById('error-box').classList.add('show');
}

function hideError() {
  document.getElementById('error-box').classList.remove('show');
}

function setLoading(state) {
  const btn = document.getElementById('convert-btn');
  btn.disabled = state;
  document.getElementById('spinner').classList.toggle('show', state);
  document.getElementById('btn-text').textContent = state ? 'Fetching rates...' : 'Convert';
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
populateSelects();
loadPopularRates();

// Convert on Enter key
document.getElementById('amount').addEventListener('keydown', e => {
  if (e.key === 'Enter') convert();
});