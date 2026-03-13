import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

async function migrate() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '3306'),
  });

  console.log('Creating database...');
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
  await conn.query(`USE \`${process.env.DB_NAME}\``);

  console.log('Creating tables...');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role ENUM('PARENT', 'ADMIN') NOT NULL DEFAULT 'PARENT',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS child_biodata (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      full_name VARCHAR(255) NOT NULL DEFAULT '',
      nickname VARCHAR(100) NOT NULL DEFAULT '',
      birth_date DATE NULL,
      diagnosis TEXT,
      allergies TEXT,
      special_notes TEXT,
      admin_notes TEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS journal_entries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      date VARCHAR(20) NOT NULL,
      meal_type ENUM('Pagi', 'Snack Pagi', 'Siang', 'Snack Sore', 'Malam') NOT NULL,
      food TEXT NOT NULL,
      is_compliant BOOLEAN NOT NULL DEFAULT TRUE,
      deviation_reason TEXT,
      behavior TEXT,
      physical TEXT,
      nutrition_protein VARCHAR(50),
      nutrition_carbs VARCHAR(50),
      nutrition_fats VARCHAR(50),
      recipe_link TEXT,
      sleep_duration VARCHAR(50),
      sleep_quality VARCHAR(50),
      sleep_notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS checklist_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      item_id VARCHAR(100) NOT NULL,
      label TEXT NOT NULL,
      category VARCHAR(100) NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      UNIQUE KEY unique_user_item (user_id, item_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS modules (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      content TEXT,
      category VARCHAR(100) NOT NULL DEFAULT 'Pondasi',
      key_takeaway TEXT,
      pdf_path VARCHAR(500),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS rotation_menus (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      week_number INT NOT NULL,
      day_name VARCHAR(20) NOT NULL,
      pagi TEXT NOT NULL DEFAULT '',
      siang TEXT NOT NULL DEFAULT '',
      sore TEXT NOT NULL DEFAULT '',
      malam TEXT NOT NULL DEFAULT '',
      UNIQUE KEY unique_user_week_day (user_id, week_number, day_name),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  // Seed default admin
  const adminEmail = 'admin@gfcf.com';
  const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (/** @type {any[]} */ (existing).length === 0) {
    const hash = await bcrypt.hash('admin123', 10);
    await conn.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Administrator', adminEmail, hash, 'ADMIN']
    );
    console.log('Default admin created: admin@gfcf.com / admin123');
  }

  console.log('Migration complete!');
  await conn.end();
}

migrate().catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
