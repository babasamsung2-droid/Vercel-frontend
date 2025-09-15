import { Router } from 'express';
import { getDb } from '../../db.js';
import { createProductSchema, updateProductSchema, parseBody } from '../../validation/productSchemas.js';

const router = Router();

// GET /api/admin/products -> full product list
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT id, name, description, price, available, createdAt, updatedAt
         FROM products
        ORDER BY id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /admin/products error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

// POST /api/admin/products { name, description?, price, available? } -> { success: true }
router.post('/', async (req, res) => {
  try {
    const parsed = parseBody(createProductSchema, req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error, details: parsed.details });
    }
    const { name, description, price, available } = parsed.data;

    const db = await getDb();
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO products (name, description, price, available, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?)`,
      name,
      description ?? null,
      price,
      typeof available === 'boolean' ? (available ? 1 : 0) : 1,
      now,
      now
    );

    res.json({ success: true });
  } catch (err) {
    console.error('POST /admin/products error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

// PATCH /api/admin/products/:id { name?, description?, price?, available? } -> { success: true }
router.patch('/:id', async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    const parsed = parseBody(updateProductSchema, req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error, details: parsed.details });
    }
    const patch = parsed.data;

    // Build dynamic update
    const sets = [];
    const vals = [];
    if (patch.name !== undefined) {
      sets.push('name = ?');
      vals.push(patch.name);
    }
    if (patch.description !== undefined) {
      sets.push('description = ?');
      vals.push(patch.description ?? null);
    }
    if (patch.price !== undefined) {
      sets.push('price = ?');
      vals.push(patch.price);
    }
    if (patch.available !== undefined) {
      sets.push('available = ?');
      vals.push(patch.available ? 1 : 0);
    }

    if (sets.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const db = await getDb();
    const { changes } = await db.run(
      `UPDATE products SET ${sets.join(', ')} WHERE id = ?`,
      ...vals,
      id
    );
    if (!changes) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('PATCH /admin/products/:id error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
