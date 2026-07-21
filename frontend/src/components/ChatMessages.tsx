import { useEffect, useMemo, useRef } from "react"
import type { Message, User } from "../types"
import moment from "moment"
import { Check, CheckCheck } from "lucide-react"

interface ChatMessagesProps {
    selectedChatId: number | null
    messages: Message[] | null
    loggedInUser: User | null
}

function ChatMessages({ selectedChatId, messages, loggedInUser }: ChatMessagesProps) {
    const bottomRef = useRef<HTMLDivElement>(null)

    // seen feature 
    // Removes duplicate messages (based on id) and remembers the result until the messages array changes.
    const uniqueMessages = useMemo(() => {
        if (!messages) return []

        const seen = new Set()
        return messages.filter((message) => {
            if (seen.has(message.id)) {
                return false
            }
            seen.add(message.id)
            return true
        })
    }, [messages])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [selectedChatId, uniqueMessages])


    return (
        <div className="flex-1 overflow-hidden">
            <div className="h-full max-h-[calc(100vh-215px)] overflow-y-auto p-2 space-y-2 custom-scroll">
                {
                    !selectedChatId ? <p className="text-gray-400 text-center mt-20">
                        Please select a user to start chatting 📩
                    </p> : <>
                        {
                            uniqueMessages.map((e, i) => {
                               
                                const isSentByMe = String(e.senderId) === String(loggedInUser?.id)
                                const uniqueKey = `${e.id}-${i}`

                                return (
                                    <div className={`flex flex-col gap-1 mt-2 ${isSentByMe ? "items-end" : "items-start"}`} key={uniqueKey}>
                                        <div className={`rounded-lg p-3 max-w-sm ${isSentByMe ? "bg-blue-600 text-white" : "bg-gray-700 text-white"}`}>
                                            {
                                                e.messageType === "image" && e.imagePublicId && (
                                                    <div className="relative group">
                                                        <img src={e.imageUrl} alt="Shared image" className="max-w-full h-auto rounded-lg" />
                                                    </div>
                                                )
                                            }

                                            {e.text && <p className="mt-1">{e.text}</p>}
                                        </div>

                                        <div className={`flex items-center gap-1 text-xs text-gray-400 ${isSentByMe ? "pr-2 flex-row-reverse" : "pl-2"}`}>
                                            <span>
                                                {
                                                    moment(e.createdAt).format("hh:mm A . MMM D")
                                                }
                                            </span>
                                            {
                                                isSentByMe && <div className="flex items-center ml-1">
                                                    {
                                                        e.seen ? <div className="flex items-center gap-1 text-blue-400">
                                                            <CheckCheck className="w-3 h-3" />
                                                            {
                                                                e.seenAt && <span>{moment(e.seenAt).format("hh:mm A")}</span>
                                                            }
                                                        </div> : <Check className="w-3 h-3 text-gray-500" />
                                                    }
                                                </div>
                                            }
                                        </div>
                                    </div>
                                )
                            })
                        }
                        <div ref={bottomRef} />
                    </>
                }
            </div>
        </div>
    )
}

export default ChatMessages
