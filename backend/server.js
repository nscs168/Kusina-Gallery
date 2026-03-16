import express from "express"
import cors from "cors"
import recipe from './api/recipe.route.js'
import auth from './api/auth.route.js'
import pantry from './api/pantry.route.js'

const app = express()

app.use(cors())
app.use(express.json())

app.use("/api/v1/recipes", recipe)
app.use("/api/v1/auth", auth)
app.use("/api/v1/pantry", pantry)

app.use('*', (req, res) => {
    res.status(404).json({error: "Not Found"})
})

export default app