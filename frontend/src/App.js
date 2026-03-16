import React, { useState, useEffect } from "react";
import { Routes, Route, NavLink, useNavigate } from "react-router-dom";
import { flushSync } from "react-dom";
import Cookies from "js-cookie";

import "bootstrap/dist/css/bootstrap.min.css";
import RecipeGallery from "./components/recipeGallery";
import RecipeDetail from "./components/recipeDetail";
import AddReview from "./components/addReview";
import Login from "./components/login";
import SavedRecipes from "./components/SavedRecipes";
import Pantry from "./components/Pantry";
import Profile from "./components/Profile";
import "./App.css";

import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";

function App() {
  const [user, setUser] = useState(null);
  const isAuthenticated = !!Cookies.get("auth");
  const navigate = useNavigate();

  useEffect(() => {
    if (!user && isAuthenticated) {
      setUser(JSON.parse(Cookies.get("auth")));
    }
  }, [user, isAuthenticated]);

  const loginSetter = (user) => {
    setUser(user);
  };

  async function logout() {
    setUser(null);
    Cookies.remove("auth");
  }

  return (
    <div className="App">
      <Navbar
        bg="light"
        expand="lg"
        className="Navbar"
        style={{ paddingLeft: "20px" }}
      >
        <Navbar.Brand
          onClick={() => {
            if (typeof document.startViewTransition === "function") {
              document.startViewTransition(() => {
                flushSync(() => {
                  navigate(`/recipes`);
                });
              });
            } else {
              navigate(`/recipes`);
            }
          }}
          style={{ cursor: "pointer" }}
        >
          Recipe Gallery
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="mr-auto">
            <Nav.Link
              as={NavLink}
              to="/recipes"
            >
              Recipes
            </Nav.Link>
            <Nav.Link
              as={NavLink}
              to={user ? "" : "/login"}
              onClick={user ? logout : null}
            >
              {user ? "Logout" : "Login"}
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Navbar>

      <Routes>
        <Route path="/" element={<RecipeGallery user={user} />}></Route>
        <Route path="/recipes" element={<RecipeGallery user={user} />}></Route>
        <Route path="/recipes/:id" element={<RecipeDetail user={user} />}></Route>
        <Route
          path="/recipes/:id/review"
          element={<AddReview user={user} />}
        ></Route>
        <Route
          path="/login"
          element={<Login user={user} loginSetter={loginSetter} />}
        ></Route>
        <Route path="/saved" element={<SavedRecipes user={user} />}></Route>
        <Route path="/pantry" element={<Pantry user={user} />}></Route>
        <Route path="/profile" element={<Profile user={user} onLogout={logout} />}></Route>
      </Routes>
    </div>
  );
}

export default App;
