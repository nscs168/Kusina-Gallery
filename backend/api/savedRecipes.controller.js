import RecipeDAO from "../dao/recipeDAO.js";

export default class SavedRecipesController {
  static async apiGetSavedRecipes(req, res, next) {
    try {
      const userId = req.query.userId;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const savedRecipes = await RecipeDAO.getSavedRecipes(userId);
      res.json(savedRecipes);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }

  static async apiSaveRecipe(req, res, next) {
    try {
      const recipeId = req.body.recipeId;
      const userId = req.body.userId;
      const recipeData = req.body.recipeData;

      const response = await RecipeDAO.saveRecipe(recipeId, userId, recipeData);
      res.json(response);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }

  static async apiUnsaveRecipe(req, res, next) {
    try {
      const recipeId = req.body.recipeId;
      const userId = req.body.userId;

      const response = await RecipeDAO.unsaveRecipe(recipeId, userId);
      res.json(response);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }

  static async apiCheckSaved(req, res, next) {
    try {
      const recipeId = req.query.recipeId;
      const userId = req.query.userId;

      const isSaved = await RecipeDAO.isRecipeSaved(recipeId, userId);
      res.json({ saved: isSaved });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
}
