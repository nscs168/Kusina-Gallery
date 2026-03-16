import mongodb from "mongodb";
const ObjectId = mongodb.ObjectId;

let users;

export default class UserDAO {
  static async injectDB(conn) {
    if (users) return;
    try {
      const dbName = process.env.RECIPE_DB_NS || "recipes";
      const db = conn.db(dbName);
      users = db.collection("users");
    } catch (e) {
      console.error(`Unable to connect in UserDAO: ${e}`);
    }
  }

  static async createUser(name, passwordHash) {
    try {
      const doc = {
        name: name.trim(),
        password: passwordHash,
        createdAt: new Date(),
      };
      const result = await users.insertOne(doc);
      return { insertedId: result.insertedId, name: doc.name };
    } catch (e) {
      console.error(`Unable to create user: ${e}`);
      throw e;
    }
  }

  static async getUserByName(name) {
    try {
      return await users.findOne({ name: name.trim() });
    } catch (e) {
      console.error(`Unable to get user by name: ${e}`);
      return null;
    }
  }

  static async getUserById(id) {
    try {
      return await users.findOne({ _id: new ObjectId(id) });
    } catch (e) {
      console.error(`Unable to get user by id: ${e}`);
      return null;
    }
  }
}
