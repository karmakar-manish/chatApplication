import jwt, { JwtPayload } from "jsonwebtoken"
import dotenv from "dotenv"
dotenv.config()

export async function isAuth(req: any, res: any, next: any) {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login - No auth header"
            })
        }

        // get the token 
        const token = authHeader.split(" ")[1]

        //incase of no token
        if (!token) {
            return res.status(401).json({
                message: "Please login - Token missing"
            })
        }

        // decode the token 
        const decodedValue = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload

        if (!decodedValue || !decodedValue.user) {
            res.status(401).json({
                message: "Invalid token"
            })
            return
        }
        req.user = decodedValue.user
        next()
    }
    catch (err: any) {
        console.log("Error from isAuth Route: ", err);
        res.status(500).json({
            message: err.response.data.message
        })
    }

}