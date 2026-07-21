import { ArrowRight, Loader2, Lock, Mail } from "lucide-react"
import axios from "axios"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAppData, user_service } from "../context/AppContext"
import { toast } from "react-toastify"
import Loading from "../components/Loading"
import { GoogleLogin } from "@react-oauth/google"

function LoginPage() {
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()
    const [email, setEmail] = useState("")

    const { isAuth, setUser, setIsAuth, loading: userLoading } = useAppData()

    //google login
    async function handleGoogleSuccess(credentialResponse: any) {
        try {
            setLoading(true)

            const result = await axios.post(`${user_service}/api/v1/googleLogin`, {
                credential: credentialResponse.credential
            })

            localStorage.setItem("token", result.data.token)
            toast.success(result.data.message)

            setUser(result.data.user)
            setIsAuth(true)
            navigate("/chat");
        } catch (err) {
            console.log("Error while login: ", err)
            toast.error("Problem while login")
        } finally {
            setLoading(false)
        }
    }
    function handleGoogleError() {
        console.log(loading)
        toast.error("Google Login failed")
    }


    async function handleSubmit(e: any) {
        e.preventDefault()
        setLoading(true)

        try {
            await axios.post(`${user_service}/api/v1/login`, {
                email: email
            })
            navigate(`/verify?email=${email}`)

        } catch (err: any) {
            toast.error("Error from handleSubmit: ", err)
        } finally {
            setLoading(false)
        }

    }


    useEffect(() => {
        if (isAuth) {
            navigate("/chat");
        }
    }, [isAuth, navigate]);

    if (userLoading) {
        return <Loading />
    }

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
                    <div className="text-center mb-8">
                        <div className="mx-auto w-20 h-20 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
                            <Mail size={40} className="text-white" />
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-3">
                            Welcome to ChatApp
                        </h1>
                        <p className="text-gray-300 text-lg">
                            Enter your email to continue
                        </p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            {/* <label htmlFor="email"
                            className="block text-sm font-medium text-gray-300 mb-2">
                                Email Address
                            </label> */}
                            <input
                                type="email" id="email" value={email}
                                className="w-full py-4 px-4 bg-gray-700 border-gray-600 rounded-lg text-white placeholder-gray-400"
                                placeholder="Enter your email address"
                                onChange={(e) => setEmail(e.target.value)} required
                            />
                        </div>
                        <button type="submit" className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            disabled={loading}>
                            {
                                loading ? (
                                    <div className="flex justify-center gap-3 items-center">
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                        Sending OTP to your mail
                                    </div>
                                ) : (
                                    <div className="gap-2 flex items-center justify-center">
                                        <span>Send Verification Code</span>
                                        <ArrowRight className="w-5 h-5" />
                                    </div>
                                )
                            }

                        </button>
                    </form>

                    <div className="flex items-center my-6">
                        <div className="flex-1 h-px bg-slate-700"></div>

                        <span className="px-4 text-sm font-medium text-slate-400">
                            OR
                        </span>

                        <div className="flex-1 h-px bg-slate-700"></div>
                    </div>


                    <div className="w-full flex justify-center mt-2">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}

                            shape="pill"
                            size="large"
                            text="continue_with"
                            width="380"
                        />
                    </div>
                    {/* <button
                        onClick={() => login()}
                        className="w-full h-14 bg-white rounded-lg flex items-center justify-center gap-2 font-medium text-gray-800 hover:bg-gray-200 transition cursor-pointer"
                    >
                        <FcGoogle size={22} />
                        <span>Continue with Google</span>
                    </button> */}

                    <div className=' flex items-center justify-center gap-2 mt-5 text-center text-xs text-gray-400'>
                        <Lock className="w-4 h-4" />
                        <p>Secure and private. Your information is safe with us</p>
                    </div>
                </div >
            </div >
        </div >
    )
}

export default LoginPage