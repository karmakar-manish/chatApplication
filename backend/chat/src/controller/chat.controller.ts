import { PrismaClient } from "@prisma/client"
import axios from "axios"
import { getReceiverSocketId, io } from "../config/socket"

const client = new PrismaClient()


interface IUser {
    id: Number,
    name: String,
    email: String
}


export async function createNewChat(req: any, res: any) {
    try {
        const userId = String(req.user?.id)

        const { otherUserId } = req.body

        if (!otherUserId) {
            return res.status(400).json({
                message: "Other userId is required"
            })
        }

        if (userId === String(otherUserId)) {
            return res.status(400).json({
                message: "You cannot create a chat with yourself",
            });
        }

        //checking for existing chat
        const existingChat = await client.iChat.findFirst({
            where: {
                AND: [
                    {
                        participants: {
                            some: {
                                userId
                            }
                        }
                    },
                    {
                        participants: {
                            some: {
                                userId: String(otherUserId)
                            }
                        }
                    }
                ]
            },
            include: {
                participants: true
            }
        })


        //finding one-to-one chat
        if (existingChat && existingChat.participants.length === 2) {
            return res.json({
                message: "Chat already exists",
                chatId: existingChat.id
            })
        }

        //create a new chat
        const newChat = await client.iChat.create({
            data: {
                participants: {
                    create: [
                        {
                            userId  //user A
                        },
                        {
                            userId: String(otherUserId) // user B
                        }
                    ]
                }
            }
        })

        res.status(201).json({
            message: "New chat created",
            chatId: newChat.id
        })
    } catch (err) {
        console.log("Error from createNewChat : ", err);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

export async function getAllChats(req: any, res: any) {
    try {
        const userId = String(req.user?.id)

        if (!userId) {
            return res.status(400).json({
                message: "User-Id missing"
            })
        }

        //find the chats where the logged-in user is a participant
        const chats = await client.iChat.findMany({
            where: {
                participants: {
                    some: {
                        userId
                    }
                }
            },
            include: {
                latestMessage: true,
                participants: true
            },
            orderBy: {
                updatedAt: "desc"
            },
        })


        const chatWithUserData = await Promise.all(
            chats.map(async (chat) => {
                // Find the other participant
                const otherParticipant = chat.participants.find(
                    (participant) => participant.userId !== userId
                )

                const otherUserId = otherParticipant?.userId

                // count unseen messages
                const unseenCount = await client.iMessage.count({
                    where: {
                        chatId: chat.id,
                        senderId: {
                            not: String(userId)
                        },
                        seen: false
                    }
                })

                if (!otherUserId) {
                    return {
                        user: {
                            id: null,
                            name: "Unknown User"
                        },
                        chat: {
                            ...chat,
                            latestMessage: chat.latestMessage,
                            unseenCount
                        }
                    }
                }
                try {
                    const { data } = await axios.get(`${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`)

                    return {
                        user: data,
                        chat: {
                            ...chat,
                            latestMessage: chat.latestMessage ?? null,
                            unseenCount
                        }
                    }
                } catch (err) {
                    console.log("Error from getAllChats: ", err);
                    return {
                        user: {
                            id: otherUserId,
                            name: "Unknown User"
                        },
                        chat: {
                            ...chat,
                            latestMessage: chat.latestMessage ?? null,
                            unseenCount
                        }
                    }
                }
            })
        )

        res.json({
            chatWithUserData
        })
    } catch (err) {
        console.log("Error from getAllChats : ", err);
        res.status(500).json({
            message: err
        })
    }
}

export async function sendMessage(req: any, res: any) {
    try {
        const senderId = String(req.user?.id)
        const { chatId, text } = req.body
        const imageFile = req.file

        if (!senderId) {
            return res.status(401).json({
                message: "Unauthorized"
            })
        }

        if (!chatId) {
            return res.status(400).json({
                message: "ChatId Required"
            })
        }

        if (!text && !imageFile) {
            return res.status(400).json({
                message: "Either text or image is required"
            })
        }

        // Check if the chat exists and the sender is a participant
        const chat = await client.iChat.findFirst({
            where: {
                id: Number(chatId),
                participants: {
                    some: {
                        userId: senderId
                    }
                }
            },
            include: {
                participants: true
            }
        })

        // chat not found 
        if (!chat) {
            return res.status(404).json({
                message: "Chat not found or access denied"
            })
        }

        // Find the other participant (for one-to-one chat)
        const otherParticipant = chat.participants.find(
            (participant) => participant.userId !== senderId
        )

        const otherUserId = otherParticipant?.userId;

        if (!otherUserId) {
            return res.status(401).json({
                message: "Other participant not found"
            })
        }

        // socket setup 

        //checking if the receiver of the message is online or not
        const receiverSocketId = getReceiverSocketId(otherUserId.toString())

        let isReceiverInChatRoom = false

        if (receiverSocketId) {
            const receiverSocket = io.sockets.sockets.get(receiverSocketId)
            if (receiverSocket && receiverSocket.rooms.has(chatId))
                isReceiverInChatRoom = true

        }

        // building message object  
        let messageData: any = {
            chatId: Number(chatId),
            senderId,
            seen: isReceiverInChatRoom,
            seenAt: isReceiverInChatRoom ? new Date() : undefined
        }

        if (imageFile) {
            messageData.imageUrl = imageFile.path
            messageData.imagePublicId = imageFile.filename
            messageData.messageType = "image"
            messageData.text = text || null
        } else {
            messageData.text = text
            messageData.messageType = "text"
        }

        // Create message & update latest message atomically
        const message = await client.$transaction(async (tx) => {
            const newMessage = await tx.iMessage.create({
                data: messageData
            })

            await tx.iChat.update({
                where: {
                    id: Number(chatId)
                },
                data: {
                    latestMessageId: newMessage.id
                }
            })
            return newMessage
        })

        // emit to sockets
        io.to(chatId).emit("newMessage", message)

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", message)
        }

        const senderSocketId = getReceiverSocketId(senderId.toString())

        if (senderSocketId) {
            io.to(senderSocketId).emit("newMessage", message)
        }

        //mark as seen
        if (isReceiverInChatRoom && senderSocketId) {
            io.to(senderSocketId).emit("messageSeen", {
                chatId: chatId,
                seenBy: otherUserId,
                messageIds: [message.id]
            })
        }


        res.status(201).json({
            message: message,
            sender: senderId
        })
    } catch (err) {
        console.log("Error from sendMessage : ", err);
        res.status(500).json({
            message: err
        })
    }
}

export async function getMessagesByChat(req: any, res: any) {
    try {
        const userId = String(req.user?.id)
        const { chatId } = req.params

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized!"
            })
        }

        if (!chatId) {
            return res.status(400).json({
                message: "ChatId is required"
            })
        }

        // Check if the chat exists and the user is a participant
        const chat = await client.iChat.findFirst({
            where: {
                id: Number(chatId),
                participants: {
                    some: {
                        userId
                    }
                }
            },
            include: {
                participants: true
            }
        })

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found or access denied"
            })
        }

        //find the messages which needs to be marked as seen
        const messagesToMarkSeen = await client.iMessage.findMany({
            where: {
                chatId: Number(chatId),
                senderId: {
                    not: userId
                },
                seen: false
            }
        })

        //mark incoming message as seen
        await client.iMessage.updateMany({
            where: {
                chatId: Number(chatId),
                senderId: {
                    not: userId
                },
                seen: false
            },
            data: {
                seen: true,
                seenAt: new Date()
            }
        })

        //fetch all messages
        const messages = await client.iMessage.findMany({
            where: {
                chatId: Number(chatId)
            },
            orderBy: {
                createdAt: "asc"
            }
        })

        // Find the other participant (for one-to-one chats)
        const otherParticipant = chat.participants.find(
            (participant) => participant.userId !== userId
        )

        const otherUserId = otherParticipant?.userId

        let otherUser = {
            id: otherUserId,
            name: "Unknown User"
        }

        if (otherUserId) {
            try {
                const { data } = await axios.get(`${process.env.USER_SERVICE}/api/v1/user/${otherUserId}`)
                otherUser = data
            } catch (err) {
                console.error("Error fetching other user:", err);
            }

        }

        //socket work
        if (messagesToMarkSeen && messagesToMarkSeen.length > 0 && otherUserId) {
            const otherUserSocketId = getReceiverSocketId(otherUserId.toString())
            if (otherUserSocketId) {
                io.to(otherUserSocketId).emit("messageSeen", {
                    chatId: chatId,
                    seenBy: userId,
                    messageIds: messagesToMarkSeen.map((msg) => msg.id)
                })
            }

        }

        return res.json({
            messages,
            user: otherUser
        })
    } catch (err) {
        console.log("Error from getMessagesByChat : ", err);
        res.status(500).json({
            message: err
        })
    }
}

