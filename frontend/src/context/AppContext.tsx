import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { type AppContextType, type User } from "../types";
import { ToastContainer } from "react-toastify";
import axios from "axios";
import { type Chat } from "../types"
import { toast } from "react-toastify"

// ------- for production -------
export const user_service = "https://user-service-plgl.onrender.com"
export const chat_service = "https://chat-service-lgue.onrender.com"

// ------ for testing --------
// export const user_service = "http://localhost:5000"
// export const auth_service = "http://localhost:5001"
// export const chat_service = "http://localhost:5003"


// "Shared app storage " => Global container
const AppContext = createContext<AppContextType | undefined>(undefined)

interface AppProviderProps {
    children: ReactNode
}

//everything inside <AppProvider> can access the context.

export function AppProvider({ children }: AppProviderProps) {
    //global states
    const [user, setUser] = useState<User | null>(null)
    const [isAuth, setIsAuth] = useState(false)
    const [loading, setLoading] = useState(false)

    // function to fetch the current user data using email-otp
    async function fetchUser() {
        try {
            setLoading(true)
            const token = localStorage.getItem("token")

            const { data } = await axios.get(`${user_service}/api/v1/me`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            setUser(data.user)
            setIsAuth(true)
        } catch (err) {
            console.log("Error from Appcontext: ", err)
        } finally {
            setLoading(false)
        }
    }

    // // function to fetch current user using google signin
    // async function fetchUserUsingGoogle() {
    //     try {
    //         setLoading(true)
    //         const token = localStorage.getItem("token")


    //     } catch (err) {
    //         console.log("Error from AppContext: ", err)
    //     } finally {
    //         setLoading(false)
    //     }
    // }

    // logout function 
    async function logoutUser() {
        localStorage.setItem("token", "")
        setUser(null)
        setIsAuth(false)
        toast.success("User Logged out")

    }


    //fetch the chats
    const [chats, setChats] = useState<Chat[] | null>(null)

    //fetch the chats
    async function fetchChats() {
        const token = localStorage.getItem("token")
        try {
            const { data } = await axios.get(`${chat_service}/api/v1/chat/all`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            setChats(data.chatWithUserData)

        } catch (err: any) {
            console.log(err)
        }
    }



    const [allUsers, setAllUsers] = useState<User[] | null>(null)
    async function fetchAllUsers() {
        const token = localStorage.getItem("token")
        try {
            const { data } = await axios.get(`${user_service}/api/v1/user/all`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            setAllUsers(data.users)
        } catch (err) {
            console.log("error: ", err)
        }
    }

    useEffect(() => {
        fetchUser()
        fetchChats()
        fetchAllUsers()
    }, [])

    return <AppContext.Provider
        value={{
            isAuth,
            loading,
            setIsAuth,
            setLoading,
            setUser,
            user,
            logoutUser,
            fetchAllUsers,
            fetchChats,
            chats,
            setChats,
            allUsers
        }}>
        {children}
        <ToastContainer position='top-center' autoClose={3000} />
    </AppContext.Provider>
}

export const useAppData = (): AppContextType => {
    const context = useContext(AppContext)
    if (!context) {
        throw new Error("useAppData must be used within AppProvider")
    }
    return context
}