import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">💊 MediCare</Link>
        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <Link to="/medicines">Medicines</Link>
          {user && <Link to="/orders">My Orders</Link>}
          {user?.role === "admin" && <Link to="/admin">Admin</Link>}
          {user ? (
            <>
              <span className="nav-user">Hi, {user.username}</span>
              <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"><button className="btn btn-outline">Login</button></Link>
              <Link to="/signup"><button className="btn btn-primary">Sign Up</button></Link>
            </>
          )}
          <Link to="/cart" className="cart-icon">
            🛒 <span className="cart-count">{cart.length}</span>
          </Link>
        </div>
        <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
      </div>
    </nav>
  );
}
