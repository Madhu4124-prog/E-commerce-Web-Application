import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);

  const handleAdd = async () => {
    try {
      await addToCart(product.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="product-card">
      <div className="product-img-wrap">
        <img src={product.image} alt={product.name} className="product-img" loading="lazy" />
      </div>
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>
        <div className="product-footer">
          <span className="product-price">${Number(product.price).toFixed(2)}</span>
          {user ? (
            <div className="product-actions">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={qty}
                onChange={e => setQty(Math.min(product.stock, Math.max(1, parseInt(e.target.value) || 1)))}
                className="qty-input"
              />
              <button
                onClick={handleAdd}
                className={`btn ${added ? 'btn-success' : 'btn-primary'}`}
                disabled={product.stock === 0}
              >
                {product.stock === 0 ? 'Out of Stock' : added ? 'Added!' : 'Add to Cart'}
              </button>
            </div>
          ) : (
            <p className="login-prompt">Login to purchase</p>
          )}
        </div>
        {product.stock > 0 && product.stock <= 5 && (
          <p className="stock-warning">Only {product.stock} left!</p>
        )}
      </div>
    </div>
  );
}
