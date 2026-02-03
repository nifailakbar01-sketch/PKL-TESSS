const pool = require('./db');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initializeDatabase() {
  const client = await pool.connect();
  try {
    console.log('Starting database initialization...');

    // Drop existing tables to start fresh
    console.log('Dropping existing tables...');
    await client.query('DROP TABLE IF EXISTS tasks CASCADE');
    await client.query('DROP TABLE IF EXISTS users CASCADE');
    console.log('✓ Tables dropped');

    // Read and execute schema
    const fs = require('fs');
    const schema = fs.readFileSync('./schema.sql', 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());
    for (const stmt of statements) {
      if (stmt.trim()) {
        await client.query(stmt);
      }
    }
    console.log('✓ Schema created successfully');

    // Create default admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const insertUserQuery = `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO NOTHING
      RETURNING id, name, email, role;
    `;

    const result = await client.query(insertUserQuery, [
      'Admin',
      'admin@example.com',
      hashedPassword,
      'GURU'
    ]);

    if (result.rows.length > 0) {
      console.log('✓ Default admin user created:', result.rows[0]);
    } else {
      console.log('✓ Admin user already exists');
    }

    // Create sample student user
    const studentPassword = await bcrypt.hash('student123', 10);
    const studentResult = await client.query(insertUserQuery, [
      'John Doe',
      'student@example.com',
      studentPassword,
      'MURID'
    ]);

    if (studentResult.rows.length > 0) {
      console.log('✓ Sample student user created:', studentResult.rows[0]);
    }

    console.log('\n✅ Database initialization completed successfully!');
    console.log('\nTest credentials:');
    console.log('Admin - Email: admin@example.com, Password: admin123');
    console.log('Student - Email: student@example.com, Password: student123');

  } catch (error) {
    console.error('❌ Error during database initialization:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

initializeDatabase();
