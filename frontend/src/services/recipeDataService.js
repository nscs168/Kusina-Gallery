import axios from "axios";

class RecipeDataService {
  getAll(page = 0, recipesPerPage = 20) {
    return axios.get(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes?page=${page}&recipesPerPage=${recipesPerPage}`
    );
  }

  get(id) {
    return axios.get(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/id/${id}`
    );
  }

  find(query, cuisine = null, diet = null, maxReadyTime = null, page = 0) {
    let url = `${
      process.env.REACT_APP_BACKEND_URL
    }api/v1/recipes?query=${encodeURIComponent(query)}&page=${page}`;

    if (cuisine) {
      url += `&cuisine=${encodeURIComponent(cuisine)}`;
    }
    if (diet) {
      url += `&diet=${encodeURIComponent(diet)}`;
    }
    if (maxReadyTime) {
      url += `&maxReadyTime=${maxReadyTime}`;
    }
    return axios.get(url);
  }

  getRandom(cuisine = null) {
    let url = `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/random`;
    if (cuisine) {
      url += `?cuisine=${encodeURIComponent(cuisine)}`;
    }
    return axios.get(url);
  }

  getCuisines() {
    return axios.get(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/cuisines`
    );
  }

  getDiets() {
    return axios.get(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/diets`
    );
  }

  createReview(data) {
    return axios.post(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/reviews`,
      data
    );
  }

  updateReview(data) {
    return axios.put(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/reviews`,
      data
    );
  }

  deleteReview(reviewId, userId) {
    return axios.delete(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/reviews`,
      { data: { reviewId: reviewId, userId: userId } }
    );
  }

  getSavedRecipes(userId) {
    return axios.get(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/saved?userId=${userId}`
    );
  }

  saveRecipe(data) {
    return axios.post(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/saved`,
      data
    );
  }

  unsaveRecipe(recipeId, userId) {
    return axios.delete(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/saved`,
      { data: { recipeId: recipeId, userId: userId } }
    );
  }

  checkSaved(recipeId, userId) {
    return axios.get(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/recipes/saved/check?recipeId=${recipeId}&userId=${userId}`
    );
  }

  getPantry(userId) {
    return axios.get(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/pantry?userId=${userId}`
    );
  }

  addPantryItem(userId, name, quantity = "", unit = "") {
    return axios.post(`${process.env.REACT_APP_BACKEND_URL}api/v1/pantry`, {
      userId,
      name,
      quantity,
      unit,
    });
  }

  removePantryItem(userId, itemId) {
    return axios.delete(
      `${process.env.REACT_APP_BACKEND_URL}api/v1/pantry`,
      { data: { userId, itemId } }
    );
  }
}

export default new RecipeDataService();
