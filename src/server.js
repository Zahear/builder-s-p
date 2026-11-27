import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { runMigrations, query } from './db/migrate.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 2080;

app.use(helmet({
  contentSecurityPolicy: false
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'builders_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// Public Routes
app.get('/', async (req, res) => {
  res.render('index');
});

app.get('/about', (req, res) => {
  res.render('about');
});

app.get('/projects', async (req, res) => {
  const result = await query('SELECT * FROM projects WHERE published = TRUE');
  res.render('projects', { projects: result.rows });
});

app.get('/certifications', async (req, res) => {
  const result = await query('SELECT * FROM certifications WHERE published = TRUE');
  res.render('certifications', { certifications: result.rows });
});

app.get('/events', async (req, res) => {
  const result = await query('SELECT * FROM events WHERE published = TRUE');
  res.render('events', { events: result.rows });
});

app.get('/contact', (req, res) => {
  res.render('contact', { success: null, error: null });
});

app.post('/contact', (req, res) => {
  res.render('contact', { success: 'Thank you for reaching out. We will get back to you shortly.', error: null });
});

app.get('/register', (req, res) => {
  const googleFormUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSemXUlKxuP-lS46c-JsLx7pDDUWoCMqm9ktuU_7AmKELmMTcA/viewform';
  if (!req.session.user) {
    return res.redirect('/login?redirect=/register');
  }
  res.redirect(googleFormUrl);
});

app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const bcrypt = await import('bcryptjs');
    const result = await query('SELECT * FROM profiles WHERE username = $1 AND is_active = TRUE', [username.toUpperCase()]);
    if (result.rows.length === 0) {
      return res.render('login', { error: 'Invalid username or password.' });
    }

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.render('login', { error: 'Invalid username or password.' });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      college_id: user.college_id,
      full_name: user.full_name
    };

    if (user.role === 'main_admin') {
      res.redirect('/admin/dashboard');
    } else if (user.role === 'college_admin') {
      res.redirect('/college-admin/dashboard');
    } else {
      res.redirect('/student/dashboard');
    }
  } catch (err) {
    console.error(err);
    res.render('login', { error: 'An error occurred during login.' });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

// Student Portal Routes
app.get('/student/dashboard', async (req, res) => {
  if (!req.session.user || req.session.user.role !== 'student') {
    return res.redirect('/login');
  }
  const studentId = req.session.user.id;
  const teamRes = await query('SELECT t.name, t.domain FROM team_members tm JOIN teams t ON tm.team_id = t.id WHERE tm.student_id = $1', [studentId]);
  const attRes = await query('SELECT date, status FROM attendance WHERE student_id = $1 ORDER BY date DESC LIMIT 5', [studentId]);
  const remRes = await query('SELECT remark, created_at FROM daily_remarks WHERE student_id = $1 ORDER BY created_at DESC', [studentId]);
  const scoreRes = await query('SELECT category, score, max_score FROM scores WHERE student_id = $1', [studentId]);

  res.render('student_dashboard', {
    user: req.session.user,
    team: teamRes.rows[0] || null,
    attendance: attRes.rows,
    remarks: remRes.rows,
    scores: scoreRes.rows
  });
});

// College Admin Portal Routes
app.get('/college-admin/dashboard', async (req, res) => {
  if (!req.session.user || req.session.user.role !== 'college_admin') {
    return res.redirect('/login');
  }
  const collegeId = req.session.user.college_id;
  const teamsRes = await query('SELECT COUNT(*) FROM teams WHERE college_id = $1', [collegeId]);
  const studentsRes = await query('SELECT COUNT(*) FROM profiles WHERE college_id = $1 AND role = $2', [collegeId, 'student']);
  const teamsList = await query('SELECT * FROM teams WHERE college_id = $1', [collegeId]);

  res.render('college_admin_dashboard', {
    user: req.session.user,
    totalTeams: teamsRes.rows[0].count,
    totalStudents: studentsRes.rows[0].count,
    teams: teamsList.rows
  });
});

// Main Admin Portal Routes
app.get('/admin/dashboard', async (req, res) => {
  if (!req.session.user || req.session.user.role !== 'main_admin') {
    return res.redirect('/login');
  }
  const collegesRes = await query('SELECT COUNT(*) FROM colleges');
  const teamsRes = await query('SELECT COUNT(*) FROM teams');
  const usersRes = await query('SELECT COUNT(*) FROM profiles');
  const collegesList = await query('SELECT * FROM colleges');

  res.render('main_admin_dashboard', {
    user: req.session.user,
    totalColleges: collegesRes.rows[0].count,
    totalTeams: teamsRes.rows[0].count,
    totalUsers: usersRes.rows[0].count,
    colleges: collegesList.rows
  });
});

// Start server
runMigrations().then(() => {
  app.listen(PORT, () => {
    console.log(`BUILDERS platform running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to start server:', err);
});
