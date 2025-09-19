let rawData = [];
let filteredData = [];

let chartMonthlyRevenue, chartCategoryTransactions, chartCityRevenue, chartWeekdayTransactions;

document.getElementById('file-input').addEventListener('change', handleFile);
document.getElementById('filter-year').addEventListener('change', applyFilters);
document.getElementById('filter-month').addEventListener('change', applyFilters);
document.getElementById('filter-city').addEventListener('change', applyFilters);

document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
document.getElementById('btn-export-pdf').addEventListener('click', exportPDF);

function handleFile(evt) {
  const file = evt.target.files[0];
  const reader = new FileReader();
  reader.onload = function(e) {
    const data = e.target.result;
    let workbook;
    if (file.name.endsWith('.csv')) {
      workbook = XLSX.read(data, { type: 'string' });
    } else {
      workbook = XLSX.read(data, { type: 'binary' });
    }
    const wsName = workbook.SheetNames[0];
    const ws = workbook.Sheets[wsName];
    rawData = XLSX.utils.sheet_to_json(ws, { defval: '' });
    initFilters();
    applyFilters();
  };
  if (file.name.endsWith('.csv')) reader.readAsText(file);
  else reader.readAsBinaryString(file);
}

function initFilters() {
  const years = new Set(), months = new Set(), cities = new Set();
  rawData.forEach(r => {
    const d = new Date(r.Date);
    if (!isNaN(d)) {
      years.add(d.getFullYear());
      months.add(d.getMonth() + 1);
    }
    if (r.City) cities.add(r.City);
  });
  populateSelect('filter-year', Array.from(years).sort().map(y => y.toString()));
  populateSelect('filter-month', Array.from(months).sort().map(m => m.toString()));
  populateSelect('filter-city', Array.from(cities).sort());
}

function populateSelect(selectId, values) {
  const sel = document.getElementById(selectId);
  sel.innerHTML = '<option value="All">All</option>';
  values.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.text = v;
    sel.appendChild(opt);
  });
}

function applyFilters() {
  const yr = document.getElementById('filter-year').value;
  const mo = document.getElementById('filter‑month').value;
  const ct = document.getElementById('filter‑city').value;

  filteredData = rawData.filter(r => {
    const d = new Date(r.Date);
    if (isNaN(d)) return false;
    if (yr !== 'All' && d.getFullYear().toString() !== yr) return false;
    if (mo !== 'All' && (d.getMonth() + 1).toString() !== mo) return false;
    if (ct !== 'All' && r.City !== ct) return false;
    return true;
  });

  updateSummaries();
  renderCharts();
  fillTable();
}

function updateSummaries() {
  const totalTransactions = filteredData.length;
  const totalQty = filteredData.reduce((s, r) => s + (Number(r.Quantity) || 0), 0);
  const totalRevenue = filteredData.reduce((s, r) => s + (Number(r.Revenue) || 0), 0);
  const totalProfit = filteredData.reduce((s, r) => s + (Number(r.Profit) || 0), 0);

  document.getElementById('summary-transactions').textContent = totalTransactions;
  document.getElementById('summary-qty').textContent = totalQty;
  document.getElementById('summary-revenue').textContent = '$' + totalRevenue.toFixed(2);
  document.getElementById('summary-profit').textContent = '$' + totalProfit.toFixed(2);
}

// (Functions for renderCharts, renderMonthlyRevenue, renderCategoryTransactions, etc., same as before…)
