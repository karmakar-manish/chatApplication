import express from "express"
import dotenv from "dotenv"
import { startSendOtpConsumer } from "./consumer"
dotenv.config()

const app = express()

startSendOtpConsumer()

app.listen(process.env.PORT, () => {
    console.log(`Server is running on ${process.env.PORT} port`);
})