import mongodb from "mongodb";
const ObjectId = mongodb.ObjectId;

let pantry;

export default class PantryDAO {
  static async injectDB(conn) {
    if (pantry) return;
    try {
      const dbName = process.env.RECIPE_DB_NS || "recipes";
      const db = conn.db(dbName);
      pantry = db.collection("pantry");
    } catch (e) {
      console.error(`Unable to connect in PantryDAO: ${e}`);
    }
  }

  static async getPantryItems(userId) {
    try {
      return await pantry.find({ userId }).sort({ addedAt: -1 }).toArray();
    } catch (e) {
      console.error(`Unable to get pantry items: ${e}`);
      return [];
    }
  }

  static async addPantryItem(userId, name, quantity = "", unit = "") {
    try {
      const doc = {
        userId,
        name: (name || "").trim(),
        quantity: (quantity || "").trim(),
        unit: (unit || "").trim(),
        addedAt: new Date(),
      };
      const result = await pantry.insertOne(doc);
      return { ...doc, _id: result.insertedId };
    } catch (e) {
      console.error(`Unable to add pantry item: ${e}`);
      throw e;
    }
  }

  static async removePantryItem(userId, itemId) {
    try {
      const result = await pantry.deleteOne({
        _id: new ObjectId(itemId),
        userId,
      });
      return result;
    } catch (e) {
      console.error(`Unable to remove pantry item: ${e}`);
      throw e;
    }
  }
}
