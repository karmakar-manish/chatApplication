import express from "express"
import { createNewChat, getAllChats, getMessagesByChat, sendMessage } from "../controller/chat.controller"
import { isAuth } from "../middleware/isAuth"
import { upload } from "../middleware/multer"

const router = express.Router()

router.post("/chat/new", isAuth, createNewChat)
router.get("/chat/all", isAuth, getAllChats)
router.post("/message", isAuth, upload.single('image'), sendMessage)
router.get("/message/:chatId", isAuth, getMessagesByChat)

export default router 