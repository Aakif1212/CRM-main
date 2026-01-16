import React from 'react'
import OwnerProfle from '../../../components/profile/OwnerProfle'
import { useGetFullOnboardingData } from '../../../hooks/useOnboarding'
import { useAuth } from '../../../providers/AuthProvider'

const Profile = () => {
    const { user: authUser } = useAuth();
    
    // Fetch onboarding data in the page component
    const { data: onboardingData, isLoading, isError, error } = useGetFullOnboardingData(true);
    
    return (
        <div>
            <OwnerProfle 
                onboardingData={onboardingData}
                authUser={authUser}
                isLoading={isLoading}
                isError={isError}
                error={error}
            />
        </div>
    )
}

export default Profile