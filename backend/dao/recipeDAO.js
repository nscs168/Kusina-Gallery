import mongodb from "mongodb";
const ObjectId = mongodb.ObjectId;

let recipes;
let reviews;
let savedRecipes;

export default class RecipeDAO {
  static async injectDB(conn) {
    if (recipes && reviews && savedRecipes) {
      return;
    }
    try {
      const dbName = process.env.RECIPE_DB_NS || "recipes";
      const db = conn.db(dbName);
      recipes = db.collection("recipes");
      reviews = db.collection("reviews");
      savedRecipes = db.collection("saved_recipes");
    } catch (e) {
      console.error(`unable to connect in RecipeDAO: ${e}`);
    }
  }

  static async upsertRecipe(recipe) {
    try {
      const recipeDoc = {
        id: recipe.id,
        title: recipe.title,
        image: recipe.image,
        readyInMinutes: recipe.readyInMinutes,
        servings: recipe.servings,
        summary: recipe.summary,
        instructions: recipe.instructions,
        analyzedInstructions: recipe.analyzedInstructions,
        extendedIngredients: recipe.extendedIngredients,
        cuisines: recipe.cuisines || [],
        diets: recipe.diets || [],
        dishTypes: recipe.dishTypes || [],
        spoonacularSourceUrl: recipe.spoonacularSourceUrl,
        sourceUrl: recipe.sourceUrl,
        lastUpdated: new Date(),
      };

      return await recipes.updateOne(
        { id: recipe.id },
        { $set: recipeDoc },
        { upsert: true }
      );
    } catch (e) {
      console.error(`Unable to upsert recipe: ${e}`);
      throw e;
    }
  }

  static async getRecipeById(id) {
    try {
      // Try to find by MongoDB _id first, then by Spoonacular id
      let recipe;
      try {
        recipe = await recipes.findOne({ _id: new ObjectId(id) });
      } catch (e) {
        // Not a valid ObjectId, try by Spoonacular id
        recipe = await recipes.findOne({ id: parseInt(id) });
      }
      return recipe;
    } catch (e) {
      console.error(`error in getRecipeById: ${e}`);
      throw e;
    }
  }

  static async addReview(recipeId, userInfo, comment, rating, date) {
    try {
      const reviewDoc = {
        recipeId: parseInt(recipeId),
        name: userInfo.name,
        userId: userInfo.id,
        date: date,
        comment: comment,
        rating: rating,
      };
      return await reviews.insertOne(reviewDoc);
    } catch (e) {
      console.error(`Unable to post review: ${e}`);
      return { error: e };
    }
  }

  static async updateReview(reviewId, userId, comment, rating, date) {
    try {
      const updateResponse = await reviews.updateOne(
        { userId: userId, _id: new ObjectId(reviewId) },
        { $set: { comment: comment, rating: rating, date: date } }
      );
      return updateResponse;
    } catch (e) {
      console.error(`Unable to update review: ${e}`);
      return { error: e };
    }
  }

  static async deleteReview(reviewId, userId) {
    try {
      const deleteResponse = await reviews.deleteOne({
        _id: new ObjectId(reviewId),
        userId: userId,
      });
      return deleteResponse;
    } catch (e) {
      console.error(`Unable to delete review: ${e}`);
      return { error: e };
    }
  }

  static async getReviewsByRecipeId(recipeId) {
    try {
      const recipeIdNum = parseInt(recipeId);
      return await reviews.find({ recipeId: recipeIdNum }).toArray();
    } catch (e) {
      console.error(`Unable to get reviews: ${e}`);
      return [];
    }
  }

  static async saveRecipe(recipeId, userId, recipeData) {
    try {
      const savedRecipeDoc = {
        recipeId: parseInt(recipeId),
        userId: userId,
        recipeData: recipeData,
        savedAt: new Date(),
      };
      return await savedRecipes.insertOne(savedRecipeDoc);
    } catch (e) {
      console.error(`Unable to save recipe: ${e}`);
      return { error: e };
    }
  }

  static async unsaveRecipe(recipeId, userId) {
    try {
      const deleteResponse = await savedRecipes.deleteOne({
        recipeId: parseInt(recipeId),
        userId: userId,
      });
      return deleteResponse;
    } catch (e) {
      console.error(`Unable to unsave recipe: ${e}`);
      return { error: e };
    }
  }

  static async isRecipeSaved(recipeId, userId) {
    try {
      const saved = await savedRecipes.findOne({
        recipeId: parseInt(recipeId),
        userId: userId,
      });
      return !!saved;
    } catch (e) {
      console.error(`Unable to check if recipe is saved: ${e}`);
      return false;
    }
  }

  static async getSavedRecipes(userId) {
    try {
      const saved = await savedRecipes.find({ userId: userId }).toArray();
      return saved.map((item) => item.recipeData);
    } catch (e) {
      console.error(`Unable to get saved recipes: ${e}`);
      return [];
    }
  }
}
