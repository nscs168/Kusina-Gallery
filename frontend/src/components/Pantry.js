import React, { useState, useEffect } from "react";
import RecipeDataService from "../services/recipeDataService";
import { useNavigate } from "react-router-dom";
import "./style.css";

const Pantry = ({ user }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const load = () => {
    if (!user) return;
    RecipeDataService.getPantry(user.id)
      .then((res) => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) {
      navigate("/login", { state: { from: "/pantry" } });
      return;
    }
    load();
  }, [user, navigate]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    RecipeDataService.addPantryItem(user.id, name.trim(), quantity, unit)
      .then(() => {
        setName("");
        setQuantity("");
        setUnit("");
        load();
      })
      .finally(() => setSubmitting(false));
  };

  const handleRemove = (itemId) => {
    RecipeDataService.removePantryItem(user.id, itemId)
      .then(() => load())
      .catch(() => {});
  };

  if (!user) return null;

  return (
    <div className="mk-home">
      <header className="mk-topbar">
        <div className="mk-brand" onClick={() => navigate("/recipes")} role="button" tabIndex={0}>
          <img className="mk-logo" src="/logo.png" alt="myKusina" draggable="false" />
          <div className="mk-brand-text">myKusina</div>
        </div>
      </header>
      <section className="mk-section">
        <div className="mk-section-head">
          <div className="mk-section-title">Pantry</div>
        </div>
        <form className="mk-pantry-form" onSubmit={handleAdd}>
          <input
            type="text"
            className="mk-pantry-input"
            placeholder="Item name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="text"
            className="mk-pantry-qty"
            placeholder="Qty"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <input
            type="text"
            className="mk-pantry-unit"
            placeholder="Unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
          <button type="submit" className="mk-applybtn" disabled={submitting || !name.trim()}>
            Add
          </button>
        </form>
        {loading ? (
          <div className="mk-status">Loading…</div>
        ) : items.length === 0 ? (
          <div className="mk-status">No pantry items. Add ingredients you have at home.</div>
        ) : (
          <ul className="mk-pantry-list">
            {items.map((item) => (
              <li key={item._id} className="mk-pantry-item">
                <span className="mk-pantry-item-name">{item.name}</span>
                {(item.quantity || item.unit) && (
                  <span className="mk-pantry-item-meta">
                    {[item.quantity, item.unit].filter(Boolean).join(" ")}
                  </span>
                )}
                <button
                  type="button"
                  className="mk-pantry-remove"
                  onClick={() => handleRemove(item._id)}
                  aria-label="Remove"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <nav className="mk-bottomnav" aria-label="Bottom navigation">
        <button type="button" className="mk-navitem" onClick={() => navigate("/recipes")}>
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 3 3 10v10a1 1 0 0 0 1 1h5v-7h6v7h5a1 1 0 0 0 1-1V10l-9-7Z" fill="currentColor" /></svg>
          <span>Home</span>
        </button>
        <button type="button" className="mk-navitem" onClick={() => navigate("/saved")}>
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12.1 21s-7.1-4.4-9.5-8.4C.7 9.3 2.2 6 5.6 5.2c1.7-.4 3.4.2 4.5 1.4 1.1-1.2 2.8-1.8 4.5-1.4 3.4.8 4.9 4.1 3 7.4-2.4 4-9.5 8.4-9.5 8.4Z" fill="currentColor" /></svg>
          <span>Saved</span>
        </button>
        <button type="button" className="mk-navitem is-active">
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 6h14l-2 12H9L7 6Zm-2 0h2l2 12H7L5 6Zm5 14h9a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2Z" fill="currentColor" /></svg>
          <span>Pantry</span>
        </button>
        <button type="button" className="mk-navitem" onClick={() => navigate("/profile")}>
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z" fill="currentColor" /></svg>
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
};

export default Pantry;
