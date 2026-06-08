// State Management
const STORAGE_KEY = 'worker_accounting_state';

let appState = JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;

// DOM Elements
const mainContent = document.getElementById('main-content');

// Initialization
function init() {
    if (appState) {
        renderDashboard();
    } else {
        renderRegistrationForm();
    }
}

// Save State
function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    updateSummary(); // Whenever state is saved, update summary if in dashboard
}

// Render Registration Form
function renderRegistrationForm() {
    mainContent.innerHTML = `
        <div class="glass-card animate-fade-in" style="max-width: 700px; margin: 0 auto;">
            <h2 class="section-title">Register Worker</h2>
            <p class="section-subtitle">Enter worker details to initialize a 30-day accounting cycle.</p>
            
            <form id="registration-form">
                <div class="form-group">
                    <label for="fullName">Full Name</label>
                    <input type="text" id="fullName" class="form-control" required placeholder="e.g. John Doe">
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="position">Position / Role</label>
                        <input type="text" id="position" class="form-control" required placeholder="e.g. Carpenter">
                    </div>
                    <div class="form-group">
                        <label for="mobileNumber">Mobile Number</label>
                        <input type="tel" id="mobileNumber" class="form-control" required placeholder="e.g. +1 234 567 890">
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="perDaySalary">Per Day Salary (₹)</label>
                        <input type="number" id="perDaySalary" class="form-control" required min="1" placeholder="e.g. 500">
                    </div>
                    <div class="form-group">
                        <label for="appointedDate">Appointed Date</label>
                        <input type="date" id="appointedDate" class="form-control" required>
                    </div>
                </div>

                <div style="margin-top: 2rem; display: flex; justify-content: flex-end;">
                    <button type="submit" class="btn btn-primary">
                        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                        Save & Continue
                    </button>
                </div>
            </form>
        </div>
    `;

    // Initialize Flatpickr for a premium date selection experience
    flatpickr("#appointedDate", {
        defaultDate: "today",
        dateFormat: "Y-m-d",
        altInput: true,
        altFormat: "F j, Y",
    });

    document.getElementById('registration-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        appState = {
            fullName: document.getElementById('fullName').value,
            position: document.getElementById('position').value,
            mobileNumber: document.getElementById('mobileNumber').value,
            perDaySalary: parseFloat(document.getElementById('perDaySalary').value),
            appointedDate: document.getElementById('appointedDate').value,
            attendance: {}, // day: 'present' | 'absent'
            loans: {}, // day: amount
            loanReasons: {} // day: string
        };
        
        // Initialize 30 days
        for(let i=1; i<=30; i++) {
            appState.attendance[i] = 'present'; // Default to present
            appState.loans[i] = 0;
            appState.loanReasons[i] = '';
        }

        saveState();
        renderDashboard();
    });
}

