const incomeTaxRate = 0.20;
const pensionRate = 0.02;

// Elements
const salaryInput = document.getElementById('salaryInput');
const modeRadios = document.querySelectorAll('input[name="mode"]');
const pensionEnabled = document.getElementById('pensionEnabled');
const languageSelect = document.getElementById('language');

const currencySelect = document.getElementById('currencySelect');
const rateCard = document.getElementById('rateCard');
const autoRateEnabled = document.getElementById('autoRateEnabled');
const autoRateWrap = document.getElementById('autoRateWrap');
const exchangeRateInput = document.getElementById('exchangeRate');
const rateHint = document.getElementById('rateHint');

const employeePensionEl = document.getElementById('employeePension');
const incomeTaxEl = document.getElementById('incomeTax');
const netSalaryEl = document.getElementById('netSalary');
const grossSalaryEl = document.getElementById('grossSalary');
const employerPensionEl = document.getElementById('employerPension');
const totalCostEl = document.getElementById('totalCost');

const budgetTotalEl = document.getElementById('budgetTotal');
const pensionFundTotalEl = document.getElementById('pensionFundTotal');

// Labels
const labels = {
  subtitle: document.getElementById('subtitle'),
  langLabel: document.getElementById('langLabel'),
  pensionLabel: document.getElementById('pensionLabel'),
  grossLabel: document.getElementById('grossLabel'),
  netLabel: document.getElementById('netLabel'),
  amountLabel: document.getElementById('amountLabel'),
  rateLabel: document.getElementById('rateLabel'),
  autoRateLabel: document.getElementById('autoRateLabel'),
  resultTitle: document.getElementById('resultTitle'),
  employeePensionLabel: document.getElementById('employeePensionLabel'),
  incomeTaxLabel: document.getElementById('incomeTaxLabel'),
  netSalaryLabel: document.getElementById('netSalaryLabel'),
  grossSalaryLabel: document.getElementById('grossSalaryLabel'),
  employerPensionLabel: document.getElementById('employerPensionLabel'),
  totalCostLabel: document.getElementById('totalCostLabel'),
  budgetTotalLabel: document.getElementById('budgetTotalLabel'),
  pensionFundTotalLabel: document.getElementById('pensionFundTotalLabel'),
  budgetCodeLabel: document.getElementById('budgetCodeLabel'),
  footerText: document.getElementById('footerText'),
  pensionBankLink: document.getElementById('pensionBankLink'),
};

let currentLang = 'ka';

// NBG state
let usdRateGEL = null;        // number
let usdValidFromDate = null;  // string from API
let manualRateGEL = null;     // number

// ---------- Helpers ----------
function formatMoney(value) {
  // request: decimal point "." and thousand separator ","
  const n = Number(value || 0);
  const formatted = n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const suffix = currentLang === 'ka' ? ' ლარი' : ' GEL';
  return formatted + suffix;
}

function roundToTwo(value) {
  return Math.round(value * 100) / 100;
}

function validateInputNumber(value) {
  return !(isNaN(value) || value <= 0);
}

function setAllZeros() {
  employeePensionEl.textContent = formatMoney(0);
  incomeTaxEl.textContent = formatMoney(0);
  netSalaryEl.textContent = formatMoney(0);
  grossSalaryEl.textContent = formatMoney(0);
  employerPensionEl.textContent = formatMoney(0);
  totalCostEl.textContent = formatMoney(0);

  budgetTotalEl.textContent = formatMoney(0);
  pensionFundTotalEl.textContent = formatMoney(0);
}

