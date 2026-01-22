const denominations = [
    { label: "₱50 Peso Bill", val: 50, id: "p50" },
    { label: "₱100 Peso Bill", val: 100, id: "p100" },
    { label: "₱150 Peso Bill", val: 150, id: "p150" },
    { label: "₱200 Peso Bill", val: 200, id: "p200" },
    { label: "₱500 Peso Bill", val: 500, id: "p500" },
    { label: "₱1,000 Peso Bill", val: 1000, id: "p1000" }
];

const quotes = [
    "Ang perang tinatabi, sa oras ng gipit ay may kukunin.",
    "Barya-barya kapag naipon, ginhawa ang baon.",
    "Every peso counts towards your big dream!",
    "Success is a series of small wins."
];

let savedData = JSON.parse(localStorage.getItem('iponMasterData')) || {};
let targetGoal = localStorage.getItem('monthlyGoal') || 0;

function init() {
    document.getElementById('target-input').value = targetGoal;
    document.getElementById('daily-quote').innerText = quotes[Math.floor(Math.random() * quotes.length)];
    
    const headerRow = document.getElementById('header-row');
    const tbody = document.getElementById('table-body');

    // Days 1-31
    for (let i = 1; i <= 31; i++) {
        let th = document.createElement('th');
        th.innerText = i;
        headerRow.appendChild(th);
    }

    // Table Rows
    denominations.forEach(item => {
        let row = document.createElement('tr');
        let labelTd = document.createElement('td');
        labelTd.className = 'fixed-col';
        labelTd.innerText = item.label;
        row.appendChild(labelTd);

        for (let day = 1; day <= 31; day++) {
            let td = document.createElement('td');
            td.className = 'check-cell';
            let cb = document.createElement('input');
            cb.type = 'checkbox';
            const key = `${item.id}-d${day}`;

            if (savedData[key]) {
                cb.checked = true;
                td.classList.add('active');
            }

            cb.onchange = () => {
                savedData[key] = cb.checked;
                td.classList.toggle('active', cb.checked);
                localStorage.setItem('iponMasterData', JSON.stringify(savedData));
                updateStats();
            };

            td.appendChild(cb);
            row.appendChild(td);
        }
        tbody.appendChild(row);
    });

    updateStats();
}

function updateStats() {
    let total = 0;
    let daysWithIpon = new Set();

    Object.keys(savedData).forEach(key => {
        if (savedData[key]) {
            const denomId = key.split('-')[0];
            const dayNum = key.split('-d')[1];
            const item = denominations.find(d => d.id === denomId);
            if (item) {
                total += item.val;
                daysWithIpon.add(dayNum);
            }
        }
    });

    // Get current target from input
    const inputGoal = parseFloat(document.getElementById('target-input').value) || 0;
    localStorage.setItem('monthlyGoal', inputGoal);

    const remaining = Math.max(0, inputGoal - total);
    const progressPerc = inputGoal > 0 ? Math.min(100, (total / inputGoal) * 100) : 0;

    // Update Text
    document.getElementById('total-money').innerText = `₱${total.toLocaleString()}`;
    document.getElementById('remaining-money').innerText = `₱${remaining.toLocaleString()}`;
    document.getElementById('progress-text').innerText = `${Math.round(progressPerc)}%`;

    // Update Progress Bar Color and Width
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
        progressBar.style.width = `${progressPerc}%`;
    }

    // Update Badges
    const b1 = document.getElementById('badge-1');
    const b2 = document.getElementById('badge-2');
    const b3 = document.getElementById('badge-3');

    if (total >= 1000) b1.classList.add('unlocked'); else b1.classList.remove('unlocked');
    if (daysWithIpon.size >= 15) b2.classList.add('unlocked'); else b2.classList.remove('unlocked');
    if (inputGoal > 0 && total >= inputGoal) b3.classList.add('unlocked'); else b3.classList.remove('unlocked');
}

function exportData() {
    let csv = "Denomination,Day,Status\n";
    Object.keys(savedData).forEach(key => {
        if (savedData[key]) csv += `${key},Saved\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'IponPro_Report.csv';
    a.click();
}

function resetTracker() {
    if (confirm("Gusto mo bang i-reset ang lahat ng data?")) {
        localStorage.clear();
        location.reload();
    }
}

// Start the app

init();

