import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', image: '', category: '', stock: '' });

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    fetchProducts();
    fetchOrders();
  }, [user]);

  const fetchProducts = async () => {
    const res = await api.get('/products');
    setProducts(res.data);
  };

  const fetchOrders = async () => {
    const res = await api.get('/orders/all');
    setOrders(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/products/${editing.id}`, form);
      } else {
        await api.post('/products', form);
      }
      setEditing(null);
      setForm({ name: '', description: '', price: '', image: '', category: '', stock: '' });
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving product');
    }
  };

  const editProduct = (product) => {
    setEditing(product);
    setForm({ name: product.name, description: product.description, price: product.price, image: product.image, category: product.category || '', stock: product.stock });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    fetchProducts();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status });
    fetchOrders();
  };

  const statusColors = { pending: '#f59e0b', processing: '#3b82f6', shipped: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444' };

  return (
    <div className="container">
      <h2>Admin Dashboard</h2>
      <div className="admin-tabs">
        <button className={`tab ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>Products ({products.length})</button>
        <button className={`tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>Orders ({orders.length})</button>
      </div>

      {tab === 'products' && (
        <div className="admin-section">
          <h3>{editing ? 'Edit Product' : 'Add Product'}</h3>
          <form onSubmit={handleSubmit} className="product-form">
            <input placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="form-input" />
            <textarea placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="form-input" />
            <div className="form-row">
              <input type="number" step="0.01" placeholder="Price" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required className="form-input" />
              <input type="number" placeholder="Stock" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="form-input" />
            </div>
            <div className="form-row">
              <input placeholder="Image URL" value={form.image} onChange={e => setForm({...form, image: e.target.value})} className="form-input" />
              <input placeholder="Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="form-input" />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'} Product</button>
              {editing && <button type="button" className="btn btn-outline" onClick={() => { setEditing(null); setForm({ name: '', description: '', price: '', image: '', category: '', stock: '' }); }}>Cancel</button>}
            </div>
          </form>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>${Number(p.price).toFixed(2)}</td>
                    <td>{p.stock}</td>
                    <td className="actions">
                      <button onClick={() => editProduct(p)} className="btn btn-outline btn-sm">Edit</button>
                      <button onClick={() => deleteProduct(p.id)} className="btn btn-danger btn-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="admin-section">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>ID</th><th>Customer</th><th>Email</th><th>Total</th><th>Status</th><th>Date</th><th>Items</th><th>Action</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.username}</td>
                    <td>{o.email}</td>
                    <td>${Number(o.total).toFixed(2)}</td>
                    <td><span className="status-badge" style={{ backgroundColor: statusColors[o.status] || '#6b7280' }}>{o.status}</span></td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td className="order-items-cell">
                      {o.items?.map(i => <span key={i.id} className="order-item-chip">{i.name} × {i.quantity}</span>)}
                    </td>
                    <td>
                      <select value={o.status} onChange={e => updateStatus(o.id, e.target.value)} className="status-select">
                        {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