// ---------- Translations ----------
const translations = {
  ka: {
    subtitle: 'გამოთვალე ხელფასი და გადასახადები საქართველოში',
    langLabel: 'ენა / Language:',
    pensionLabel: 'საპენსიო სქემაში მონაწილეობა:',
    grossLabel: 'დარიცხული ხელფასიდან',
    netLabel: 'ხელზე ასაღები ხელფასიდან',
    amountLabel: 'თანხა:',
    rateLabel: 'კურსი:',
    autoRateLabel: 'ავტომატური კურსი (NBG)',
    resultTitle: 'შედეგი',
    employeePensionLabel: 'დასაქმებულის საპენსიო შენატანი - 2%',
    incomeTaxLabel: 'საშემოსავლო გადასახადი - 20%',
    netSalaryLabel: 'ხელზე ასაღები ხელფასი',
    grossSalaryLabel: 'დარიცხული ხელფასი',
    employerPensionLabel: 'დამსაქმებელის საპენსიო შენატანი - 2%',
    totalCostLabel: 'ჯამური ხარჯი',
    budgetTotalLabel: '1) ბიუჯეტში გადასარიცხი ჯამური თანხა',
    pensionFundTotalLabel: '2) საპენსიო ფონდში გადასარიცხი ჯამური თანხა',
    budgetCodeLabel: 'სახაზინო კოდი:',
    footerText: '© 2025 ხელფასის კალკულატორი • უფასო ვერსია',
    pensionBankLink: 'საპენსიო ფონდის საბანკო ანგარიშები',
  },
  en: {
    subtitle: 'Calculate salary and taxes in Georgia',
    langLabel: 'Language:',
    pensionLabel: 'Pension scheme participation:',
    grossLabel: 'From gross salary',
    netLabel: 'From net salary',
    amountLabel: 'Amount:',
    rateLabel: 'Exchange rate:',
    autoRateLabel: 'Auto rate (NBG)',
    resultTitle: 'Results',
    employeePensionLabel: 'Employee pension contribution - 2%',
    incomeTaxLabel: 'Income tax - 20%',
    netSalaryLabel: 'Net Salary',
    grossSalaryLabel: 'Gross Salary',
    employerPensionLabel: 'Employer pension contribution - 2%',
    totalCostLabel: 'Total employment cost',
    budgetTotalLabel: '1) Total amount to transfer to the Budget',
    pensionFundTotalLabel: '2) Total amount to transfer to the Pension Fund',
    budgetCodeLabel: 'Treasury code:',
    footerText: '© 2025 Salary Calculator • Free version',
    pensionBankLink: 'Pension Fund Bank Accounts',
  }
};

function updateCurrencyOptions() {
  const opts = currencySelect.options;
  if (!opts || opts.length < 3) return;

  if (currentLang === 'ka') {
    opts[0].textContent = 'ლარი';
    opts[1].textContent = 'დოლარი';
    opts[2].textContent = 'სხვა ვალუტა';
  } else {
    opts[0].textContent = 'GEL';
    opts[1].textContent = 'USD';
    opts[2].textContent = 'Other Currency';
  }
}

function switchLanguage(lang) {
  currentLang = lang;
  const t = translations[lang];

  Object.keys(t).forEach((key) => {
    if (labels[key]) labels[key].textContent = t[key];
  });

  // pension option texts
  const pensionOptions = pensionEnabled.options;
  for (let i = 0; i < pensionOptions.length; i++) {
    pensionOptions[i].textContent = pensionOptions[i].dataset[lang];
  }

  // placeholders
  salaryInput.placeholder = lang === 'ka' ? 'შეიყვანე თანხა' : 'Enter amount';

  updateCurrencyOptions();
  updateRateUI();
  calculate();
}

// ---------- NBG Fetch ----------
async function fetchNbgUsdRate() {
  // USD official rate from NBG JSON API
  // Note: API returns rate and date; we show rate and validFromDate in hint.
  const url = 'https://nbg.gov.ge/gw/api/ct/monetarypolicy/currencies/en/json/?currencies=USD';
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('NBG request failed');
  const data = await res.json();

  const item = data?.[0]?.currencies?.[0];
  const rate = item?.rate;
  const date = data?.[0]?.date;

  if (typeof rate !== 'number') throw new Error('Invalid NBG rate');

  usdRateGEL = rate;
  usdValidFromDate = date || null;
}

// ---------- Rate UI / Logic ----------
function parseManualRate() {
  const raw = (exchangeRateInput.value || '').trim();
  // accept plain number like 2.73
  const n = Number(raw.replace(',', '.'));
  if (isNaN(n) || n <= 0) return null;
  return n;
}

function updateRateUI() {
  const currency = currencySelect.value;

  if (currency === 'GEL') {
    rateCard.style.display = 'none';
    return;
  }

  rateCard.style.display = 'block';

  if (currency === 'USD') {
    autoRateWrap.style.display = 'flex';
    autoRateEnabled.disabled = false;

    if (autoRateEnabled.checked) {
      exchangeRateInput.readOnly = true;
      exchangeRateInput.placeholder = '1 USD = X GEL';
    } else {
      exchangeRateInput.readOnly = false;
      exchangeRateInput.placeholder = currentLang === 'ka' ? 'ჩაწერე კურსი (მაგ: 2.75)' : 'Enter rate (e.g. 2.75)';
      rateHint.textContent = '';
    }
  }

  if (currency === 'OTHER') {
    // Manual only
    autoRateEnabled.checked = false;
    autoRateEnabled.disabled = true;
    autoRateWrap.style.display = 'none';

    exchangeRateInput.readOnly = false;
    exchangeRateInput.value = '';
    exchangeRateInput.placeholder = currentLang === 'ka'
      ? '1 ერთეული = X GEL (მაგ: 2.90)'
      : '1 unit = X GEL (e.g. 2.90)';
    rateHint.textContent = '';
  }
}

