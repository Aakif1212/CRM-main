import React from 'react'
import OwnerEditProfile from "../../../components/profile/OwnerEditprofile"
import { useGetFullOnboardingData } from '../../../hooks/useOnboarding'
import { useAuth } from '../../../providers/AuthProvider'

const EditProfile = () => {
    const { user: authUser } = useAuth();
    
    // Fetch onboarding data in the page component
    const { data: onboardingData, isLoading, isError, error } = useGetFullOnboardingData(true);
    
    return (
        <OwnerEditProfile 
            onboardingData={onboardingData}
            authUser={authUser}
            isLoading={isLoading}
            isError={isError}
            error={error}
        />
    )
}

export default EditProfile