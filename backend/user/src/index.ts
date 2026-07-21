import express from "express"
import cors from "cors"
import dotenv from "dotenv"
dotenv.config()
import { createClient } from "redis"

import userRoute from "./routes/user.route"
import { connectRabbitMQ } from "./config/rabbitmq"

const app = express()
app.use(express.json())
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://chat-app-m.netlify.app"
  ],
  credentials: true
}));

connectRabbitMQ()

export const redisClient = createClient({
  url: process.env.REDIS_URL!
})

redisClient.connect().then(() => {
  console.log("Connected to redis");
}).catch(console.error)


app.use("/api/v1", userRoute)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on ${PORT} port`);
})