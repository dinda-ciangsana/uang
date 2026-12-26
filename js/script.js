const financeForm = document.getElementById('financeForm');
const goalForm = document.getElementById('goalForm');
const expenseFields = [...document.querySelectorAll('.expense')];
let latestSimulation = null;

const money = value => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(Math.max(0, value || 0));

function readNumber(id) {
  return Number(document.getElementById(id).value);
}

function showMessage(id, message, isError = true) {
  const element = document.getElementById(id);
  element.textContent = message;
  element.style.color = isError ? '#b34e42' : '#286b4e';
}

function validateFinanceForm() {
  const income = readNumber('income');
  const expenses = expenseFields.map(field => Number(field.value));
  const percentages = [
    readNumber('savingPercent'),
    readNumber('investPercent'),
    readNumber('flexPercent')
  ];

  document.querySelectorAll('#financeForm input').forEach(input => input.classList.remove('invalid'));

  if (!Number.isFinite(income) || income <= 0) {
    document.getElementById('income').classList.add('invalid');
    showMessage('formMessage', 'Pemasukan harus diisi dengan angka lebih besar dari nol.');
    document.getElementById('income').focus();
    return null;
  }

  for (let i = 0; i < expenses.length; i++) {
    if (!Number.isFinite(expenses[i]) || expenses[i] < 0 || expenseFields[i].value === '') {
      expenseFields[i].classList.add('invalid');
      showMessage('formMessage', 'Pastikan semua pengeluaran diisi dengan angka nol atau lebih.');
      expenseFields[i].focus();
      return null;
    }
  }

  const percentageIds = ['savingPercent', 'investPercent', 'flexPercent'];
  for (let i = 0; i < percentages.length; i++) {
    if (!Number.isFinite(percentages[i]) || percentages[i] < 0 || percentages[i] > 100) {
      document.getElementById(percentageIds[i]).classList.add('invalid');
      showMessage('formMessage', 'Persentase alokasi harus berada di antara 0 sampai 100%.');
      document.getElementById(percentageIds[i]).focus();
      return null;
    }
  }

  if (percentages.reduce((sum, value) => sum + value, 0) !== 100) {
    showMessage('formMessage', 'Total alokasi tabungan, investasi, dan dana fleksibel harus tepat 100%.');
    return null;
  }

  const totalExpense = expenses.reduce((sum, value) => sum + value, 0);
  if (totalExpense > income) {
    showMessage('formMessage', 'Total pengeluaran melebihi pemasukan. Periksa kembali data sebelum memproses.');
    return null;
  }

  return {
    income,
    expenses: totalExpense,
    balance: income - totalExpense,
    saving: (income - totalExpense) * percentages[0] / 100,
    invest: (income - totalExpense) * percentages[1] / 100,
    flex: (income - totalExpense) * percentages[2] / 100,
    percentages
  };
}

function renderSimulation(data) {
  document.getElementById('resultIncome').textContent = money(data.income);
  document.getElementById('resultExpense').textContent = money(data.expenses);
  document.getElementById('resultBalance').textContent = money(data.balance);
  document.getElementById('resultSaving').textContent = money(data.saving);
  document.getElementById('resultInvest').textContent = money(data.invest);
  document.getElementById('resultFlex').textContent = money(data.flex);

  document.getElementById('savingBar').style.width = `${data.percentages[0]}%`;
  document.getElementById('investBar').style.width = `${data.percentages[1]}%`;
  document.getElementById('flexBar').style.width = `${data.percentages[2]}%`;

  document.getElementById('projection6').textContent = money(data.saving * 6);
  document.getElementById('projection12').textContent = money(data.saving * 12);
  document.getElementById('projection24').textContent = money(data.saving * 24);
  document.getElementById('resultStatus').textContent = 'Data berhasil diproses';
}

financeForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = validateFinanceForm();
  if (!data) return;

  latestSimulation = data;
  renderSimulation(data);
  showMessage('formMessage', 'Simulasi berhasil dihitung. Hasil tersedia pada bagian Ringkasan Simulasi.', false);
  document.getElementById('simulasi').scrollIntoView({ behavior: 'smooth' });
});

financeForm.addEventListener('reset', () => {
  window.setTimeout(() => {
    latestSimulation = null;
    financeForm.querySelectorAll('input').forEach(input => input.classList.remove('invalid'));
    showMessage('formMessage', '');
    document.getElementById('resultStatus').textContent = 'Menunggu data';
    ['resultIncome', 'resultExpense', 'resultBalance', 'resultSaving', 'resultInvest', 'resultFlex',
      'projection6', 'projection12', 'projection24'].forEach(id => {
      document.getElementById(id).textContent = 'Rp0';
    });
    ['savingBar', 'investBar', 'flexBar'].forEach(id => {
      document.getElementById(id).style.width = '0%';
    });
  }, 0);
});

goalForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('goalName').value.trim();
  const amountInput = document.getElementById('goalAmount');
  const amount = Number(amountInput.value);
  amountInput.classList.remove('invalid');

  if (!name) {
    showMessage('goalMessage', 'Nama target harus diisi.');
    document.getElementById('goalName').focus();
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    amountInput.classList.add('invalid');
    showMessage('goalMessage', 'Nominal target harus lebih besar dari nol.');
    amountInput.focus();
    return;
  }
  if (!latestSimulation) {
    showMessage('goalMessage', 'Proses simulasi keuangan terlebih dahulu pada bagian Data Keuangan.');
    return;
  }
  if (latestSimulation.saving <= 0) {
    showMessage('goalMessage', 'Alokasi tabungan saat ini nol. Atur persentase tabungan terlebih dahulu.');
    return;
  }

  const months = Math.ceil(amount / latestSimulation.saving);
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  const duration = [
    years ? `${years} tahun` : '',
    remainingMonths ? `${remainingMonths} bulan` : ''
  ].filter(Boolean).join(' ');

  document.getElementById('goalResult').textContent = `${months} bulan`;
  document.getElementById('goalDescription').textContent =
    `Target "${name}" sebesar ${money(amount)} diperkirakan tercapai dalam ${duration || 'kurang dari satu bulan'}, dengan tabungan ${money(latestSimulation.saving)} setiap bulan.`;
  showMessage('goalMessage', 'Estimasi target berhasil dihitung.', false);
});

document.querySelectorAll('input').forEach(input => {
  input.addEventListener('input', () => input.classList.remove('invalid'));
});
