import React, { useState, useEffect } from "react";
import RecipeDataService from "../services/recipeDataService";
import { useNavigate } from "react-router-dom";
import { flushSync } from "react-dom";

import Form from "react-bootstrap/Form";

import "./style.css";

const QUICK_FILTERS = [
  { id: "all", label: "All", kind: "all" },
  { id: "vegan", label: "Vegan", kind: "diet", value: "Vegan" },
  // Spoonacular diet name for "Keto" is "Ketogenic"
  { id: "keto", label: "Keto", kind: "diet", value: "Ketogenic" },
  { id: "italian", label: "Italian", kind: "cuisine", value: "Italian" },
  { id: "mexican", label: "Mexican", kind: "cuisine", value: "Mexican" },
];

const RecipeGallery = ({ user }) => {
  const [recipes, setRecipes] = useState([]);
  const [cuisines, setCuisines] = useState([]);
  const [diets, setDiets] = useState([]);
  const [selectedCuisine, setSelectedCuisine] = useState(null);
  const [selectedDiet, setSelectedDiet] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [maxReadyTime, setMaxReadyTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    retrieveRecipes();
    retrieveCuisines();
    retrieveDiets();
  }, []);

  const retrieveRecipes = () => {
    setLoading(true);
    RecipeDataService.getAll()
      .then((response) => {
        setRecipes(response.data.recipes || []);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const retrieveCuisines = () => {
    RecipeDataService.getCuisines()
      .then((response) => {
        setCuisines(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const retrieveDiets = () => {
    RecipeDataService.getDiets()
      .then((response) => {
        setDiets(response.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim() === "" && !selectedCuisine && !selectedDiet && !maxReadyTime) {
      retrieveRecipes();
      return;
    }
    findRecipes();
  };

  const findRecipes = () => {
    setLoading(true);
    RecipeDataService.find(
      searchQuery || "",
      selectedCuisine,
      selectedDiet,
      maxReadyTime || null
    )
      .then((response) => {
        setRecipes(response.data.recipes || []);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const handleRandomRecipe = () => {
    setLoading(true);
    RecipeDataService.getRandom(selectedCuisine)
      .then((response) => {
        if (response.data) {
          navigate(`/recipes/${response.data.id}`, {
            state: {
              recipe: response.data,
            },
          });
        }
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const clearAll = () => {
    setSelectedCuisine(null);
    setSelectedDiet(null);
    setSearchQuery("");
    setMaxReadyTime("");
    setShowFilters(false);
    retrieveRecipes();
  };

  const handleCuisineSelect = (cuisine) => {
    const newCuisine = selectedCuisine === cuisine ? null : cuisine;
    setSelectedCuisine(newCuisine);
    // Use the new value directly in the search
    setLoading(true);
    RecipeDataService.find(
      searchQuery || "",
      newCuisine,
      selectedDiet,
      maxReadyTime || null
    )
      .then((response) => {
        setRecipes(response.data.recipes || []);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const handleDietSelect = (diet) => {
    const newDiet = selectedDiet === diet ? null : diet;
    setSelectedDiet(newDiet);
    // Use the new value directly in the search
    setLoading(true);
    RecipeDataService.find(
      searchQuery || "",
      selectedCuisine,
      newDiet,
      maxReadyTime || null
    )
      .then((response) => {
        setRecipes(response.data.recipes || []);
        setLoading(false);
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const handleRecipeClick = (recipe) => {
    if (typeof document.startViewTransition === "function") {
      document.startViewTransition(() => {
        flushSync(() => {
          navigate(`/recipes/${recipe.id}`, {
            state: {
              recipe: recipe,
            },
          });
        });
      });
    } else {
      navigate(`/recipes/${recipe.id}`, {
        state: {
          recipe: recipe,
        },
      });
    }
  };

  const activeQuickFilterId = (() => {
    if (!selectedCuisine && !selectedDiet) return "all";

    const matchDiet = QUICK_FILTERS.find(
      (f) =>
        f.kind === "diet" &&
        selectedDiet &&
        f.value.toLowerCase() === selectedDiet.toLowerCase()
    );
    if (matchDiet) return matchDiet.id;

    const matchCuisine = QUICK_FILTERS.find(
      (f) =>
        f.kind === "cuisine" &&
        selectedCuisine &&
        f.value.toLowerCase() === selectedCuisine.toLowerCase()
    );
    if (matchCuisine) return matchCuisine.id;

    return null;
  })();

  const applyQuickFilter = (filter) => {
    if (filter.kind === "all") {
      clearAll();
      return;
    }
    if (filter.kind === "diet") {
      handleDietSelect(filter.value);
      return;
    }
    if (filter.kind === "cuisine") {
      handleCuisineSelect(filter.value);
    }
  };

  const formatSubtitle = (recipe) => {
    const cuisine = recipe?.cuisines?.[0];
    const diet = recipe?.diets?.[0];
    const bits = [cuisine || diet].filter(Boolean);
    if (recipe?.readyInMinutes) bits.push(`${recipe.readyInMinutes} min`);
    return bits.length > 0 ? bits.join(" • ") : "Tap to view details";
  };

  const getAvgRating = (recipe) => {
    const reviews = recipe?.reviews;
    if (!Array.isArray(reviews) || reviews.length === 0) return null;
    const avg =
      reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length;
    if (!Number.isFinite(avg) || avg <= 0) return null;
    return avg.toFixed(1);
  };

  return (
    <div className="mk-home">
      <header className="mk-topbar">
        <div className="mk-brand" onClick={clearAll} role="button" tabIndex={0}>
          <img className="mk-logo" src="/logo.png" alt="myKusina" draggable="false" />
          <div className="mk-brand-text">myKusina</div>
        </div>
        <button className="mk-iconbtn" type="button" aria-label="Notifications">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M12 22a2.3 2.3 0 0 0 2.25-1.75h-4.5A2.3 2.3 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5-6.7V3a2 2 0 1 0-4 0v1.3A7 7 0 0 0 5 11v5l-1.6 1.6A1 1 0 0 0 4.1 19h15.8a1 1 0 0 0 .7-1.7L19 16Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </header>

      <div className="mk-search">
        <Form onSubmit={handleSearch} className="mk-search-form">
          <div className="mk-searchbar">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="mk-search-ico">
              <path
                d="M10.5 18a7.5 7.5 0 1 1 5.24-12.86A7.5 7.5 0 0 1 10.5 18Zm0-13a5.5 5.5 0 1 0 0 11a5.5 5.5 0 0 0 0-11Zm9.15 14.56l-3.1-3.1a1 1 0 1 0-1.42 1.42l3.1 3.1a1 1 0 0 0 1.42-1.42Z"
                fill="currentColor"
              />
            </svg>
            <input
              className="mk-search-input"
              type="text"
              placeholder="Search name or ingredients…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="button"
              className="mk-filterbtn"
              aria-label="Toggle filters"
              onClick={() => setShowFilters((v) => !v)}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="M10 18h4a1 1 0 0 0 0-2h-4a1 1 0 0 0 0 2ZM4 8a1 1 0 0 0 1 1h14a1 1 0 0 0 0-2H5a1 1 0 0 0-1 1Zm3 5h10a1 1 0 0 0 0-2H7a1 1 0 0 0 0 2Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          </div>
        </Form>

        {showFilters && (
          <div className="mk-advanced">
            <div className="mk-advanced-row">
              <div className="mk-advanced-label">Cuisine</div>
              <div className="mk-chiprow">
                {["All", ...cuisines.slice(0, 10)].map((c) => {
                  const value = c === "All" ? null : c;
                  const active = (value === null && !selectedCuisine) || selectedCuisine === value;
                  return (
                    <button
                      key={c}
                      type="button"
                      className={`mk-chip ${active ? "is-active" : ""}`}
                      onClick={() => handleCuisineSelect(value)}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mk-advanced-row">
              <div className="mk-advanced-label">Diet</div>
              <div className="mk-chiprow">
                {["All", ...diets.slice(0, 10)].map((d) => {
                  const value = d === "All" ? null : d;
                  const active = (value === null && !selectedDiet) || selectedDiet === value;
                  return (
                    <button
                      key={d}
                      type="button"
                      className={`mk-chip ${active ? "is-active" : ""}`}
                      onClick={() => handleDietSelect(value)}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mk-advanced-row">
              <div className="mk-advanced-label">Max time</div>
              <select
                className="mk-select"
                value={maxReadyTime || ""}
                onChange={(e) => setMaxReadyTime(e.target.value)}
              >
                <option value="">Any</option>
                <option value="15">15 min</option>
                <option value="30">30 min</option>
                <option value="45">45 min</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2+ hours</option>
              </select>
              <button className="mk-applybtn" type="button" onClick={findRecipes} disabled={loading}>
                Apply
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mk-quick">
        <div className="mk-quick-title">QUICK FILTERS</div>
        <div className="mk-chiprow">
          {QUICK_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`mk-chip ${activeQuickFilterId === f.id ? "is-active" : ""}`}
              onClick={() => applyQuickFilter(f)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <section className="mk-section">
        <div className="mk-section-head">
          <div className="mk-section-title">Trending Now</div>
          <button className="mk-seeall" type="button" onClick={clearAll}>
            See all
          </button>
        </div>

        {loading ? (
          <div className="mk-status">Loading recipes…</div>
        ) : recipes.length > 0 ? (
          <div className="mk-list">
            {recipes.map((recipe) => {
              const rating = getAvgRating(recipe);
              return (
                <div key={recipe.id} className="mk-card" onClick={() => handleRecipeClick(recipe)}>
                  <div className="mk-card-media">
                    <img
                      src={recipe.image || "https://via.placeholder.com/600x400"}
                      alt={recipe.title}
                      className="mk-card-img"
                      loading="lazy"
                      draggable="false"
                    />
                    {rating && (
                      <div className="mk-rating">
                        <span className="mk-star">★</span> {rating}
                      </div>
                    )}
                    {recipe.readyInMinutes && (
                      <div className="mk-time">
                        <span className="mk-clock">⏱</span> {recipe.readyInMinutes} min
                      </div>
                    )}
                  </div>
                  <div className="mk-card-body">
                    <div className="mk-card-title">{recipe.title}</div>
                    <div className="mk-card-sub">{formatSubtitle(recipe)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mk-status">No recipes found. Try adjusting your search.</div>
        )}
      </section>

      <button className="mk-fab" type="button" onClick={handleRandomRecipe} aria-label="Random recipe">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M7 3h10a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H7A2 2 0 0 1 5 8V5a2 2 0 0 1 2-2Zm0 11h10a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Zm2-8a1.25 1.25 0 1 0 0 .01V6Zm6 0a1.25 1.25 0 1 0 0 .01V6ZM9 17a1.25 1.25 0 1 0 0 .01V17Zm6 0a1.25 1.25 0 1 0 0 .01V17Z"
            fill="currentColor"
          />
        </svg>
      </button>

      <nav className="mk-bottomnav" aria-label="Bottom navigation">
        <button className="mk-navitem is-active" type="button" onClick={clearAll}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M12 3 3 10v10a1 1 0 0 0 1 1h5v-7h6v7h5a1 1 0 0 0 1-1V10l-9-7Z"
              fill="currentColor"
            />
          </svg>
          <span>Home</span>
        </button>
        <button className="mk-navitem" type="button" onClick={() => navigate(user ? "/saved" : "/login")}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M12.1 21s-7.1-4.4-9.5-8.4C.7 9.3 2.2 6 5.6 5.2c1.7-.4 3.4.2 4.5 1.4 1.1-1.2 2.8-1.8 4.5-1.4 3.4.8 4.9 4.1 3 7.4-2.4 4-9.5 8.4-9.5 8.4Z"
              fill="currentColor"
            />
          </svg>
          <span>Saved</span>
        </button>
        <button className="mk-navitem" type="button" onClick={() => navigate(user ? "/pantry" : "/login")}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M7 6h14l-2 12H9L7 6Zm-2 0h2l2 12H7L5 6Zm5 14h9a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2Z"
              fill="currentColor"
            />
          </svg>
          <span>Pantry</span>
        </button>
        <button className="mk-navitem" type="button" onClick={() => navigate(user ? "/profile" : "/login")}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z"
              fill="currentColor"
            />
          </svg>
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
};

export default RecipeGallery;
