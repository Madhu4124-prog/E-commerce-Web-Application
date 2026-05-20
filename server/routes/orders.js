const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/', authenticate, (req, res, next) => {
  try {
    const { items } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty.' });
    }

    const productIds = items.map(i => i.product_id);
    const placeholders = productIds.map(() => '?').join(',');
    const productRows = db.prepare(
      `SELECT id, price, stock FROM products WHERE id IN (${placeholders})`
    ).all(...productIds);

    const productMap = {};
    for (const p of productRows) productMap[p.id] = p;

    for (const item of items) {
      const product = productMap[item.product_id];
      if (!product) return res.status(400).json({ message: `Product ${item.product_id} not found.` });
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for product ${item.product_id}.` });
      }
    }

    let total = 0;
    for (const item of items) {
      total += productMap[item.product_id].price * item.quantity;
    }
    total = Math.round(total * 100) / 100;

    const orderResult = db.prepare(
      'INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)'
    ).run(req.user.id, total, 'pending');

    const orderId = orderResult.lastInsertRowid;
    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)'
    );
    const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const item of items) {
      insertItem.run(orderId, item.product_id, item.quantity, productMap[item.product_id].price);
      updateStock.run(item.quantity, item.product_id);
    }

    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

router.get('/', authenticate, (req, res, next) => {
  try {
    const orders = db.prepare(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user.id);

    for (const order of orders) {
      order.items = db.prepare(
        `SELECT oi.*, p.name, p.image FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`
      ).all(order.id);
    }

    res.json(orders);
  } catch (err) {
    next(err);
  }
});

router.get('/all', authenticate, adminOnly, (req, res, next) => {
  try {
    const orders = db.prepare(
      `SELECT o.*, u.username, u.email FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    ).all();

    for (const order of orders) {
      order.items = db.prepare(
        `SELECT oi.*, p.name, p.image FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`
      ).all(order.id);
    }

    res.json(orders);
  } catch (err) {
    next(err);
  }
});

router.put('/:id/status', authenticate, adminOnly, (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    const result = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
    if (result.changes === 0) return res.status(404).json({ message: 'Order not found.' });

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    res.json(order);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
