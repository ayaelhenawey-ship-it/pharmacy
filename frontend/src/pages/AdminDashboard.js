import React, { useEffect, useState } from "react";
import API from "../api";
import "./Admin.css";

const CATEGORIES = ["Pain Relief", "Antibiotics", "Vitamins", "Allergy", "Diabetes", "Heart", "Other"];

export default function AdminDashboard() {
  const [tab, setTab] = useState("medicines");
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", stock: "", category: "Pain Relief" });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchMedicines(); fetchOrders(); }, []);

  const fetchMedicines = async () => {
    const { data } = await API.get("/medicines");
    setMedicines(data);
  };

  const fetchOrders = async () => {
    const { data } = await API.get("/orders");
    setOrders(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("stock", form.stock);
      fd.append("category", form.category);
      if (imageFile) fd.append("image", imageFile);
      if (editItem) {
        await API.put(`/medicines/${editItem._id}`, fd);
      } else {
        await API.post("/medicines", fd);
      }
      resetForm();
      fetchMedicines();
    } catch (err) {
      alert(err.response?.data?.message || "Error saving medicine");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this medicine?")) return;
    await API.delete(`/medicines/${id}`);
    fetchMedicines();
  };

  const handleEdit = (m) => {
    setEditItem(m);
    setForm({ name: m.name, description: m.description || "", price: m.price, stock: m.stock, category: m.category });
    setImageFile(null);
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditItem(null);
    setForm({ name: "", description: "", price: "", stock: "", category: "Pain Relief" });
    setImageFile(null);
  };

  const handleStatusChange = async (id, status) => {
    await API.put(`/orders/${id}`, { status });
    fetchOrders();
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Admin Dashboard</h1>
        <div className="admin-tabs">
          <button className={`tab-btn ${tab === "medicines" ? "active" : ""}`} onClick={() => setTab("medicines")}>
            💊 Medicines ({medicines.length})
          </button>
          <button className={`tab-btn ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
            📦 Orders ({orders.length})
          </button>
        </div>

        {tab === "medicines" && (
          <>
            <div className="admin-actions">
              <button className="btn btn-primary" type="button" onClick={() => { resetForm(); setShowForm(true); }}>+ Add Medicine</button>
            </div>

            {showForm && (
              <div className="admin-form card">
                <h2>{editItem ? "Edit Medicine" : "Add New Medicine"}</h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Name</label>
                    <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
                  </div>
                  <div className="form-group full">
                    <label>Description</label>
                    <textarea rows="2" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <div className="form-group full">
                    <label>Image</label>
                    <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
                  </div>
                </div>
                <div className="form-btns">
                  <button className="btn btn-primary" type="button" disabled={loading} onClick={handleSubmit}>
                    {loading ? "Saving..." : "Save"}
                  </button>
                  <button className="btn btn-outline" type="button" onClick={resetForm}>Cancel</button>
                </div>
              </div>
            )}

            <div className="medicines-table card">
              <table>
                <thead>
                  <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {medicines.map(m => (
                    <tr key={m._id}>
                      <td>{m.name}</td>
                      <td><span className="badge badge-green">{m.category}</span></td>
                      <td>${Number(m.price).toFixed(2)}</td>
                      <td className={m.stock === 0 ? "out-stock" : ""}>{m.stock}</td>
                      <td className="actions">
                        <button className="btn-sm edit" type="button" onClick={() => handleEdit(m)}>Edit</button>
                        <button className="btn-sm del" type="button" onClick={() => handleDelete(m._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "orders" && (
          <div className="orders-list">
            {orders.length === 0 && <div className="empty">No orders yet.</div>}
            {orders.map(order => (
              <div key={order._id} className="order-card card">
                <div className="order-header">
                  <div>
                    <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                    <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
                    {order.userId && <span className="order-user">— {order.userId.username} ({order.userId.email})</span>}
                  </div>
                  <select className="status-select" value={order.status} onChange={e => handleStatusChange(order._id, e.target.value)}>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
                <div className="order-items-list">
                  {order.items.map((item, i) => (
                    <span key={i} className="order-item-tag">{item.name} x{item.quantity}</span>
                  ))}
                </div>
                <div className="order-total">Total: <strong>${order.totalPrice.toFixed(2)}</strong></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}