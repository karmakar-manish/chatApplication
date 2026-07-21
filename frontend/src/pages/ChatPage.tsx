import { useEffect, useState } from "react"
import { chat_service, useAppData } from "../context/AppContext"
import { useNavigate } from "react-router-dom"
import Loading from "../components/Loading"
import { toast } from "react-toastify"
import type { Message, User } from "../types"
import ChatSidebar from "../components/ChatSidebar"
import axios from "axios"
import ChatHeader from "../components/ChatHeader"
import ChatMessages from "../components/ChatMessages"
import MessageInput from "../components/MessageInput"
import { SocketData } from "../context/SocketContext"



function ChatPage() {
  const { isAuth,
    loading,
    logoutUser,
    chats,
    user: loggedInUser,
    allUsers,
    fetchChats,
    setChats
  } = useAppData()

  const { onlineUsers, socket } = SocketData()


  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showAllUsers, setShowAllUsers] = useState(false)
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null)
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<Message[] | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const [typingTimeOut, setTypingTimeOut] = useState(0)

  //function to handle logout
  const handleLogout = () => logoutUser()

  async function fetchChat() {
    try {
      const token = localStorage.getItem("token")
      const { data } = await axios.get(`${chat_service}/api/v1/message/${selectedChatId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      setMessages(data.messages)
      setUser(data.user.user)
      await fetchChats()
    } catch (err) {
      toast.error("Failed to load messages")
    }
  }

  // function moveChatToTop(chatId: string, newMessage: any, updatedUnseenCount = true) {
  //   setChats((prev) => {
  //     if (!prev)
  //       return null

  //     const updatedChats = [...prev]

  //     const chatIndex = updatedChats.findIndex(
  //       chat => chat.id === Number(chatId)
  //     )

  //     //not undefined
  //     if (chatIndex !== -1) {
  //       const [moveChat] = updatedChats.splice(chatIndex, 1)

  //       const updatedChat = {
  //         ...moveChat,
  //         chat: {
  //           ...moveChat,
  //           latestMessage: {
  //             text: newMessage.text,
  //             sender: newMessage.sender
  //           },
  //           updatedAt: new Date().toString()
  //           // unseenCount: updatedUnseenCount && newMessage.sender !== loggedInUser?.id ? (moveChat.)
  //         }
  //       }
  //     }
  //   })
  // }

  function resetUnseenCount(chatId: string) {
    setChats((prev) => {
      if (!prev) return null

      return prev.map((chat) => {
        if (chat.id === Number(chatId)) {
          return {
            ...chat,
            chat: {
              ...chat,
              unseenCount: 0
            }
          }
        }
        return chat
      })

    })
  }


  // function to create a new chat
  async function createChat(u: User) {
    try {
      const token = localStorage.getItem("token")
      const { data } = await axios.post(`${chat_service}/api/v1/chat/new`, {
        otherUserId: u.id
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      setSelectedChatId(data.chatId)
      setShowAllUsers(false)
      await fetchChats()
    } catch (err: any) {
      toast.error(err.response.data.message)
    }
  }

  async function handleMessageSend(e: any, imageFile?: File | null) {
    e.preventDefault()

    // no message
    if (!message.trim() && !imageFile && !selectedChatId) return

    // socket work 
    if (typingTimeOut) {
      clearTimeout(typingTimeOut)
      setTypingTimeOut(0)
    }

    socket?.emit("stopTyping", {
      chatId: selectedChatId,
      userId: loggedInUser?.id
    })

    const token = localStorage.getItem("token")

    try {
      const formData = new FormData()

      formData.append("chatId", String(selectedChatId))

      //incase there is text message
      if (message.trim())
        formData.append("text", message)

      //incase there is image
      if (imageFile) {
        formData.append("image", imageFile)
      }

      const { data } = await axios.post(`${chat_service}/api/v1/message`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      })

      setMessages((prev) => {
        const currentMessages = prev || []

        //checks whether the new message is already present.
        const messageExists = currentMessages.some(
          (msg) => msg.id === data.message.id
        )


        if (!messageExists) {
          return [...currentMessages, data.message]
        }

        return currentMessages
      })

      setMessage("")

      // const displayText = imageFile ? "📷 image" : message


    } catch (err: any) {
      toast.error(err.response.data.message)
    }
  }

  async function handleTyping(value: string) {
    setMessage(value)

    if (!selectedChatId || !socket)
      return

    // socket setup 
    if (value.trim()) {
      socket.emit("typing", {
        chatId: selectedChatId,
        userId: loggedInUser?.id
      })
    }

    if (typingTimeOut) {
      clearTimeout(typingTimeOut)
    }

    const timeout = setTimeout(() => {
      socket.emit("stopTyping", {
        chatId: selectedChatId,
        userId: loggedInUser?.id
      })
    }, 2000)

    setTypingTimeOut(timeout)

  }

  useEffect(() => {

    socket?.on("newMessage", (message) => {
      console.log("Received new message: ", message)

      if (selectedChatId === message.chatId) {
        setMessages((prev) => {
          const currentMessages = prev || []

          //incase the message is already present
          const messageExists = currentMessages.some(
            (msg) => msg.id === message.id
          )

          // incase of new message
          if (!messageExists) {
            return [...currentMessages, message]
          }
          return currentMessages
        })
      }
    })

    socket?.on("messageSeen", (data) => {
      console.log("Message seen by: ", data)

      if ((String(selectedChatId)) === String(data.chatId)) {
        setMessages((prev) => {

          if (!prev) return null

          return prev.map((msg) => {
            if (Number(msg.senderId) === loggedInUser?.id && data.messageIds && data.messageIds.includes(msg.id)) {
              return {
                ...msg,
                seen: true,
                seenAt: new Date().toString()
              }
            }
            else if (Number(msg.senderId) === loggedInUser?.id && !data.messageIds) {
              return {
                ...msg,
                seen: true,
                seenAt: new Date().toString()
              }
            }
            return msg
          })
        })
      }
    })

    socket?.on("userTyping", (data) => {
      console.log("Received user typing ", data)

      if (data.chatId === selectedChatId && data.userId !== loggedInUser?.id)
        setIsTyping(true)
    })

    socket?.on("userStoppedTyping", (data) => {
      console.log("Received user stopped typing ", data)

      if (data.chatId === selectedChatId && data.userId !== loggedInUser?.id)
        setIsTyping(false)
    })

    // clean up function 
    return () => {
      socket?.off("newMessage")
      socket?.off("messageSeen")
      socket?.off("userTyping")
      socket?.off("userStoppedTyping")
    }
  }, [socket, selectedChatId, setChats, loggedInUser?.id])

  const navigate = useNavigate()

  useEffect(() => {
    if (selectedChatId) {
      fetchChat()
      setIsTyping(false)

      resetUnseenCount(String(selectedChatId))

      socket?.emit("joinChat", selectedChatId)

      return () => {
        socket?.emit("leaveChat", selectedChatId)
        setMessages(null)
      }
    }
  }, [selectedChatId, socket])

  useEffect(() => {
    return () => {
      if (typingTimeOut) {
        clearTimeout(typingTimeOut)
      }
    }
  }, [typingTimeOut])

  useEffect(() => {
    if (!isAuth && !loading) {
      navigate("/")
    }
  }, [isAuth, navigate, loading])

  if (loading) {
    return <Loading />
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden flex">
      <ChatSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        showAllUsers={showAllUsers}
        setShowAllUsers={setShowAllUsers}
        allUsers={allUsers}
        loggedInUser={loggedInUser}
        chats={chats}
        selectedChatId={selectedChatId}
        setSelectedChatId={setSelectedChatId}
        handleLogout={handleLogout}
        createChat={createChat}
        onlineUsers={onlineUsers}
      />

      <div className="flex flex-1 flex-col justify-between p-4 backdrop-blur-xl bg-white/5 border border-white/10">
        <ChatHeader
          user={user}
          setSidebarOpen={setSidebarOpen}
          isTyping={isTyping}
          onlineUsers={onlineUsers}
        />

        <ChatMessages
          selectedChatId={selectedChatId}
          messages={messages}
          loggedInUser={loggedInUser}
        />

        <MessageInput
          selectedChatId={selectedChatId}
          message={message}
          setMessage={handleTyping}
          handleMessageSend={handleMessageSend}
        />
      </div>
    </div>

  )
}

export default ChatPage