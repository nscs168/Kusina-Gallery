import React, { useState } from "react";
import RecipeDataService from "../services/recipeDataService";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { flushSync } from "react-dom";

import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";

const AddReview = ({ user }) => {
  let editing = false;
  let initialCommentState = "";
  let initialRating = 5;
  const navigate = useNavigate();
  const location = useLocation();
  const recipe = location.state?.recipe;
  const currentReview = location.state?.currentReview;

  if (currentReview) {
    editing = true;
    initialCommentState = currentReview.comment;
    initialRating = currentReview.rating || 5;
  }

  const [comment, setComment] = useState(initialCommentState);
  const [rating, setRating] = useState(initialRating);
  const [submitted, setSubmitted] = useState(false);
  let { id } = useParams();

  const onChangeComment = (e) => {
    setComment(e.target.value);
  };

  const onChangeRating = (e) => {
    setRating(parseInt(e.target.value));
  };

  const saveReview = () => {
    if (comment !== "") {
      var data = {
        comment: comment,
        rating: rating,
        name: user.name,
        userId: user.id,
        recipeId: id,
      };
      if (editing) {
        data.reviewId = currentReview._id;
        RecipeDataService.updateReview(data)
          .then((response) => {
            setSubmitted(true);
          })
          .catch((e) => {
            console.log(e);
          });
      } else {
        RecipeDataService.createReview(data)
          .then((response) => {
            setSubmitted(true);
          })
          .catch((e) => {
            console.log(e);
          });
      }
    }
  };

  return (
    <div>
      <img
        className="back-icon"
        alt="backButton"
        src="https://cdn-icons-png.flaticon.com/512/32/32213.png"
        onClick={() => {
          if (typeof document.startViewTransition === "function") {
            document.startViewTransition(() => {
              flushSync(() => {
                navigate(`/recipes/${id}`, {
                  state: {
                    recipe: recipe,
                  },
                });
              });
            });
          } else {
            navigate(`/recipes/${id}`, {
              state: {
                recipe: recipe,
              },
            });
          }
        }}
      />
      <div className="centered">
        {recipe && (
          <Card className="review-recipe-card">
            <Card.Img
              variant="top"
              src={recipe.image || "https://via.placeholder.com/300"}
              className="review-recipe-image"
            />
            <Card.Body>
              <Card.Title>{recipe.title}</Card.Title>
            </Card.Body>
          </Card>
        )}
      </div>
      {submitted ? (
        <div className="centered">
          <div className="addCommentResponse">
            <h5>Review {editing ? "Updated" : "Submitted"} Successfully</h5>
            <Link
              to={`/recipes/${id}`}
              state={{
                recipe: recipe,
              }}
            >
              Back to Recipe
            </Link>
          </div>
        </div>
      ) : (
        <div className="centered">
          <div className="addCommentInputArea">
            <h3>{editing ? "Edit" : "Add"} Review</h3>
            <Form.Group className="rating-group">
              <Form.Label>Rating:</Form.Label>
              <Form.Select value={rating} onChange={onChangeRating}>
                <option value={5}>⭐⭐⭐⭐⭐ (5)</option>
                <option value={4}>⭐⭐⭐⭐ (4)</option>
                <option value={3}>⭐⭐⭐ (3)</option>
                <option value={2}>⭐⭐ (2)</option>
                <option value={1}>⭐ (1)</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="comment-group">
              <Form.Label>Review:</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                placeholder="Write your review..."
                value={comment}
                onChange={onChangeComment}
                required
              />
            </Form.Group>
            <div className="buttonRow">
              <Button onClick={saveReview} variant="primary">
                {editing ? "Update" : "Submit"} Review
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddReview;
