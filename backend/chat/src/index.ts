import express from "express"
import cors from "cors"
import dotenv from "dotenv"
dotenv.config()

import chatRoutes from "./router/chat.route"
import { app, server } from "./config/socket"

app.use(express.json())
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://chat-app-m.netlify.app"
    ],
    credentials: true
}));

app.use("/api/v1", chatRoutes)

const PORT = process.env.PORT
server.listen(PORT, () => {
    console.log(`Chat service is running on ${PORT} port`);
})