// Render Dashboard
function renderDashboard() {
    let gridHTML = '';
    const startDate = new Date(appState.appointedDate);
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    for(let day=1; day<=30; day++) {
        const status = appState.attendance[day];
        const loanAmount = appState.loans[day] || '';
        const loanReason = (appState.loanReasons && appState.loanReasons[day]) || '';
        
        // Calculate the current day's date
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + (day - 1));
        const formattedDate = currentDate.getDate() + " " + monthNames[currentDate.getMonth()];
        
        gridHTML += `
            <div class="day-card">
                <div class="day-header">
                    <span class="day-number" style="font-size: 1.1rem; color: var(--primary-color);">${formattedDate}</span>
                </div>
                
                <div class="attendance-toggle">
                    <div class="toggle-btn present ${status === 'present' ? 'active' : ''}" data-day="${day}" data-val="present">P</div>
                    <div class="toggle-btn absent ${status === 'absent' ? 'active' : ''}" data-day="${day}" data-val="absent">A</div>
                </div>

                <div class="form-group" style="margin-bottom: 0.5rem;">
                    <label style="font-size: 0.75rem;">Lend Money</label>
                    <div class="lend-input-group">
                        <span class="lend-symbol">₹</span>
                        <input type="number" class="lend-input" data-day="${day}" value="${loanAmount}" placeholder="0" min="0">
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 0;">
                    <input type="text" class="lend-reason-input" data-day="${day}" value="${loanReason}" placeholder="Reason (Optional)">
                </div>
            </div>
        `;
    }

    mainContent.innerHTML = `
        <div class="animate-fade-in dashboard-layout">
            <div class="dashboard-main">
                <div class="worker-info-card">
                    <div class="worker-avatar">${appState.fullName.charAt(0).toUpperCase()}</div>
                    <div class="worker-details">
                        <h2>${appState.fullName}</h2>
                        <p>${appState.position} • ${appState.mobileNumber}</p>
                    </div>
                    <div style="margin-left: auto;">
                        <button id="btn-reset" class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.85rem;">
                            Reset / New Worker
                        </button>
                    </div>
                </div>

                <h3 class="section-title" style="font-size: 1.25rem; margin-bottom: 1.5rem;">30-Day Attendance & Ledger</h3>
                <div class="attendance-grid">
                    ${gridHTML}
                </div>
            </div>

            <div class="dashboard-sidebar">
                <div class="glass-card summary-panel" style="padding: 2rem;">
                    <h3 class="section-title" style="font-size: 1.25rem; margin-bottom: 1.5rem;">Financial Summary</h3>
                    
                    <div class="summary-item">
                        <span class="summary-label">Per Day Salary</span>
                        <span class="summary-value">₹${appState.perDaySalary}</span>
                    </div>
                    
                    <div class="summary-item">
                        <span class="summary-label">Total Days (30)</span>
                        <span class="summary-value">₹${appState.perDaySalary * 30}</span>
                    </div>

                    <div class="summary-item">
                        <span class="summary-label">Absences (<span id="absent-count">0</span>)</span>
                        <span class="summary-value negative" id="absent-deduction">-₹0</span>
                    </div>

                    <div class="summary-item">
                        <span class="summary-label">Total Lent Money</span>
                        <span class="summary-value negative" id="total-lent">-₹0</span>
                    </div>

                    <div class="summary-item total-payable">
                        <span class="summary-label">Final Payable</span>
                        <span class="summary-value" id="final-payable">₹0</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    attachDashboardEvents();
    updateSummary();
}

function attachDashboardEvents() {
    // Attendance Toggles
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const day = e.target.getAttribute('data-day');
            const val = e.target.getAttribute('data-val');
            
            // Update UI
            const parent = e.target.parentElement;
            parent.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            // Update State
            appState.attendance[day] = val;
            saveState();
        });
    });

    // Lend Inputs
    document.querySelectorAll('.lend-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const day = e.target.getAttribute('data-day');
            const val = parseFloat(e.target.value) || 0;
            
            // Update State
            if (!appState.loans) appState.loans = {};
            appState.loans[day] = val;
            saveState();
        });
    });

    // Lend Reasons
    document.querySelectorAll('.lend-reason-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const day = e.target.getAttribute('data-day');
            
            // Update State
            if (!appState.loanReasons) appState.loanReasons = {};
            appState.loanReasons[day] = e.target.value;
            saveState();
        });
    });

    // Reset Button
    document.getElementById('btn-reset').addEventListener('click', () => {
        if(confirm('Are you sure you want to reset and register a new worker? All current data will be lost.')) {
            localStorage.removeItem(STORAGE_KEY);
            appState = null;
            init();
        }
    });
}

function updateSummary() {
    if(!document.getElementById('absent-count')) return;

    let absentCount = 0;
    let totalLent = 0;

    for(let day=1; day<=30; day++) {
        if(appState.attendance[day] === 'absent') absentCount++;
        totalLent += (appState.loans[day] || 0);
    }

    const absentDeduction = absentCount * appState.perDaySalary;
    const baseTotal = 30 * appState.perDaySalary;
    const finalPayable = baseTotal - absentDeduction - totalLent;

    document.getElementById('absent-count').textContent = absentCount;
    document.getElementById('absent-deduction').textContent = `-₹${absentDeduction.toLocaleString()}`;
    document.getElementById('total-lent').textContent = `-₹${totalLent.toLocaleString()}`;
    document.getElementById('final-payable').textContent = `₹${finalPayable.toLocaleString()}`;
}

// Start App
init();
