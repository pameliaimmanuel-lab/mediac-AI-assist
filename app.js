// Views definitions inline to avoid CORS module restrictions on file://

class AuthView {
  constructor(app) { this.app = app; }
  render() {
    const container = document.createElement('div');
    container.className = 'glass-panel card';
    container.style.maxWidth = '400px';
    container.style.margin = '4rem auto';
    container.style.padding = '3rem 2rem';

    container.innerHTML = `
      <div style="text-align: center; margin-bottom: 2rem;">
        <h1 style="color: var(--primary); display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
          <ion-icon name="pulse"></ion-icon> CareTrack
        </h1>
        <p>Login to manage medications</p>
      </div>

      <div class="form-group">
        <label class="form-label">Email Address</label>
        <input type="email" id="email" class="form-input" placeholder="you@example.com" value="patient@test.com">
      </div>
      
      <div class="form-group">
        <label class="form-label">Password</label>
        <input type="password" id="password" class="form-input" placeholder="••••••••" value="password123">
      </div>

      <div class="form-group">
        <label class="form-label">Role (Demo purposes)</label>
        <select id="role" class="form-select">
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>
      </div>

      <button id="loginBtn" class="btn btn-primary" style="width: 100%; padding: 1rem; font-size: 1rem; margin-top: 1rem;">
        Sign In
      </button>
    `;
    return container;
  }
  onMount() {
    document.getElementById('loginBtn').addEventListener('click', () => {
      const email = document.getElementById('email').value;
      const role = document.getElementById('role').value;
      this.app.login({
        id: role === 'patient' ? 'p1' : 'd1',
        name: role === 'patient' ? 'John Doe' : 'Dr. Smith',
        email: email, role: role
      });
    });
  }
}

class PatientDashboardView {
  constructor(app) { this.app = app; }
  render() {
    const container = document.createElement('div');
    const total = this.app.state.medications.length;
    const taken = this.app.state.medications.filter(m => m.taken).length;
    const adherenceScore = total === 0 ? 0 : Math.round((taken / total) * 100);
    const progressColor = adherenceScore > 80 ? '#10B981' : adherenceScore > 50 ? '#F59E0B' : '#EF4444';

    container.innerHTML = `
      ${this.app.getNavHTML('My Dashboard')}
      <div id="aiBannerContainer" style="margin-bottom: 2rem; display: none;"></div>
      <div class="grid-2">
        <div class="card glass-panel">
          <div class="flex-between" style="margin-bottom: 1.5rem;">
            <h2>Daily Medications</h2>
            <button id="addMedBtn" class="btn btn-outline"><ion-icon name="add-outline"></ion-icon> Add New</button>
          </div>
          <div class="med-list" id="medList"></div>
        </div>
        <div class="card glass-panel" style="display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
          <h2>Adherence Score</h2>
          <div style="position: relative; width: 250px; height: 250px; margin-top: 1rem;">
             <svg viewBox="0 0 36 36" class="circular-chart">
              <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path class="circle" stroke="${progressColor}" stroke-dasharray="${adherenceScore}, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <text x="18" y="20.35" class="percentage">${adherenceScore}%</text>
            </svg>
          </div>
          <p style="margin-top: 1rem;">
            ${adherenceScore === 100 ? "Perfect! You've taken all your meds today." : 
              adherenceScore >= 50 ? "Keep going! Don't forget your remaining doses." : 
              "Attention needed! Try to take your meds on time."}
          </p>
        </div>
      </div>
    `;
    return container;
  }
  onMount() {
    document.getElementById('logoutBtn').addEventListener('click', () => this.app.logout());
    document.getElementById('addMedBtn').addEventListener('click', () => this.app.navigate('add-medication'));
    this.renderMedications();
    this.checkAIIntervention();
  }
  renderMedications() {
    const medList = document.getElementById('medList');
    if (this.app.state.medications.length === 0) {
      medList.innerHTML = '<p style="text-align:center; padding: 2rem 0;">No medications added yet.</p>';
      return;
    }
    this.app.state.medications.forEach(med => {
      const item = document.createElement('div');
      item.className = 'med-item';
      item.innerHTML = `
        <div class="med-item-info">
          <h4>${med.name} <span class="pill ${med.taken ? 'pill-success' : 'pill-warning'}" style="margin-left:0.5rem;">${med.taken ? 'Taken' : 'Pending'}</span></h4>
          <p style="font-size: 0.875rem;"><ion-icon name="time-outline"></ion-icon> ${med.time} • ${med.dosage}</p>
        </div>
        <button class="btn ${med.taken ? 'btn-outline' : 'btn-primary'}" data-id="${med.id}">
          ${med.taken ? '<ion-icon name="checkmark-circle"></ion-icon> Undo' : 'Mark Taken'}
        </button>
      `;
      item.querySelector('button').addEventListener('click', () => { med.taken = !med.taken; this.app.navigate('patient-dashboard'); });
      medList.appendChild(item);
    });
  }
  checkAIIntervention() {
     const total = this.app.state.medications.length;
     const taken = this.app.state.medications.filter(m => m.taken).length;
     const adherenceScore = total === 0 ? 0 : Math.round((taken / total) * 100);
     const banner = document.getElementById('aiBannerContainer');
     if (adherenceScore < 60) {
         banner.style.display = 'block';
         banner.innerHTML = `
            <div style="background: var(--warning-light); border: 1px solid var(--warning); border-radius: var(--radius-md); padding: 1.5rem; display: flex; gap: 1rem; align-items: flex-start;">
                <ion-icon name="sparkles" style="color: var(--warning); font-size: 1.5rem;"></ion-icon>
                <div>
                    <h3 style="color: #92400E; margin-bottom: 0.5rem;">CareTrack AI Insights</h3>
                    <p style="color: #B45309; font-size: 0.9rem;">We noticed you missed some doses recently. Consistent medication is key to managing your health. Consider setting an alarm for your next dose to help you remember.</p>
                </div>
            </div>
         `;
     }
  }
}

