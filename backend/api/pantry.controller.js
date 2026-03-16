import PantryDAO from "../dao/pantryDAO.js";

export default class PantryController {
  static async apiGetPantry(req, res) {
    try {
      const userId = req.query.userId;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      const items = await PantryDAO.getPantryItems(userId);
      res.json(items);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }

  static async apiAddPantryItem(req, res) {
    try {
      const userId = req.body.userId;
      const name = req.body.name;
      const quantity = req.body.quantity || "";
      const unit = req.body.unit || "";

      if (!userId || !name?.trim()) {
        return res.status(400).json({ error: "userId and name are required" });
      }

      const item = await PantryDAO.addPantryItem(userId, name, quantity, unit);
      res.json(item);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }

  static async apiRemovePantryItem(req, res) {
    try {
      const userId = req.body.userId;
      const itemId = req.body.itemId;

      if (!userId || !itemId) {
        return res.status(400).json({ error: "userId and itemId are required" });
      }

      const result = await PantryDAO.removePantryItem(userId, itemId);
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
}
