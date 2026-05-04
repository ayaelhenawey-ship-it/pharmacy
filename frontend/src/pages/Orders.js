import React, { useEffect, useState } from "react";
import API from "../api";
import "./Orders.css";

const statusColor = { pending: "badge-yellow", confirmed: "badge-blue", delivered: "badge-green" };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/orders/my")
      .then(({ data }) => setOrders(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><div className="container loading">Loading...</div></div>;

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">My Orders</h1>
        {orders.length === 0 ? (
          <div className="empty">You have no orders yet.</div>
        ) : (
          orders.map(order => (
            <div key={order._id} className="order-card card">
              <div className="order-header">
                <div>
                  <span className="order-id">Order #{order._id.slice(-8).toUpperCase()}</span>
                  <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <span className={`badge ${statusColor[order.status]}`}>{order.status}</span>
              </div>
              <div className="order-items">
                {order.items.map((item, i) => (
                  <div key={i} className="order-item">
                    <span>💊 {item.name}</span>
                    <span>x{item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="order-total">Total: <strong>${order.totalPrice.toFixed(2)}</strong></div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