class DoctorDashboardView {
  constructor(app) { this.app = app; }
  render() {
    const container = document.createElement('div');
    container.innerHTML = `
      ${this.app.getNavHTML('Global Patient Overview')}
      <div class="card glass-panel" style="margin-bottom: 2rem;">
        <div class="flex-between" style="margin-bottom: 1rem;">
          <h2>Patient Risk Assessment</h2>
          <input type="text" class="form-input" placeholder="Search patients..." style="max-width: 300px;">
        </div>
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 2px solid #E5E7EB;">
              <th style="padding: 1rem 0; color: var(--text-muted);">Patient Name</th>
              <th style="padding: 1rem 0; color: var(--text-muted);">ID</th>
              <th style="padding: 1rem 0; color: var(--text-muted);">Adherence Score</th>
              <th style="padding: 1rem 0; color: var(--text-muted);">Risk Level</th>
              <th style="padding: 1rem 0; color: var(--text-muted);">Actions</th>
            </tr>
          </thead>
          <tbody id="patientList"></tbody>
        </table>
      </div>
    `;
    return container;
  }
  onMount() {
    document.getElementById('logoutBtn').addEventListener('click', () => this.app.logout());
    this.renderPatients();
  }
  renderPatients() {
    const tbody = document.getElementById('patientList');
    this.app.state.patients.forEach(patient => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid #E5E7EB';
      const riskPill = patient.risk === 'High' ? 'pill-danger' : patient.risk === 'Medium' ? 'pill-warning' : 'pill-success';
      const scoreColor = patient.adherence < 60 ? 'var(--danger)' : patient.adherence < 80 ? 'var(--warning)' : 'var(--secondary)';
      tr.innerHTML = `
        <td style="padding: 1rem 0; font-weight: 500;">${patient.name}</td>
        <td style="padding: 1rem 0; color: var(--text-muted); font-size: 0.875rem;">${patient.id}</td>
        <td style="padding: 1rem 0; font-weight: 600; color: ${scoreColor}">${patient.adherence}%</td>
        <td style="padding: 1rem 0;"><span class="pill ${riskPill}">${patient.risk}</span></td>
        <td style="padding: 1rem 0;"><button class="btn btn-outline" style="padding: 0.25rem 0.75rem; font-size: 0.75rem;">View Details</button></td>
      `;
      tbody.appendChild(tr);
    });
  }
}

