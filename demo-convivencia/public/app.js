const API_URL = '/api';
let token = localStorage.getItem('token');

// Init
if (token) {
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');
    loadDashboard();
}

// Login
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        
        if (res.ok) {
            token = data.token;
            localStorage.setItem('token', token);
            document.getElementById('login-view').classList.add('hidden');
            document.getElementById('app-view').classList.remove('hidden');
            loadDashboard();
        } else {
            document.getElementById('login-error').innerText = data.error;
        }
    } catch (err) {
        document.getElementById('login-error').innerText = 'Error de conexión';
    }
});

function logout() {
    localStorage.removeItem('token');
    location.reload();
}

async function apiFetch(endpoint, options = {}) {
    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            ...options.headers
        }
    });
    if (res.status === 401 || res.status === 403) logout();
    return res.json();
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById(viewId).classList.remove('hidden');
    
    if (viewId === 'dashboard') loadDashboard();
    if (viewId === 'casos') loadCases();
    if (viewId === 'hoja-vida') loadStudents();
}

async function loadDashboard() {
    const stats = await apiFetch('/dashboard');
    document.getElementById('stats-container').innerHTML = `
        <div class="stat-card"><h3>Casos Abiertos</h3><p>${stats.open_cases || 0}</p></div>
        <div class="stat-card"><h3>Casos Cerrados</h3><p>${stats.closed_cases || 0}</p></div>
        <div class="stat-card"><h3>Total Estudiantes</h3><p>${stats.total_students || 0}</p></div>
    `;
}

async function loadCases() {
    const cases = await apiFetch('/cases');
    const html = cases.map(c => `
        <div class="card">
            <h4>${c.title} - <span class="status-${c.status}">${c.status}</span></h4>
            <p>${c.description}</p>
            <small>Reportado por: ${c.creator_name}</small>
            ${c.status === 'Abierto' ? `<button onclick="closeCase(${c.id})">Cerrar Caso</button>` : ''}
        </div>
    `).join('');
    document.getElementById('cases-list').innerHTML = html;
}

async function closeCase(id) {
    await apiFetch(`/cases/${id}/close`, { method: 'POST' });
    loadCases();
    loadDashboard();
}

async function loadStudents() {
    const students = await apiFetch('/demo/student');
    const html = students.map(s => `
        <div class="card">
            <span><strong>${s.name}</strong> (${s.rut}) - ${s.grade}</span>
            <button onclick="loadLifeSheet(${s.id}, '${s.name}')">Ver Hoja de Vida</button>
        </div>
    `).join('');
    document.getElementById('students-list').innerHTML = html;
    document.getElementById('life-sheet-details').classList.add('hidden');
}

async function loadLifeSheet(studentId, studentName) {
    document.getElementById('current-student-name').innerText = `Anotaciones de ${studentName}`;
    const annotations = await apiFetch(`/students/${studentId}/life-sheet`);
    
    const html = annotations.map(a => `
        <div class="card">
            <strong>${a.type}</strong>
            <p>${a.description}</p>
            <small>Por: ${a.creator_name}</small>
        </div>
    `).join('');
    
    document.getElementById('annotations-list').innerHTML = html || '<p>Sin anotaciones.</p>';
    document.getElementById('life-sheet-details').classList.remove('hidden');
}