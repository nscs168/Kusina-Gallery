import RecipeDAO from "../dao/recipeDAO.js";

export default class ReviewsController {
  static async apiPostReview(req, res, next) {
    try {
      const recipeId = req.body.recipeId;
      const comment = req.body.comment;
      const rating = req.body.rating || 5;
      const userInfo = {
        name: req.body.name,
        id: req.body.userId,
      };
      const date = new Date();

      const ReviewResponse = await RecipeDAO.addReview(
        recipeId,
        userInfo,
        comment,
        rating,
        date
      );
      res.json(ReviewResponse);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }

  static async apiUpdateReview(req, res, next) {
    try {
      const reviewId = req.body.reviewId;
      const userId = req.body.userId;
      const comment = req.body.comment;
      const rating = req.body.rating || 5;
      const date = new Date();
      const ReviewResponse = await RecipeDAO.updateReview(
        reviewId,
        userId,
        comment,
        rating,
        date
      );

      var { error } = ReviewResponse;
      if (error) {
        res.status(500).json({ error });
      }
      if (ReviewResponse.modifiedCount === 0) {
        throw new Error("Unable to Update Review");
      }
      res.json(ReviewResponse);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }

  static async apiDeleteReview(req, res, next) {
    try {
      const reviewId = req.body.reviewId;
      const userId = req.body.userId;
      const ReviewResponse = await RecipeDAO.deleteReview(reviewId, userId);
      res.json(ReviewResponse);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
}
