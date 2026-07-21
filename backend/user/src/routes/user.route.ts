import express from "express"
import { getAllUsers, getSingleUser, loginUser, loginUsingGoogle, myProfile, updateName, verifyUser } from "../controllers/user.controller"
import { isAuth } from "../middleware/isAuth"

const router = express.Router()

router.post("/googleLogin", loginUsingGoogle)
router.post("/login", loginUser)
router.post("/verify", verifyUser)
router.get("/me", isAuth, myProfile)
router.get("/user/all", isAuth, getAllUsers)
router.get("/user/:id", getSingleUser)
router.post("/update/user", isAuth, updateName)

export default router 