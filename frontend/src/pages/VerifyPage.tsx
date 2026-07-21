import { Suspense } from 'react'
import VerifyOtp from '../components/VerifyOtp'
import Loading from '../components/Loading'

function VerifyPage() {
    
    return (
        <Suspense fallback={<Loading />}>

            <VerifyOtp />
        </Suspense>
    )
}

export default VerifyPage