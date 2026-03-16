import UserDAO from "../dao/userDAO.js";
import bcrypt from "bcryptjs";

export default class AuthController {
  static async apiSignup(req, res) {
    try {
      const name = req.body.name?.trim();
      const password = req.body.password;

      if (!name || !password) {
        return res.status(400).json({ error: "Name and password are required" });
      }
      if (password.length < 4) {
        return res.status(400).json({ error: "Password must be at least 4 characters" });
      }

      const existing = await UserDAO.getUserByName(name);
      if (existing) {
        return res.status(400).json({ error: "Name already taken" });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      const { insertedId, name: userName } = await UserDAO.createUser(name, passwordHash);

      const user = {
        _id: insertedId.toString(),
        name: userName,
      };
      res.json({ user });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }

  static async apiLogin(req, res) {
    try {
      const name = req.body.name?.trim();
      const password = req.body.password;

      if (!name || !password) {
        return res.status(400).json({ error: "Name and password are required" });
      }

      const userDoc = await UserDAO.getUserByName(name);
      if (!userDoc) {
        return res.status(401).json({ error: "Invalid name or password" });
      }

      const valid = await bcrypt.compare(password, userDoc.password);
      if (!valid) {
        return res.status(401).json({ error: "Invalid name or password" });
      }

      const user = {
        _id: userDoc._id.toString(),
        name: userDoc.name,
      };
      res.json({ user });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
}
