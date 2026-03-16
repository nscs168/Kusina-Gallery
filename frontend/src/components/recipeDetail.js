import React, { useState, useEffect } from "react";
import RecipeDataService from "../services/recipeDataService";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { flushSync } from "react-dom";
import Cookies from "js-cookie";

import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/Badge";
import ListGroup from "react-bootstrap/ListGroup";
import Accordion from "react-bootstrap/Accordion";

import editButton from "./editIcon.png";
import deleteButton from "./deleteIcon.webp";

import "./style.css";

const RecipeDetail = ({ user }) => {
  const [recipe, setRecipe] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  let { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const recipeFromState = location.state?.recipe;

  useEffect(() => {
    if (recipeFromState) {
      setRecipe(recipeFromState);
      setLoading(false);
      if (user) {
        checkIfSaved();
      }
    } else {
      getRecipe(id);
    }
  }, [id, user]);

  const getRecipe = (recipeId) => {
    setLoading(true);
    RecipeDataService.get(recipeId)
      .then((response) => {
        setRecipe(response.data);
        setLoading(false);
        if (user) {
          checkIfSaved();
        }
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
      });
  };

  const checkIfSaved = () => {
    if (!user) return;
    RecipeDataService.checkSaved(id, user.id)
      .then((response) => {
        setIsSaved(response.data.saved);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleSaveRecipe = () => {
    if (!user) {
      navigate("/login", {
        state: {
          recipeId: id,
        },
      });
      return;
    }

    if (isSaved) {
      RecipeDataService.unsaveRecipe(id, user.id)
        .then(() => {
          setIsSaved(false);
        })
        .catch((e) => {
          console.log(e);
        });
    } else {
      RecipeDataService.saveRecipe({
        recipeId: id,
        userId: user.id,
        recipeData: recipe,
      })
        .then(() => {
          setIsSaved(true);
        })
        .catch((e) => {
          console.log(e);
        });
    }
  };

  const deleteReview = (reviewId, index) => {
    RecipeDataService.deleteReview(reviewId, user.id)
      .then((response) => {
        const updatedReviews = [
          ...recipe.reviews.slice(0, index),
          ...recipe.reviews.slice(index + 1),
        ];
        setRecipe((prevState) => ({
          ...prevState,
          reviews: updatedReviews,
        }));
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      if (typeof document.startViewTransition === "function") {
        document.startViewTransition(() => {
          flushSync(() => {
            navigate(`/recipes`);
          });
        });
      } else {
        navigate(`/recipes`);
      }
    }
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (loading) {
    return (
      <div className="centered">
        <div>Loading recipe...</div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="centered">
        <div>Recipe not found</div>
      </div>
    );
  }

  const instructions =
    recipe.analyzedInstructions && recipe.analyzedInstructions.length > 0
      ? recipe.analyzedInstructions[0].steps
      : [];

  return (
    <div className="recipe-detail-page">
      <img
        className="back-icon"
        alt="backButton"
        src="https://cdn-icons-png.flaticon.com/512/32/32213.png"
        draggable="false"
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
      />
      <Container>
        <Row>
          <Col md={6}>
            <div className="recipe-image-section">
              <img
                src={recipe.image || "https://via.placeholder.com/500"}
                alt={recipe.title}
                className="detail-recipe-image"
              />
              <div className="recipe-actions">
                <Button
                  variant={isSaved ? "danger" : "primary"}
                  onClick={handleSaveRecipe}
                  className="save-button"
                >
                  {isSaved ? "💾 Saved" : "💾 Save Recipe"}
                </Button>
              </div>
            </div>
          </Col>
          <Col md={6}>
            <div className="recipe-info-section">
              <h1 className="recipe-detail-title">{recipe.title}</h1>
              <div className="recipe-meta">
                <Badge bg="info" className="meta-badge">
                  ⏱ {recipe.readyInMinutes || "N/A"} minutes
                </Badge>
                <Badge bg="info" className="meta-badge">
                  🍽 {recipe.servings || "N/A"} servings
                </Badge>
                {recipe.cuisines && recipe.cuisines.length > 0 && (
                  <Badge bg="secondary" className="meta-badge">
                    {recipe.cuisines[0]}
                  </Badge>
                )}
              </div>

              {recipe.summary && (
                <div
                  className="recipe-summary"
                  dangerouslySetInnerHTML={{ __html: recipe.summary }}
                />
              )}

              {recipe.extendedIngredients && recipe.extendedIngredients.length > 0 && (
                <Card className="ingredients-card">
                  <Card.Header>
                    <h4>Ingredients</h4>
                  </Card.Header>
                  <ListGroup variant="flush">
                    {recipe.extendedIngredients.map((ingredient, idx) => (
                      <ListGroup.Item key={idx}>
                        {ingredient.original}
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </Card>
              )}

              {instructions.length > 0 && (
                <Card className="instructions-card">
                  <Card.Header>
                    <h4>Instructions</h4>
                  </Card.Header>
                  <Card.Body>
                    <ol className="instructions-list">
                      {instructions.map((step, idx) => (
                        <li key={idx} className="instruction-step">
                          {step.step}
                        </li>
                      ))}
                    </ol>
                  </Card.Body>
                </Card>
              )}

              {recipe.sourceUrl && (
                <div className="source-link">
                  <a
                    href={recipe.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Original Recipe →
                  </a>
                </div>
              )}
            </div>
          </Col>
        </Row>

        <Row className="reviews-section">
          <Col>
            <h4 className="reviews-header">
              Reviews
              {user ? (
                <img
                  className="add-icon"
                  alt="AddReview"
                  src="https://png.pngtree.com/element_our/sm/20180516/sm_5afbe35ff3ec9.jpg"
                  draggable="false"
                  onClick={() => {
                    if (typeof document.startViewTransition === "function") {
                      document.startViewTransition(() => {
                        flushSync(() => {
                          navigate(`/recipes/${id}/review`, {
                            state: {
                              recipe: recipe,
                            },
                          });
                        });
                      });
                    } else {
                      navigate(`/recipes/${id}/review`, {
                        state: {
                          recipe: recipe,
                        },
                      });
                    }
                  }}
                />
              ) : (
                <img
                  className="add-icon"
                  alt="AddReview"
                  src="https://png.pngtree.com/element_our/sm/20180516/sm_5afbe35ff3ec9.jpg"
                  draggable="false"
                  onClick={() => {
                    navigate("/login", {
                      state: {
                        recipeId: id,
                      },
                    });
                  }}
                />
              )}
            </h4>

            <div className="reviews-list">
              {recipe.reviews && recipe.reviews.length > 0 ? (
                recipe.reviews
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((review, index) => (
                    <Card key={review._id} className="review-card">
                      <Card.Body>
                        <div className="review-header">
                          <div>
                            <h6 className="review-name">{review.name}</h6>
                            <div className="review-rating">
                              {"⭐".repeat(review.rating || 5)}
                            </div>
                            <div className="review-date">
                              {new Date(review.date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </div>
                          </div>
                          {user &&
                            user.name === review.name &&
                            user.id === review.userId && (
                              <div className="review-actions">
                                <Link
                                  to={`/recipes/${id}/review`}
                                  state={{
                                    currentReview: review,
                                    recipe: recipe,
                                  }}
                                >
                                  <img
                                    className="edit-icon"
                                    src={editButton}
                                    draggable="false"
                                    alt="Edit"
                                  />
                                </Link>
                                <button
                                  variant="link"
                                  onClick={() => deleteReview(review._id, index)}
                                  className="delete-button"
                                >
                                  <img
                                    className="delete-icon"
                                    src={deleteButton}
                                    draggable="false"
                                    alt="Delete"
                                  />
                                </button>
                              </div>
                            )}
                        </div>
                        <p className="review-content">{review.comment}</p>
                      </Card.Body>
                    </Card>
                  ))
              ) : (
                <div className="no-reviews">
                  <p>No reviews yet.</p>
                  {user ? (
                    <p
                      className="add-review-link"
                      onClick={() => {
                        navigate(`/recipes/${id}/review`, {
                          state: {
                            recipe: recipe,
                          },
                        });
                      }}
                    >
                      Be the first to review this recipe!
                    </p>
                  ) : (
                    <p
                      className="add-review-link"
                      onClick={() => {
                        navigate("/login", {
                          state: {
                            recipeId: id,
                          },
                        });
                      }}
                    >
                      Login to add a review!
                    </p>
                  )}
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default RecipeDetail;