class AddMedicationView {
  constructor(app) { this.app = app; }
  render() {
    const container = document.createElement('div');
    container.innerHTML = `
      ${this.app.getNavHTML('Add Medication')}
      <div class="card glass-panel" style="max-width: 600px; margin: 0 auto;">
        <div class="form-group"><label class="form-label">Medication Name</label><input type="text" id="medName" class="form-input" placeholder="e.g. Amoxicillin"></div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Dosage</label><input type="text" id="medDosage" class="form-input" placeholder="e.g. 500mg"></div>
          <div class="form-group"><label class="form-label">Time to take</label><input type="time" id="medTime" class="form-input" value="09:00"></div>
        </div>
        <div style="display: flex; gap: 1rem; margin-top: 2rem;">
          <button id="saveBtn" class="btn btn-primary" style="flex: 1;">Save Medication</button>
          <button id="cancelBtn" class="btn btn-outline" style="flex: 1;">Cancel</button>
        </div>
      </div>
    `;
    return container;
  }
  onMount() {
    document.getElementById('logoutBtn').addEventListener('click', () => this.app.logout());
    document.getElementById('cancelBtn').addEventListener('click', () => this.app.navigate('patient-dashboard'));
    document.getElementById('saveBtn').addEventListener('click', () => {
      const name = document.getElementById('medName').value;
      const dosage = document.getElementById('medDosage').value;
      const time = document.getElementById('medTime').value;
      if (!name || !dosage || !time) { alert("Please fill out all fields"); return; }
      this.app.state.medications.push({ id: 'm' + Date.now(), patientId: this.app.state.user.id, name, dosage, time, taken: false });
      this.app.navigate('patient-dashboard');
    });
  }
}

// app.js - State and Routing logic
class App {
  constructor() {
    this.appContainer = document.getElementById('app');
    this.state = {
      user: null,
      medications: [
        { id: 'm1', patientId: 'p1', name: 'Lisinopril', dosage: '10mg', time: '08:00', taken: true },
        { id: 'm2', patientId: 'p1', name: 'Metformin', dosage: '500mg', time: '20:00', taken: false }
      ],
      patients: [
        { id: 'p1', name: 'John Doe', adherence: 50, risk: 'Medium' },
        { id: 'p2', name: 'Sarah Smith', adherence: 90, risk: 'Low' },
        { id: 'p3', name: 'David Lee', adherence: 20, risk: 'High' }
      ]
    };
    this.views = {
      'auth': new AuthView(this),
      'patient-dashboard': new PatientDashboardView(this),
      'doctor-dashboard': new DoctorDashboardView(this),
      'add-medication': new AddMedicationView(this)
    };
    this.init();
  }
  init() { this.navigate(this.state.user ? this.state.user.role + '-dashboard' : 'auth'); }
  navigate(route) {
    this.appContainer.innerHTML = '';
    const view = this.views[route];
    if (view) {
      this.appContainer.appendChild(view.render());
      if (view.onMount) view.onMount();
    } else {
      this.appContainer.innerHTML = '<h2>404 Not Found</h2>';
    }
  }
  login(user) { this.state.user = user; this.navigate(user.role + '-dashboard'); }
  logout() { this.state.user = null; this.navigate('auth'); }
  getNavHTML(title) {
    return `
      <nav class="top-nav">
        <div class="logo"><ion-icon name="pulse"></ion-icon> CareTrack</div>
        <div class="flex-between" style="gap: 1rem;">
          <span style="font-weight: 500; color: var(--text-muted)">Welcome, ${this.state.user?.name}</span>
          <button id="logoutBtn" class="btn btn-outline" style="padding: 0.5rem 1rem;"><ion-icon name="log-out-outline"></ion-icon> Logout</button>
        </div>
      </nav>
      <h1 style="margin-bottom: 2rem;">${title}</h1>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => { window.app = new App(); });
