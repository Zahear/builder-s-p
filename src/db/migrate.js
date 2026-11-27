import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/builders'
});

export async function query(text, params) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  return res;
}

export async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS colleges (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        code VARCHAR(50) NOT NULL UNIQUE,
        alias VARCHAR(100),
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS profiles (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        username VARCHAR(100) UNIQUE,
        password_hash VARCHAR(255),
        role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'college_admin', 'main_admin')),
        college_id INTEGER REFERENCES colleges(id),
        full_name VARCHAR(255) NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        force_password_change BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS teams (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        college_id INTEGER REFERENCES colleges(id),
        lead_id INTEGER REFERENCES profiles(id),
        domain VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS team_members (
        id SERIAL PRIMARY KEY,
        team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
        student_id INTEGER REFERENCES profiles(id),
        slot_number INTEGER CHECK (slot_number BETWEEN 1 AND 4),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        domain VARCHAR(100),
        published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS enrollments (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES profiles(id) ON DELETE CASCADE,
        course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
        progress INTEGER DEFAULT 0,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS attendance (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES profiles(id) ON DELETE CASCADE,
        date DATE NOT NULL,
        status VARCHAR(20) CHECK (status IN ('present', 'absent', 'excused')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS daily_remarks (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES profiles(id) ON DELETE CASCADE,
        author_id INTEGER REFERENCES profiles(id),
        remark TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS scores (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES profiles(id) ON DELETE CASCADE,
        category VARCHAR(100) NOT NULL,
        score DECIMAL(5,2) NOT NULL,
        max_score DECIMAL(5,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS documents (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        file_path VARCHAR(512) NOT NULL,
        category VARCHAR(100) NOT NULL,
        college_id INTEGER REFERENCES colleges(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS audit_log (
        id SERIAL PRIMARY KEY,
        actor_id INTEGER REFERENCES profiles(id),
        action VARCHAR(255) NOT NULL,
        details TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        domain VARCHAR(100),
        difficulty VARCHAR(50),
        published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS certifications (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        issuer VARCHAR(255),
        description TEXT,
        published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        event_date TIMESTAMP,
        published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed initial VVITU College
    const vvituCheck = await client.query('SELECT id FROM colleges WHERE code = $1', ['VVITU']);
    let collegeId;
    if (vvituCheck.rows.length === 0) {
      const res = await client.query(
        'INSERT INTO colleges (name, code, alias) VALUES ($1, $2, $3) RETURNING id',
        ['Vasireddy Venkatadri International Technological University', 'VVITU', 'Vasireddy Venkatadri']
      );
      collegeId = res.rows[0].id;
    } else {
      collegeId = vvituCheck.rows[0].id;
    }

    // Seed Main Admin and College Admin accounts if not present
    const adminCheck = await client.query('SELECT id FROM profiles WHERE username = $1', ['ADMIN']);
    let adminId;
    if (adminCheck.rows.length === 0) {
      const hash = await bcrypt.hash('Admin@123456', 10);
      const res = await client.query(
        'INSERT INTO profiles (email, username, password_hash, role, full_name, force_password_change) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        ['admin@builders.org', 'ADMIN', hash, 'main_admin', 'Platform Main Administrator', true]
      );
      adminId = res.rows[0].id;
    } else {
      adminId = adminCheck.rows[0].id;
    }

    const collegeAdminCheck = await client.query('SELECT id FROM profiles WHERE username = $1', ['ADMIN_VVITU']);
    if (collegeAdminCheck.rows.length === 0) {
      const hash = await bcrypt.hash('CollegeAdmin@123', 10);
      await client.query(
        'INSERT INTO profiles (email, username, password_hash, role, college_id, full_name, force_password_change) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        ['admin.vvitu@builders.org', 'ADMIN_VVITU', hash, 'college_admin', collegeId, 'VVITU College Administrator', true]
      );
    }

    // Seed sample student account for testing
    const studentCheck = await client.query('SELECT id FROM profiles WHERE username = $1', ['STUDENT1']);
    let studentId;
    if (studentCheck.rows.length === 0) {
      const hash = await bcrypt.hash('Student@123', 10);
      const res = await client.query(
        'INSERT INTO profiles (email, username, password_hash, role, college_id, full_name, force_password_change) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
        ['student1@vvitu.ac.in', 'STUDENT1', hash, 'student', collegeId, 'John Doe', false]
      );
      studentId = res.rows[0].id;

      // Seed student team & attendance
      const teamRes = await client.query(
        'INSERT INTO teams (name, college_id, lead_id, domain) VALUES ($1, $2, $3, $4) RETURNING id',
        ['Alpha Builders', collegeId, studentId, 'Full-Stack Engineering']
      );
      const teamId = teamRes.rows[0].id;
      await client.query('INSERT INTO team_members (team_id, student_id, slot_number) VALUES ($1, $2, $3)', [teamId, studentId, 1]);
      await client.query('INSERT INTO attendance (student_id, date, status) VALUES ($1, CURRENT_DATE, $2)', [studentId, 'present']);
      await client.query('INSERT INTO scores (student_id, category, score, max_score) VALUES ($1, $2, $3, $4)', [studentId, 'Project Delivery', 95.00, 100.00]);
      await client.query('INSERT INTO daily_remarks (student_id, author_id, remark) VALUES ($1, $2, $3)', [studentId, adminId, 'Excellent progress on the team project architecture.']);
    }

    // Seed projects, certifications, events if empty
    const projCheck = await client.query('SELECT id FROM projects LIMIT 1');
    if (projCheck.rows.length === 0) {
      await client.query(`
        INSERT INTO projects (title, description, domain, difficulty) VALUES 
        ('AI Student Assistant', 'Build an intelligent Q&A assistant for campus resources using RAG.', 'Artificial Intelligence', 'Intermediate'),
        ('Cloud-Native Campus ERP', 'Secure microservices backend for university management.', 'Cloud Computing', 'Advanced'),
        ('Zero-Trust Network Gateway', 'Secure tunnel proxy with Cloudflare Access integration.', 'Cybersecurity', 'Advanced');
      `);
    }

    const certCheck = await client.query('SELECT id FROM certifications LIMIT 1');
    if (certCheck.rows.length === 0) {
      await client.query(`
        INSERT INTO certifications (title, issuer, description) VALUES 
        ('Certified Full-Stack Builder', 'BUILDERS Platform', 'Demonstrates mastery of modern web architecture, frontend and backend engineering.'),
        ('Cloud Infrastructure Specialist', 'BUILDERS & Cloudflare', 'Validates expertise in edge computing, Workers, and secure deployments.');
      `);
    }

    const eventCheck = await client.query('SELECT id FROM events LIMIT 1');
    if (eventCheck.rows.length === 0) {
      await client.query(`
        INSERT INTO events (title, description, event_date) VALUES 
        ('Annual Hackathon 2026', '48-hour hackathon building real-world solutions for campus challenges.', NOW() + INTERVAL '14 days'),
        ('Cloudflare Workers Masterclass', 'Deep dive into edge deployment and serverless architecture.', NOW() + INTERVAL '7 days');
      `);
    }

    await client.query('COMMIT');
    console.log('Database migrations and seeding completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', err);
    throw err;
  } finally {
    client.release();
  }
}
