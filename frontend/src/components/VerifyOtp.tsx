import axios from 'axios'
import { ArrowRight, ChevronLeft, Loader2, Lock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAppData, user_service } from '../context/AppContext'
import Loading from './Loading'

function VerifyOtp() {
    const [searchParams] = useSearchParams()
    const email = searchParams.get("email")

    const [loading, setLoading] = useState(false)
    const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""])
    const [error, setError] = useState("")
    const [resendLoading, setResendLoading] = useState(false)
    const [timer, setTimer] = useState(60)

    const inputRefs = useRef<Array<HTMLInputElement | null>>([])
    const navigate = useNavigate()

    const { setIsAuth, isAuth, setUser, loading: userLoading, fetchChats, fetchAllUsers } = useAppData()

    //run a timer for 60secs
    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1)
            }, 1000)

            return () => clearInterval(interval)
        }
    }, [timer])

    function handleInputChange(index: number, value: string) {
        if (value.length > 1) return
        const newOtp = [...otp] //get the old otp   
        newOtp[index] = value   //change the value at the index
        setOtp(newOtp)
        setError("")

        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus()
        }
    }

    // for backspace button clicking 
    function handleKeyDown(index: number, e: any) {
        // e.preventDefault()
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    // when the otp is pasted
    function handlePaste(e: any) {
        e.preventDefault()
        const pastedData = e.clipboardData.getData("text")

        //removes letters, spaces, hypens, special characters and take only first 6 characters
        const digits = pastedData.replace(/\D/g, "").slice(0, 6)

        if (digits.length === 6) {
            const newOtp = digits.split("")
            setOtp(newOtp)
            inputRefs.current[5]?.focus()
        }
    }
    async function handleSubmit(e: any) {
        e.preventDefault()

        const otpString = otp.join("")

        //incase the otp is not of 6digit length
        if (otpString.length !== 6) {
            setError("Please enter all 6 digits")
            return
        }

        setLoading(true)
        setError("")
        try {
            const { data } = await axios.post(`${user_service}/api/v1/verify`, {
                email,
                otp: otpString
            })

            localStorage.setItem("token", data.token)
            toast.success(data.message)

            setOtp(["", "", "", "", "", ""])
            inputRefs.current[0]?.focus()

            setUser(data.user)
            setIsAuth(true)
            fetchAllUsers()
            fetchChats()

        } catch (err: any) {
            setError(err.response.data.message)
        } finally {
            setLoading(false)
        }

    }

    // function to resend otp
    async function handleResendOtp() {
        // e.preventDefault()
        setResendLoading(true)
        setError("")

        try {
            const { data } = await axios.post(`${user_service}/api/v1/login`, {
                email: email
            })
            toast.success(data.message)
            setTimer(60)

            setOtp(["", "", "", "", "", ""])
            inputRefs.current[0]?.focus()

        } catch (err: any) {
            setError(err.response.data.message)
        } finally {
            setResendLoading(false)
        }
    }

    if (userLoading) {
        return <Loading />
    }
    //incase already verified
    useEffect(() => {
        if (isAuth) {
            navigate("/chat");
        }
    }, [isAuth, navigate]);

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
                    <div className="text-center mb-8 relative">
                        <button className="absolute top-0 left-0 p-2 text-gray-300 hover:text-white">
                            <ChevronLeft className="w-6 h-6" onClick={() => navigate("/")} />
                        </button>
                        <div className="mx-auto w-20 h-20 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
                            <Lock size={40} className="text-white" />
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-3">
                            Verify your Email
                        </h1>
                        <p className="text-gray-300 text-lg">
                            We have sent a 6-digit code to
                        </p>
                        <p className="text-blue-500 text-md">{email}</p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div className='text-center'>
                            <label className='block text-sm font-medium text-gray-300 mb-4'>
                                Enter your 6 digit otp here
                            </label>
                            <div className='flex justify-center in-checked: space-x-3'>
                                {
                                    otp.map((digit, index) => (
                                        <input key={index} ref={(el: HTMLInputElement | null) => {
                                            inputRefs.current[index] = el
                                        }}
                                            type='text'
                                            maxLength={1}
                                            value={digit}
                                            onChange={e => handleInputChange(index, e.target.value)}
                                            onKeyDown={e => handleKeyDown(index, e)}
                                            onPaste={index === 0 ? handlePaste : undefined}
                                            className='w-12 h-12 text-center text-xl font-bold border-2  border-gray-600 rounded-lg bg-gray-700 text-white'
                                        />
                                    ))
                                }

                            </div>
                        </div>
                        {
                            error && <div className='bg-red-900 border-red-700 rounded-lg p-3'>
                                <p className='text-red-300 text-sm text-center'>{error}</p>

                            </div>
                        }
                        <button type="submit" className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            disabled={loading}>
                            {
                                loading ? (
                                    <div className="flex justify-center gap-3 items-center">
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                        Verifying
                                    </div>
                                ) : (
                                    <div className="gap-2 flex items-center justify-center">
                                        <span>Verify</span>
                                        <ArrowRight className="w-5 h-5" />
                                    </div>
                                )
                            }

                        </button>
                    </form>
                    <div className='mt-6 text-center'>
                        <p className="text-gray-400 text-sm mb-4">Didn't receive the code?</p>
                        {
                            timer > 0 ?
                                <p className="text-gray-400 text-sm">Resend code in {timer} seconds</p> :
                                <button
                                    className="text-blue-400 hover:text-blue-300 font-medium text-sm disabled:opacity-50"
                                    disabled={resendLoading} onClick={handleResendOtp}>
                                    {resendLoading ? "Sending..." : "Resend Code"}
                                </button>
                        }

                    </div>
                </div >
            </div >
        </div >

    )
}

export default VerifyOtp