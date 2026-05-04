import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import API from "../api";
import "./Cart.css";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart, total } = useCart();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleOrder = async () => {
    setLoading(true);
    try {
      const items = cart.map(i => ({ medicineId: i._id, quantity: i.quantity }));
      await API.post("/orders", { items });
      clearCart();
      setSuccess(true);
      setTimeout(() => navigate("/orders"), 2000);
    } catch (err) {
      alert(err.response?.data?.message || "Order failed");
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="page">
      <div className="container">
        <div className="order-success card">
          <div className="success-icon">✅</div>
          <h2>Order Placed Successfully!</h2>
          <p>Redirecting to your orders...</p>
        </div>
      </div>
    </div>
  );

  if (cart.length === 0) return (
    <div className="page">
      <div className="container">
        <div className="empty-cart card">
          <div>🛒</div>
          <h2>Your cart is empty</h2>
          <p>Add some medicines to get started</p>
          <button className="btn btn-primary" onClick={() => navigate("/medicines")}>Browse Medicines</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Your Cart</h1>
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map(item => (
              <div key={item._id} className="cart-item card">
                <div className="item-icon">💊</div>
                <div className="item-info">
                  <h3>{item.name}</h3>
                  <span className="item-price">${item.price.toFixed(2)} each</span>
                </div>
                <div className="item-qty">
                  <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
                </div>
                <span className="item-total">${(item.price * item.quantity).toFixed(2)}</span>
                <button className="remove-btn" onClick={() => removeFromCart(item._id)}>✕</button>
              </div>
            ))}
          </div>
          <div className="cart-summary card">
            <h2>Order Summary</h2>
            <div className="summary-row"><span>Items ({cart.length})</span><span>${total.toFixed(2)}</span></div>
            <div className="summary-row"><span>Delivery</span><span className="free">Free</span></div>
            <div className="summary-total"><span>Total</span><span>${total.toFixed(2)}</span></div>
            <button className="btn btn-primary order-btn" onClick={handleOrder} disabled={loading}>
              {loading ? "Placing Order..." : "Place Order"}
            </button>
            <button className="btn btn-outline clear-btn" onClick={clearCart}>Clear Cart</button>
          </div>
        </div>
      </div>
    </div>
  );
}
