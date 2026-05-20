const bcrypt = require('bcryptjs');
const db = require('../db');

function seedDatabase() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (count.count > 0) return;

  console.log('Seeding database...');

  const hashedAdmin = bcrypt.hashSync('admin123', 10);
  const hashedUser = bcrypt.hashSync('password123', 10);

  const insertUser = db.prepare(
    'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)'
  );
  insertUser.run('admin', 'admin@shop.com', hashedAdmin, 'admin');
  insertUser.run('john', 'john@example.com', hashedUser, 'user');

  const products = [
    ['Wireless Headphones', 'Premium noise-cancelling wireless headphones with 30hr battery life', 99.99, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300', 'Electronics', 50],
    ['Cotton T-Shirt', 'Soft 100% organic cotton t-shirt, available in multiple colors', 19.99, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300', 'Clothing', 100],
    ['Ceramic Coffee Mug', 'Minimalist ceramic mug with matte finish, 12oz', 14.99, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=300', 'Home', 75],
    ['Running Shoes', 'Lightweight mesh running shoes with cushioned sole', 79.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300', 'Sports', 30],
    ['Laptop Backpack', 'Water-resistant backpack with padded laptop compartment', 49.99, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300', 'Accessories', 40],
    ['Bluetooth Speaker', 'Portable waterproof speaker with deep bass', 39.99, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300', 'Electronics', 60],
    ['Denim Jacket', 'Classic denim jacket with a modern slim fit', 89.99, 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=300', 'Clothing', 25],
    ['Desk Lamp', 'LED desk lamp with adjustable brightness and USB port', 34.99, 'https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=300', 'Home', 45],
    ['Yoga Mat', 'Non-slip exercise yoga mat with carrying strap', 24.99, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=300', 'Sports', 80],
    ['Sunglasses', 'Polarized UV400 protection aviator sunglasses', 29.99, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300', 'Accessories', 55],
  ];

  const insertProduct = db.prepare(
    'INSERT INTO products (name, description, price, image, category, stock) VALUES (?, ?, ?, ?, ?, ?)'
  );

  for (const p of products) {
    insertProduct.run(...p);
  }

  console.log('Database seeded successfully.');
}

module.exports = seedDatabase;
