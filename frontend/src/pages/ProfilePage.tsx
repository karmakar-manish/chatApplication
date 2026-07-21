import { useEffect, useState } from 'react'
import { useAppData, user_service } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import Loading from '../components/Loading'
import { ArrowLeft, Save, User, UserCircle } from 'lucide-react'

function ProfilePage() {
    const { user, isAuth, setUser, loading } = useAppData()
    const [isEdit, setIsEdit] = useState(false)
    const [name, setName] = useState<string | undefined>("")


    const navigate = useNavigate()

    function editHandler() {
        setIsEdit(prev => !prev)
        setName(user?.name)
    }

    async function submitHandler(e: any) {
        e.preventDefault()

        const token = localStorage.getItem("token")

        try {
            const { data } = await axios.post(`${user_service}/api/v1/update/user`, { name },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            console.log("data: ", data)
            //set the new token
            localStorage.setItem("token", data.token)
            setUser(data.user)
            toast.success(data.message)
            setIsEdit(false)
        } catch (err: any) {
            toast.error(err.response.data.message)
        }
    }

    useEffect(() => {
        if (!isAuth && !loading) {
            navigate("/")
        }

        setName(user?.name)
    }, [isAuth, loading])

    if (loading) return <Loading />




    return (
        <div className="min-h-screen bg-gray-900 p-4">
            <div className="max-w-2xl mx-auto pt-8">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={() => navigate("/chat")} className='p-3 bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700'>
                        <ArrowLeft className='w-5 h-5 text-gray-300' />
                    </button>

                    <div>
                        <h1 className="text-3xl font-bold text-white">Profile Settings</h1>
                        <p className="text-gray-400 mt-1">Manage your account information</p>
                    </div>
                </div>

                <div className="bg-gray-800 rounded-lg border border-gray-700 shadow-lg">
                    <div className="bg-gray-700 p-8 border-b border-gray-600">

                        <div className="flex items-center gap-6">
                            <div className="relative">
                                <div className="w-20 h-20 rounded-full bg-gray-600 flex items-center justify-center">
                                    <UserCircle className='w-12 h-12 text-gray-300' />
                                </div>
                                <div className='absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-gray-800'></div>
                            </div>

                            <div className="flex-1">
                                <h2 className="text-2xl font-bold text-white mb-1">{user?.name || "User"}</h2>
                                <p className="text-gray-300 text-sm">Active now</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8">
                        <div className="space-y-6">
                            <div className="">
                                <label className='block text-sm font-semibold text-gray-300 mb-3'>Display Name</label>

                                {
                                    isEdit ? (
                                        <form onSubmit={submitHandler} className='space-y-4'>
                                            <div className='relative'>
                                                <input
                                                    type="text"
                                                    value={name}
                                                    onChange={e => setName(e.target.value)}
                                                    className='w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400'
                                                />
                                                <User className='absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400' />
                                            </div>

                                            <div className="flex gap-3">
                                                <button type='submit' className='flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg'>
                                                    <Save className='w-4 h-4' />
                                                    Save Changes

                                                </button>

                                                <button
                                                    type='button'
                                                    onClick={editHandler}
                                                    className="flex items-center gap-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div className='flex items-center justify-between p-4 bg-gray-700 rounded-lg border border-gray-600'>
                                            <span className="text-white font-medium text-lg">{user?.name || "Not set"}</span>

                                            <button
                                                onClick={editHandler}
                                                className="flex items-center gap-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    )
                                }
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default ProfilePage