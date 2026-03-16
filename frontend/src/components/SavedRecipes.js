import React, { useState, useEffect } from "react";
import RecipeDataService from "../services/recipeDataService";
import { useNavigate } from "react-router-dom";
import { flushSync } from "react-dom";
import "./style.css";

const SavedRecipes = ({ user }) => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login", { state: { from: "/saved" } });
      return;
    }
    RecipeDataService.getSavedRecipes(user.id)
      .then((res) => setRecipes(res.data || []))
      .catch(() => setRecipes([]))
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const handleRecipeClick = (recipe) => {
    if (typeof document.startViewTransition === "function") {
      document.startViewTransition(() => {
        flushSync(() => {
          navigate(`/recipes/${recipe.id}`, { state: { recipe } });
        });
      });
    } else {
      navigate(`/recipes/${recipe.id}`, { state: { recipe } });
    }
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
          <div className="mk-section-title">Saved Recipes</div>
        </div>
        {loading ? (
          <div className="mk-status">Loading…</div>
        ) : recipes.length === 0 ? (
          <div className="mk-status">No saved recipes. Save some from the home page!</div>
        ) : (
          <div className="mk-list">
            {recipes.map((recipe) => (
              <div
                key={recipe.id}
                className="mk-card"
                onClick={() => handleRecipeClick(recipe)}
              >
                <div className="mk-card-media">
                  <img
                    src={recipe.image || "https://via.placeholder.com/600x400"}
                    alt={recipe.title}
                    className="mk-card-img"
                    loading="lazy"
                    draggable="false"
                  />
                  {recipe.readyInMinutes && (
                    <div className="mk-time">
                      <span className="mk-clock">⏱</span> {recipe.readyInMinutes} min
                    </div>
                  )}
                </div>
                <div className="mk-card-body">
                  <div className="mk-card-title">{recipe.title}</div>
                  <div className="mk-card-sub">
                    {[recipe.cuisines?.[0], recipe.diets?.[0]].filter(Boolean).join(" • ") || "Tap to view"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <nav className="mk-bottomnav" aria-label="Bottom navigation">
        <button type="button" className="mk-navitem" onClick={() => navigate("/recipes")}>
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 3 3 10v10a1 1 0 0 0 1 1h5v-7h6v7h5a1 1 0 0 0 1-1V10l-9-7Z" fill="currentColor" /></svg>
          <span>Home</span>
        </button>
        <button type="button" className="mk-navitem is-active">
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M12.1 21s-7.1-4.4-9.5-8.4C.7 9.3 2.2 6 5.6 5.2c1.7-.4 3.4.2 4.5 1.4 1.1-1.2 2.8-1.8 4.5-1.4 3.4.8 4.9 4.1 3 7.4-2.4 4-9.5 8.4-9.5 8.4Z" fill="currentColor" /></svg>
          <span>Saved</span>
        </button>
        <button type="button" className="mk-navitem" onClick={() => navigate("/pantry")}>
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

export default SavedRecipes;
