import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { items, loading, updateQuantity, removeItem, total } = useCart();
  const { user } = useAuth();

  if (loading) return <div className="container"><p>Loading cart...</p></div>;
  if (!user) return <div className="container"><p>Please <Link to="/login">login</Link> to view your cart.</p></div>;
  if (items.length === 0) return <div className="container"><p>Your cart is empty. <Link to="/">Shop now</Link></p></div>;

  return (
    <div className="container">
      <h2>Shopping Cart ({items.length} items)</h2>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map(item => (
            <div key={item.id} className="cart-item">
              <img src={item.image} alt={item.name} className="cart-item-img" />
              <div className="cart-item-info">
                <h4>{item.name}</h4>
                <p className="cart-item-price">${Number(item.price).toFixed(2)}</p>
              </div>
              <div className="cart-item-qty">
                <button
                  onClick={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}
                  className="btn btn-outline btn-square"
                  disabled={item.quantity <= 1}
                >−</button>
                <span className="qty-value">{item.quantity}</span>
                <button
                  onClick={() => item.quantity < item.stock && updateQuantity(item.id, item.quantity + 1)}
                  className="btn btn-outline btn-square"
                  disabled={item.quantity >= item.stock}
                >+</button>
              </div>
              <p className="cart-item-subtotal">${(item.price * item.quantity).toFixed(2)}</p>
              <button onClick={() => removeItem(item.id)} className="btn btn-danger btn-sm">Remove</button>
            </div>
          ))}
        </div>
        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <hr />
          <div className="summary-row total">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <Link to="/checkout" className="btn btn-primary btn-block">Proceed to Checkout</Link>
        </div>
      </div>
    </div>
  );
}
