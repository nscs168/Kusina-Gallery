import RecipeDAO from "../dao/recipeDAO.js";
import axios from "axios";

export default class RecipeController {
  static async apiGetRecipes(req, res, next) {
    try {
      const recipesPerPage = req.query.recipesPerPage
        ? parseInt(req.query.recipesPerPage)
        : 20;
      const page = req.query.page ? parseInt(req.query.page) : 0;

      let filters = {};
      if (req.query.query) {
        filters.query = req.query.query;
      }
      if (req.query.cuisine) {
        filters.cuisine = req.query.cuisine;
      }
      if (req.query.diet) {
        filters.diet = req.query.diet;
      }
      if (req.query.maxReadyTime) {
        filters.maxReadyTime = parseInt(req.query.maxReadyTime);
      }

      // Fetch from Spoonacular API
      const apiKey = process.env.SPOONACULAR_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Spoonacular API key not configured" });
      }

      let apiUrl = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${apiKey}&number=${recipesPerPage}&offset=${page * recipesPerPage}&addRecipeInformation=true`;

      if (filters.query) {
        apiUrl += `&query=${encodeURIComponent(filters.query)}`;
      }
      if (filters.cuisine) {
        apiUrl += `&cuisine=${encodeURIComponent(filters.cuisine)}`;
      }
      if (filters.diet) {
        apiUrl += `&diet=${encodeURIComponent(filters.diet)}`;
      }
      if (filters.maxReadyTime) {
        apiUrl += `&maxReadyTime=${filters.maxReadyTime}`;
      }

      const response = await axios.get(apiUrl);
      const recipes = response.data.results || [];

      // Store recipes in database for caching and reviews
      for (const recipe of recipes) {
        await RecipeDAO.upsertRecipe(recipe);
      }

      let apiResponse = {
        recipes: recipes,
        page: page,
        filters: filters,
        entries_per_page: recipesPerPage,
        totalResults: response.data.totalResults || recipes.length,
      };
      res.json(apiResponse);
    } catch (e) {
      console.log(`api, ${e}`);
      res.status(500).json({ error: `${e.message}` });
    }
  }

  static async apiGetRecipeById(req, res, next) {
    try {
      let id = req.params.id || {};
      const apiKey = process.env.SPOONACULAR_API_KEY;

      // First check if we have it in database
      let recipe = await RecipeDAO.getRecipeById(id);

      // If not in DB or incomplete, fetch from API
      if (!recipe || !recipe.analyzedInstructions) {
        try {
          const response = await axios.get(
            `https://api.spoonacular.com/recipes/${id}/information?apiKey=${apiKey}&includeNutrition=false`
          );
          recipe = response.data;
          await RecipeDAO.upsertRecipe(recipe);
        } catch (apiError) {
          if (!recipe) {
            return res.status(404).json({ error: "Recipe not found" });
          }
        }
      }

      // Get reviews from database
      const reviews = await RecipeDAO.getReviewsByRecipeId(id);

      recipe.reviews = reviews;

      res.json(recipe);
    } catch (e) {
      console.log(`api, ${e}`);
      res.status(500).json({ error: `${e.message}` });
    }
  }

  static async apiGetRandomRecipe(req, res, next) {
    try {
      const apiKey = process.env.SPOONACULAR_API_KEY;
      const cuisine = req.query.cuisine || "";
      let apiUrl = `https://api.spoonacular.com/recipes/random?apiKey=${apiKey}&number=1`;

      if (cuisine) {
        apiUrl += `&tags=${encodeURIComponent(cuisine)}`;
      }

      const response = await axios.get(apiUrl);
      const recipe = response.data.recipes[0];

      if (recipe) {
        await RecipeDAO.upsertRecipe(recipe);
      }

      res.json(recipe);
    } catch (e) {
      console.log(`api, ${e}`);
      res.status(500).json({ error: `${e.message}` });
    }
  }

  static async apiGetCuisines(req, res, next) {
    try {
      // Common cuisines for filtering
      const cuisines = [
        "Filipino",
        "American",
        "Italian",
        "Chinese",
        "Japanese",
        "Mexican",
        "Thai",
        "Indian",
        "French",
        "Mediterranean",
        "Asian",
        "European",
      ];
      res.json(cuisines);
    } catch (e) {
      console.log(`api, ${e}`);
      res.status(500).json({ error: e });
    }
  }

  static async apiGetDiets(req, res, next) {
    try {
      const diets = [
        "Gluten Free",
        "Ketogenic",
        "Vegetarian",
        "Vegan",
        "Paleo",
        "Primal",
        "Pescetarian",
        "Whole30",
      ];
      res.json(diets);
    } catch (e) {
      console.log(`api, ${e}`);
      res.status(500).json({ error: e });
    }
  }
}