async function ensureUsdAutoRateShown() {
  if (currencySelect.value !== 'USD') return;
  if (!autoRateEnabled.checked) return;

  try {
    await fetchNbgUsdRate();
    // show full rate (not rounded by us)
    exchangeRateInput.value = `1 USD = ${usdRateGEL} GEL`;
    if (usdValidFromDate) {
      rateHint.textContent = currentLang === 'ka'
        ? `Valid from: ${usdValidFromDate}`
        : `Valid from: ${usdValidFromDate}`;
    } else {
      rateHint.textContent = '';
    }
  } catch (e) {
    exchangeRateInput.value = '';
    rateHint.textContent = currentLang === 'ka'
      ? 'კურსის მიღება ვერ მოხერხდა (NBG).'
      : 'Could not fetch rate (NBG).';
  }
}

function getEffectiveRateToGEL() {
  const currency = currencySelect.value;

  if (currency === 'GEL') return 1;

  if (currency === 'USD') {
    if (autoRateEnabled.checked) {
      return typeof usdRateGEL === 'number' ? usdRateGEL : null;
    }
    // manual USD rate
    const r = parseManualRate();
    return r;
  }

  // OTHER
  const r = parseManualRate();
  return r;
}

// ---------- Calculation ----------
function calculate() {
  const amount = parseFloat(salaryInput.value);

  // if empty, 0, or invalid => show zeros everywhere
  if (!validateInputNumber(amount)) {
    setAllZeros();
    return;
  }

  const pensionActive = pensionEnabled.value === 'yes';
  const mode = [...modeRadios].find(r => r.checked).value;

  const rate = getEffectiveRateToGEL();
  if (rate === null) {
    // can't compute until rate exists
    setAllZeros();
    return;
  }

  const amountGEL = amount * rate; // <-- main request: multiply by rate when USD/Other

  let gross, net, empPension, incomeTax, employerPension, totalCost;

  if (mode === 'gross') {
    gross = amountGEL;

    empPension = pensionActive ? gross * pensionRate : 0;
    incomeTax = roundToTwo(gross * (1 - (pensionActive ? pensionRate : 0)) * incomeTaxRate);
    net = roundToTwo(gross - empPension - incomeTax);

  } else {
    net = amountGEL;

    if (pensionActive) {
      // gross = net / 0.8 / 0.98  (same as net / (1 - 0.20 - 0.02))
      gross = roundToTwo(net / 0.8 / 0.98);
      empPension = roundToTwo(gross * pensionRate);
    } else {
      // gross = net / 0.8
      gross = roundToTwo(net / 0.8);
      empPension = 0;
    }

    incomeTax = roundToTwo(gross * (1 - (pensionActive ? pensionRate : 0)) * incomeTaxRate);
  }

  employerPension = pensionActive ? empPension : 0;
  totalCost = roundToTwo(gross + employerPension);

  // Results (GEL always)
  employeePensionEl.textContent = formatMoney(empPension);
  incomeTaxEl.textContent = formatMoney(incomeTax);
  netSalaryEl.textContent = formatMoney(net);
  grossSalaryEl.textContent = formatMoney(gross);
  employerPensionEl.textContent = formatMoney(employerPension);
  totalCostEl.textContent = formatMoney(totalCost);

  // Summary
  budgetTotalEl.textContent = formatMoney(incomeTax);
  pensionFundTotalEl.textContent = formatMoney(empPension + employerPension);
}

// ---------- Events ----------
languageSelect.addEventListener('change', (e) => switchLanguage(e.target.value));

function onAnyChange() {
  updateRateUI();
  ensureUsdAutoRateShown();
  calculate();
}

currencySelect.addEventListener('change', onAnyChange);
autoRateEnabled.addEventListener('change', onAnyChange);
exchangeRateInput.addEventListener('input', () => {
  manualRateGEL = parseManualRate();
  calculate();
});

modeRadios.forEach(r => r.addEventListener('change', calculate));
pensionEnabled.addEventListener('change', calculate);
salaryInput.addEventListener('input', calculate);

// ---------- Init ----------
switchLanguage('ka');
updateRateUI();
ensureUsdAutoRateShown();
setAllZeros();
