import React, { useEffect, useState } from "react";
import API from "../api";
import { useCart } from "../context/CartContext";
import "./Medicines.css";

const CATEGORIES = ["All", "Pain Relief", "Antibiotics", "Vitamins", "Allergy", "Diabetes", "Heart", "Other"];
const BACKEND_URL = process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5000";

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const { addToCart } = useCart();
  const [added, setAdded] = useState({});

  useEffect(() => {
    fetchMedicines();
  }, [category, search]);

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== "All") params.category = category;
      if (search) params.search = search;
      const { data } = await API.get("/medicines", { params });
      setMedicines(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (medicine) => {
    addToCart(medicine);
    setAdded(prev => ({ ...prev, [medicine._id]: true }));
    setTimeout(() => setAdded(prev => ({ ...prev, [medicine._id]: false })), 1500);
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Our Medicines</h1>
        <div className="medicines-controls">
          <input type="text" placeholder="Search medicines..." value={search}
            onChange={e => setSearch(e.target.value)} className="search-input" />
          <div className="categories">
            {CATEGORIES.map(c => (
              <button key={c} className={`cat-btn ${category === c ? "active" : ""}`}
                onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : medicines.length === 0 ? (
          <div className="empty">No medicines found</div>
        ) : (
          <div className="medicines-grid">
            {medicines.map(m => (
              <div key={m._id} className="medicine-card card">
                <div className="medicine-img">
                  {m.image
                    ? <img src={`${BACKEND_URL}/uploads/${m.image}`} alt={m.name} />
                    : <span>💊</span>}
                </div>
                <div className="medicine-info">
                  <span className="badge badge-green">{m.category}</span>
                  <h3>{m.name}</h3>
                  <p>{m.description}</p>
                  <div className="medicine-footer">
                    <span className="price">${m.price.toFixed(2)}</span>
                    <span className={`stock ${m.stock === 0 ? "out" : ""}`}>
                      {m.stock === 0 ? "Out of stock" : `${m.stock} in stock`}
                    </span>
                  </div>
                  <button className="btn btn-primary add-btn"
                    onClick={() => handleAdd(m)} disabled={m.stock === 0}>
                    {added[m._id] ? "✓ Added!" : "Add to Cart"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
