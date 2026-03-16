import app from './server.js'
import mongodb from "mongodb"
import dotenv from "dotenv"
import RecipeDAO from "./dao/recipeDAO.js"
import UserDAO from "./dao/userDAO.js"
import PantryDAO from "./dao/pantryDAO.js"

async function main() {
    dotenv.config()

    const client = new mongodb.MongoClient(process.env.RECIPE_DB_URI)
    const port = process.env.PORT || 8000

    try {
        await client.connect()
        await RecipeDAO.injectDB(client)
        await UserDAO.injectDB(client)
        await PantryDAO.injectDB(client)

        app.listen(port, () => {
            console.log('server is running on port: ' + port)
        })
    }
    catch(e) {
        console.error(e)
        process.exit(1)
    }
}

main().catch(console.error)