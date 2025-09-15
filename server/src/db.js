import path from 'path';
import fs from 'fs';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const DB_FILE = path.join(process.cwd(), 'data.sqlite3');

async function openDb() {
  // Ensure directory exists
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const db = await open({
    filename: DB_FILE,
    driver: sqlite3.Database,
  });
  await db.exec('PRAGMA foreign_keys = ON;');
  return db;
}

export async function migrate() {
  const db = await openDb();

  // users
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      passwordHash TEXT NOT NULL,
      balance INTEGER NOT NULL DEFAULT 0,
      isAdmin INTEGER NOT NULL DEFAULT 0,
      refCode TEXT UNIQUE,
      referredBy TEXT NULL,
      referralCount INTEGER NOT NULL DEFAULT 0,
      referEarnTotal INTEGER NOT NULL DEFAULT 0,
      signupBonusApplied INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // products
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price INTEGER NOT NULL DEFAULT 0,
      available INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // investments
  await db.exec(`
    CREATE TABLE IF NOT EXISTS investments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      productId INTEGER NOT NULL,
      amount INTEGER NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  // withdraw_requests
  await db.exec(`
    CREATE TABLE IF NOT EXISTS withdraw_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      amount INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Helpful indexes for performance
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`);
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_users_refCode ON users(refCode);`);
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_products_available ON products(available);`);
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_investments_userId ON investments(userId);`);
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_investments_productId ON investments(productId);`);
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_withdraw_userId ON withdraw_requests(userId);`);
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_withdraw_status ON withdraw_requests(status);`);

  // triggers for updatedAt
  await db.exec(`
    CREATE TRIGGER IF NOT EXISTS trg_users_updatedAt
    AFTER UPDATE ON users
    FOR EACH ROW
    BEGIN
      UPDATE users SET updatedAt = datetime('now') WHERE id = NEW.id;
    END;
  `);

  await db.exec(`
    CREATE TRIGGER IF NOT EXISTS trg_products_updatedAt
    AFTER UPDATE ON products
    FOR EACH ROW
    BEGIN
      UPDATE products SET updatedAt = datetime('now') WHERE id = NEW.id;
    END;
  `);

  await db.exec(`
    CREATE TRIGGER IF NOT EXISTS trg_withdraw_updatedAt
    AFTER UPDATE ON withdraw_requests
    FOR EACH ROW
    BEGIN
      UPDATE withdraw_requests SET updatedAt = datetime('now') WHERE id = NEW.id;
    END;
  `);

  await db.close();
  console.log('Migration complete');
}

export async function seed() {
  const db = await openDb();

  // Seed default products if none
  const row = await db.get(`SELECT COUNT(*) as count FROM products;`);
  if (!row || row.count === 0) {
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO products (name, description, price, available, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['Starter Plan', 'Good for beginners to start investing.', 500, 1, now, now]
    );
    await db.run(
      `INSERT INTO products (name, description, price, available, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['Growth Plan', 'Scale your investment with better returns.', 1500, 1, now, now]
    );
    console.log('Seeded default products');
  } else {
    console.log('Products already present, skipping seed');
  }

  await db.close();
  console.log('Seeding complete');
}

export async function getDb() {
  return openDb();
}

// CLI usage: node src/db.js migrate | seed
if (process.argv[1] && process.argv[1].endsWith('db.js')) {
  const cmd = process.argv[2];
  (async () => {
    try {
      if (cmd === 'migrate') {
        await migrate();
      } else if (cmd === 'seed') {
        await seed();
      } else {
        console.log('Usage: node src/db.js [migrate|seed]');
      }
    } catch (err) {
      console.error('DB command failed:', err);
      process.exit(1);
    }
  })();
}
