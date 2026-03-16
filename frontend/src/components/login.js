import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { flushSync } from "react-dom";
import Cookies from "js-cookie";
import authService from "../services/authService";

function Login({ loginSetter }) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [newUser, setNewUser] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const recipeId = location?.state?.recipeId;
  const from = location?.state?.from;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !password) {
      setError("Name and password are required.");
      return;
    }
    if (newUser && password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    setLoading(true);
    const apiCall = newUser
      ? authService.signup(name.trim(), password)
      : authService.login(name.trim(), password);
    apiCall
      .then((response) => {
        const u = response.data.user;
        const authUser = { name: u.name, id: u._id };
        setUser(authUser);
        loginSetter(authUser);
        const exp = new Date();
        exp.setMonth(exp.getMonth() + 1);
        Cookies.set("auth", JSON.stringify(authUser), { expires: exp });
        setLoading(false);
        if (from) navigate(from, { replace: true });
      })
      .catch((err) => {
        setLoading(false);
        setError(err.response?.data?.error || "Something went wrong.");
      });
  };

  return (
    <div className="centered">
      {user == null ? (
        <div className="loginSection">
          {recipeId ? (
            <img
              className="back-icon"
              alt="back"
              src="https://cdn-icons-png.flaticon.com/512/32/32213.png"
              onClick={() => navigate(`/recipes/${recipeId}`)}
            />
          ) : (
            <img
              className="back-icon"
              alt="back"
              src="https://cdn-icons-png.flaticon.com/512/32/32213.png"
              onClick={() => navigate("/recipes")}
            />
          )}
          <h3>{newUser ? "Sign Up" : "Login"}</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="username"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={newUser ? "new-password" : "current-password"}
            />
            {error && <p className="login-error">{error}</p>}
            <div className="loginActions">
              {!newUser && (
                <div className="signup" onClick={() => setNewUser(true)}>
                  Don't have an account? Sign Up
                </div>
              )}
              <div className="loginButton">
                <button type="submit" disabled={loading}>
                  {loading ? "…" : newUser ? "Sign Up" : "Login"}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div className="centered">
          <div className="addCommentResponse">
            <h5>{user.name} logged in successfully.</h5>
            {recipeId ? (
              <Link to={`/recipes/${recipeId}`}>Back to Recipe</Link>
            ) : (
              <Link to="/recipes">Back to Recipes</Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
export default Login;
