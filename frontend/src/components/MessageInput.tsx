import { Loader2, Paperclip, Send, X } from "lucide-react"
import { useState } from "react"

interface MessageInputProps {
    selectedChatId: number | null
    message: String
    setMessage: (message: string) => void
    handleMessageSend: (e: any, imageFile?: File | null) => void
}
function MessageInput({ selectedChatId, message, handleMessageSend, setMessage }: MessageInputProps) {

    const [imageFile, setImageFile] = useState<File | null>(null)
    const [isUploading, setIsUploading] = useState(false)

    async function handleSubmit(e: any) {
        e.preventDefault()

        if (!message.trim() && !imageFile)
            return

        setIsUploading(true)

        await handleMessageSend(e, imageFile)

        setImageFile(null)
        setIsUploading(false)
    }

    if (!selectedChatId)
        return null

    return (
        <form onSubmit={handleSubmit}
            className="flex border-gray-700 pt-2 flex-col border-t"
        >
            {
                imageFile && <div className="relative w-fit">
                    <img src={URL.createObjectURL(imageFile)} alt="preview"
                        className="w-24 h-24 object-cover rounded-lg border border-gray-600"
                    />
                    <button type="button"
                        className="absolute -top-2 -right-2 bg-black rounded-full p-1"
                        onClick={() => setImageFile(null)}
                    >
                        <X className="w-4 h-4 text-white" />
                    </button>
                </div>
            }

            <div className="flex items-center gap-2">
                <label className="bg-gray-700 hover:bg-gray-600 rounded-lg px-3 py-2 transition-colors cursor-pointer">
                    <Paperclip size={18} className="text-gray-300" />
                    <input type="file" accept="image/*" className="hidden" onChange={e => {
                        const file = e.target.files?.[0]
                        if (file && file.type.startsWith("image/")) {
                            setImageFile(file)
                        }
                    }} />
                </label>

                <input type="text"
                    className="flex-1 bg-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-400"
                    placeholder={imageFile ? "Add a caption..." : "Type a message"}
                    value={String(message)} onChange={(e) => setMessage(e.target.value)}
                />

                <button type="submit" disabled={(!imageFile && !message) || isUploading}
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed text-white"
                >
                    {isUploading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Send className="w-4 h-4"/>}
                </button>
            </div>
        </form>
    )
}

export default MessageInput