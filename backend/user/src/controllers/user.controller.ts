import { ClientClosedError } from "redis";
import { redisClient } from "..";
import { publishToQueue } from "../config/rabbitmq";
import { PrismaClient } from "@prisma/client"
import { generateToken } from "../config/generateToken";
const client = new PrismaClient()
import jwt from "jsonwebtoken"

import { OAuth2Client } from "google-auth-library"

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
)


// login using google
export async function loginUsingGoogle(req: any, res: any) {
    try {
        const { credential } = req.body //from frontend

        if (!credential) {
            return res.status(400).json({
                message: "Credential is required!"
            })
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID || ""
        })

        const payload = ticket.getPayload()

        if (!payload) {
            return res.status(400).json({
                message: "Invalid google token!"
            })
        }

        //get all the details from the google 
        const email = payload.email || ""
        const name = payload.name || ""
        const image = payload.picture || ""

        //check if user is already present in database
        let user = await client.iUser.findFirst({
            where: {
                email: email
            }
        })

        //incase of new user
        if (!user) {
            user = await client.iUser.create({
                data: {
                    name: name,
                    email: email
                }
            })
        }

        //create the token
        const token = jwt.sign({ user }, process.env.JWT_SECRET as string, {
            expiresIn: "3d"
        })


        res.json({
            message: "User verified",
            user,
            token
        })
    } catch (err: any) {
        console.log("Error from loginUser : ", err);
        return res.status(500).json({
            message: err.response.data.message
        })
    }
}

export async function loginUser(req: any, res: any) {
    try {
        const { email } = req.body

        const rateLimitKey = `otp:ratelimit:${email}`
        const rateLimit = await redisClient.get(rateLimitKey)

        if (rateLimit) {
            return res.status(429).json({
                message: "Too many requests. Please wait before requesting new otp."
            })
        }

        //create the otp
        const otp = Math.floor(100000 * Math.random() * 9).toString()

        //store the otp in redis for 5mins
        const otpKey = `otp:${email}`

        await redisClient.set(otpKey, otp, {
            EX: 300 //in seconds
        })

        await redisClient.set(rateLimitKey, "true", {
            EX: 60
        })

        const message = {
            to: email,
            subject: "Your otp code",
            body: `Your OTP is ${otp}. It is valid for 5 minutes`
        }

        await publishToQueue("send-otp", message)

        res.status(200).json({
            message: "OTP sent to your email"
        })
    } catch (err: any) {
        console.log(`Error from loginUser: ${err}`);
        res.status(500).json({
            message: err.message
        })
    }
}

export async function verifyUser(req: any, res: any) {
    const { email, otp: enteredOtp } = req.body

    if (!email || !enteredOtp) {
        return res.status(400).json({
            message: "Email and OTP required!"
        })
    }

    const otpKey = `otp:${email}`
    //from the redis client
    const storedOtp = await redisClient.get(otpKey)

    //checking if the otp from redis is equal to entered otp or not
    if (!storedOtp || storedOtp !== enteredOtp) {
        return res.status(400).json({
            message: "Invalid or expired OTP!"
        })
    }

    //remove the otp
    await redisClient.del(otpKey)

    //find the user
    let user = await client.iUser.findFirst({
        where: {
            email: email
        }
    })

    //create a user if not present
    if (!user) {
        const name = email.slice(0, 8)
        user = await client.iUser.create({
            data: {
                name,
                email
            }
        })
    }
    const token = generateToken(user)

    res.json({
        message: "User verified",
        user,
        token
    })
}

export async function myProfile(req: any, res: any) {
    try {
        const user = req.user
        res.json({
            user
        })
    } catch (err: any) {
        console.log(`Error from myProfile User: ${err}`);
        res.status(500).json({
            message: err.message
        })
    }
}

export async function updateName(req: any, res: any) {
    try {
        const user = await client.iUser.findFirst({
            where: {
                id: req.user?.id
            }
        })

        if (!user) {
            return res.status(404).json({
                message: "Please login"
            })
        }

        //update the username
        const updatedUser = await client.iUser.update({
            where: {
                id: user.id
            },
            data: {
                name: req.body.name
            }
        })

        //create another token 
        const token = generateToken(updatedUser)
        res.json({
            message: "User updated!",
            user: updatedUser,
            token
        })
    } catch (err: any) {
        console.log(`Error from updateName User: ${err}`);
        res.status(500).json({
            message: err.message
        })
    }
}

//fetch all users profile
export async function getAllUsers(req: any, res: any) {
    try {
        const users = await client.iUser.findMany()
        res.json({
            users
        })
    } catch (err: any) {
        console.log(`Error from getAllUsers User: ${err}`);
        res.status(500).json({
            message: err.message
        })
    }
}

//fetch single user profile
export async function getSingleUser(req: any, res: any) {
    try {
        const user = await client.iUser.findFirst({
            where: {
                id: Number(req.params.id)
            }
        })
        if (!user) {
            return res.status(400).json({
                message: "No user found!"
            })
        }
        res.json({
            user
        })
    } catch (err: any) {
        console.log(`Error from getSingleUser User: ${err}`);
        res.status(500).json({
            message: err.message
        })
    }
}