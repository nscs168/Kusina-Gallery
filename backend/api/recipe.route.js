import express from "express";

import RecipeController from "./recipe.controller.js";
import ReviewsController from "./reviews.controller.js";
import SavedRecipesController from "./savedRecipes.controller.js";

const router = express.Router();

// RECIPE CONTROLLER
router.route("/").get(RecipeController.apiGetRecipes);
router.route("/id/:id").get(RecipeController.apiGetRecipeById);
router.route("/random").get(RecipeController.apiGetRandomRecipe);
router.route("/cuisines").get(RecipeController.apiGetCuisines);
router.route("/diets").get(RecipeController.apiGetDiets);

// REVIEWS CONTROLLER
router
  .route("/reviews")
  .post(ReviewsController.apiPostReview)
  .put(ReviewsController.apiUpdateReview)
  .delete(ReviewsController.apiDeleteReview);

// SAVED RECIPES CONTROLLER
router
  .route("/saved")
  .get(SavedRecipesController.apiGetSavedRecipes)
  .post(SavedRecipesController.apiSaveRecipe)
  .delete(SavedRecipesController.apiUnsaveRecipe);
router.route("/saved/check").get(SavedRecipesController.apiCheckSaved);

export default router;
