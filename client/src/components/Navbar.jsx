import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useEffect } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items, fetchCart } = useCart();

  useEffect(() => {
    if (user) fetchCart();
  }, [user, fetchCart]);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-brand">ShopEase</Link>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          {user ? (
            <>
              <Link to="/cart" className="nav-link cart-link">
                Cart {items.length > 0 && <span className="badge">{items.length}</span>}
              </Link>
              {user.role === 'admin' && <Link to="/admin" className="nav-link">Admin</Link>}
              <button onClick={logout} className="btn btn-outline btn-sm">Logout ({user.username})</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
