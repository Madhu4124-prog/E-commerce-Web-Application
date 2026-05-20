import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [done, setDone] = useState(false);
  const [order, setOrder] = useState(null);

  if (!user) { navigate('/login'); return null; }
  if (items.length === 0 && !done) return (
    <div className="container">
      <p>Your cart is empty. <Link to="/">Shop now</Link></p>
    </div>
  );

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const res = await api.post('/orders', {
        items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity }))
      });
      setOrder(res.data);
      clearCart();
      setDone(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Order failed');
    } finally {
      setPlacing(false);
    }
  };

  if (done) {
    return (
      <div className="container">
        <div className="order-success">
          <div className="success-icon">✓</div>
          <h2>Order Placed Successfully!</h2>
          <p>Order ID: #{order?.id}</p>
          <p>Total: ${Number(order?.total).toFixed(2)}</p>
          <p>Status: {order?.status}</p>
          <Link to="/" className="btn btn-primary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>Checkout</h2>
      <div className="checkout-layout">
        <div className="checkout-items">
          <h3>Items</h3>
          {items.map(item => (
            <div key={item.id} className="checkout-item">
              <img src={item.image} alt={item.name} className="checkout-item-img" />
              <div>
                <h4>{item.name}</h4>
                <p>Qty: {item.quantity} × ${Number(item.price).toFixed(2)}</p>
              </div>
              <p className="checkout-item-total">${(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
        <div className="checkout-summary">
          <h3>Summary</h3>
          <div className="summary-row"><span>Items</span><span>{items.length}</span></div>
          <div className="summary-row"><span>Total</span><span>${total.toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>Free</span></div>
          <hr />
          <div className="summary-row total"><span>Total</span><span>${total.toFixed(2)}</span></div>
          <button onClick={placeOrder} className="btn btn-primary btn-block" disabled={placing}>
            {placing ? 'Placing Order...' : `Pay $${total.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
