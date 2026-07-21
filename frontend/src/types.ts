export interface User {
    id: number
    name: string
    email: string
}

export interface Message {
    id: number
    chatId: number

    senderId: string

    text: string
    imageUrl?: string
    imagePublicId?: string

    messageType: "text" | "image"

    seen: boolean
    seenAt?: string | null

    createdAt: string
    updatedAt: string
}

export interface ChatParticipant {
    id: number
    userId: string
    chatId: number
    joinedAt: string
}


export interface Chat {
    id: number,
    
    participants: ChatParticipant[]

    latestMessage: Message | null
    
    messages: Message[]
    createdAt: string
    updatedAt: string
}

export interface AppContextType {
    user: User | null
    loading: boolean
    isAuth: boolean
    setUser: React.Dispatch<React.SetStateAction<User | null>>
    setIsAuth: React.Dispatch<React.SetStateAction<boolean>>
    setLoading: React.Dispatch<React.SetStateAction<boolean>>
    logoutUser: () => Promise<void>
    fetchAllUsers: () => Promise<void>,
    fetchChats: () => Promise<void>,
    chats: Chat[] | null
    allUsers: User[] | null
    setChats: React.Dispatch<React.SetStateAction<Chat[] | null>>

}
