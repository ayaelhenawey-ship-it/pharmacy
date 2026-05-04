import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>Your Health, <span>Our Priority</span></h1>
            <p>Browse thousands of medicines and healthcare products delivered to your door.</p>
            <Link to="/medicines"><button className="btn btn-primary hero-btn">Shop Now →</button></Link>
          </div>
          <div className="hero-img">💊</div>
        </div>
      </section>

      <section className="features container">
        <div className="feature-card">
          <span>🚚</span>
          <h3>Fast Delivery</h3>
          <p>Get your medicines delivered within 24 hours</p>
        </div>
        <div className="feature-card">
          <span>✅</span>
          <h3>100% Authentic</h3>
          <p>All products are certified and verified</p>
        </div>
        <div className="feature-card">
          <span>💰</span>
          <h3>Best Prices</h3>
          <p>Competitive pricing on all medicines</p>
        </div>
        <div className="feature-card">
          <span>🔒</span>
          <h3>Secure Payment</h3>
          <p>Your transactions are fully protected</p>
        </div>
      </section>
    </div>
  );
}
