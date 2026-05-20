const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, (req, res, next) => {
  try {
    const rows = db.prepare(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`
    ).all(req.user.id);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, (req, res, next) => {
  try {
    const { product_id, quantity } = req.body;
    if (!product_id) return res.status(400).json({ message: 'Product ID is required.' });

    const qty = quantity || 1;
    const existing = db.prepare(
      'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?'
    ).get(req.user.id, product_id);

    if (existing) {
      db.prepare('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?').run(qty, existing.id);
    } else {
      db.prepare(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)'
      ).run(req.user.id, product_id, qty);
    }

    const rows = db.prepare(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`
    ).all(req.user.id);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', authenticate, (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1.' });
    }

    const result = db.prepare(
      'UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?'
    ).run(quantity, req.params.id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ message: 'Cart item not found.' });

    const rows = db.prepare(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`
    ).all(req.user.id);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, (req, res, next) => {
  try {
    const result = db.prepare(
      'DELETE FROM cart_items WHERE id = ? AND user_id = ?'
    ).run(req.params.id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ message: 'Cart item not found.' });

    const rows = db.prepare(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`
    ).all(req.user.id);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
