// ---------- Sample data (a real site would load this from the database) ----------
const state = {
  role: 'student',
  // Admin can grant or remove each power for the Team Lead
  perms: { remarks: true, attendance: false, versions: false, members: false },
  students: [
    { name: 'Asha', email: 'asha@mail.com', year: 1, source: 'offline', status: 'registered' },
    { name: 'Ravi', email: 'ravi@mail.com', year: 2, source: 'online',  status: 'registered' },
    { name: 'Meena', email: 'meena@mail.com', year: 1, source: 'offline', status: 'interested' }
  ],
  team: ['Asha (Team Lead)', 'Ravi', 'Kiran', 'Divya'],
  courses: [['Web basics', 100], ['Git and teamwork', 70], ['Data skills', 30]],
  remarks: ['Wireframes finished', 'Login page draft ready'],
  colleges: [['College A', 240, 12], ['College B', 130, 7]]
};

// Which pages each role can open
const MENU = {
  student: ['home', 'dashboard', 'team', 'register'],
  lead:    ['home', 'dashboard', 'team'],
  admin:   ['home', 'admin', 'team'],
  main:    ['home', 'colleges', 'admin']
};
const LABEL = { home: 'Home', dashboard: 'My dashboard', team: 'Team', register: 'Register',
                admin: 'College admin', colleges: 'Colleges' };

const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Pages ----------
const pages = {
  home: () => `
    <h1>Build real skills. Free, until you graduate.</h1>
    <p class="mu">Projects, certifications and a team, from first year onward. Internships may be possible for teams that perform well.</p>
    <div class="grid">
      <div class="card kpi"><b>25+</b>real-world projects</div>
      <div class="card kpi"><b>25+</b>certifications</div>
      <div class="card kpi"><b>7</b>partner companies</div>
    </div>
    <a class="btn" href="#register">Register now</a>`,

  register: () => `
    <h2>Register</h2>
    <form id="regForm">
      <label>Name <input name="name" required></label>
      <label>Email <input name="email" type="email" required></label>
      <label>Year <select name="year"><option>1</option><option>2</option></select></label>
      <label>How did you hear about us?
        <select name="source"><option value="offline">Classroom visit</option><option value="online">Social media</option></select></label>
      <button class="btn">Submit</button>
      <p id="msg" class="ok" role="status"></p>
    </form>`,

  dashboard: () => `
    <h2>My dashboard</h2>
    <div class="grid">
      <div class="card kpi"><b>${state.courses.filter(c => c[1] === 100).length}</b>courses done</div>
      <div class="card kpi"><b>${state.courses.filter(c => c[1] < 100).length}</b>in progress</div>
      <div class="card kpi"><b>92%</b>attendance</div>
    </div>
    <div class="card"><h3>Courses</h3>
      ${state.courses.map(c => `<div class="row"><span>${c[0]}</span><div class="bar"><i style="width:${c[1]}%"></i></div><span>${c[1]}%</span></div>`).join('')}
    </div>`,

  team: () => {
    const lead = state.role === 'lead';
    const can = k => lead && state.perms[k];
    return `
    <h2>Team</h2>
    <div class="card"><h3>Members</h3><p>${state.team.map(esc).join(', ')}</p></div>
    <div class="card"><h3>Daily remarks</h3>
      <ul>${state.remarks.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      <form id="remarkForm"><input name="r" placeholder="Today's progress" ${can('remarks') ? '' : 'disabled'}>
      <button class="btn" ${can('remarks') ? '' : 'disabled'}>Add remark</button></form>
    </div>
    <div class="card"><h3>Team Lead actions</h3>
      <button class="btn" ${can('attendance') ? '' : 'disabled'}>Update attendance</button>
      <button class="btn" ${can('versions') ? '' : 'disabled'}>Add project version</button>
      <button class="btn" ${can('members') ? '' : 'disabled'}>Manage members</button>
      <p class="mu">${lead ? 'Greyed-out buttons are powers your admin has not granted.' : 'Only the Team Lead can use these.'}</p>
    </div>`;
  },

  admin: () => {
    const n = k => state.students.filter(s => s.source === k).length, t = state.students.length || 1;
    return `
    <h2>${state.role === 'main' ? 'All colleges: ' : ''}College admin</h2>
    <div class="grid">
      <div class="card kpi"><b>${state.students.length}</b>students logged</div>
      <div class="card kpi"><b>${state.students.filter(s => s.status === 'registered').length}</b>registered</div>
      <div class="card"><h3>By source</h3>
        <div class="row"><span>Classroom</span><div class="bar"><i style="width:${n('offline') / t * 100}%"></i></div><span>${n('offline')}</span></div>
        <div class="row"><span>Online</span><div class="bar"><i style="width:${n('online') / t * 100}%"></i></div><span>${n('online')}</span></div>
      </div>
    </div>
    <div class="card"><h3>Team Lead permissions</h3>
      ${Object.keys(state.perms).map(k => `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:auto" data-perm="${k}" ${state.perms[k] ? 'checked' : ''}> ${k}</label>`).join('')}
    </div>
    <div class="card"><h3>Student pipeline</h3>
      <table><tr><th>Name</th><th>Year</th><th>Source</th><th>Status</th></tr>
      ${state.students.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.year)}</td><td>${esc(s.source)}</td><td>${esc(s.status)}</td></tr>`).join('')}</table>
    </div>
    <div class="card"><h3>Import from Excel (save as CSV: name,email,year)</h3>
      <input type="file" id="csv" accept=".csv"><p class="mu">Imports go to the list only. Edits here never write back to the file.</p>
    </div>`;
  },

  colleges: () => `
    <h2>Colleges</h2>
    <div class="card"><table><tr><th>College</th><th>Students</th><th>Teams</th></tr>
    ${state.colleges.map(c => `<tr><td>${c[0]}</td><td>${c[1]}</td><td>${c[2]}</td></tr>`).join('')}</table></div>`
};

// ---------- Router and rendering ----------
function render() {
  const allowed = MENU[state.role];
  let page = location.hash.slice(1) || 'home';
  if (!allowed.includes(page)) page = 'home';
  $('#nav').innerHTML = allowed.map(p => `<a href="#${p}" class="${p === page ? 'on' : ''}">${LABEL[p]}</a>`).join('');
  $('#app').innerHTML = pages[page]();
  bind(page);
}

// ---------- Events for each page ----------
function bind(page) {
  if (page === 'register') $('#regForm').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.students.push({ name: f.get('name'), email: f.get('email'), year: f.get('year'), source: f.get('source'), status: 'registered' });
    e.target.reset();
    $('#msg').textContent = 'Thanks, you are registered.';
  };
  if (page === 'team' && $('#remarkForm')) $('#remarkForm').onsubmit = e => {
    e.preventDefault();
    const v = new FormData(e.target).get('r').trim();
    if (v) { state.remarks.push(v); render(); }
  };
  if (page === 'admin') {
    document.querySelectorAll('[data-perm]').forEach(c => c.onchange = () => { state.perms[c.dataset.perm] = c.checked; });
    $('#csv').onchange = e => {
      const r = new FileReader();
      r.onload = () => {
        r.result.split('\n').slice(1).forEach(line => {
          const [name, email, year] = line.split(',').map(x => x.trim());
          if (name && email) state.students.push({ name, email, year: year || '1', source: 'import', status: 'registered' });
        });
        render();
      };
      r.readAsText(e.target.files[0]);
    };
  }
}

$('#role').onchange = e => { state.role = e.target.value; render(); };
window.onhashchange = render;
render();