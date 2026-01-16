import React from 'react'
import EditDeveloperProfile from "../../../components/profile/EditDeveloperProfile"
import { useGetFullOnboardingData } from '../../../hooks/useOnboarding'
import { useAuth } from '../../../providers/AuthProvider'

const EditProfile = () => {
    const { user: authUser } = useAuth();
    
    // Fetch onboarding data in the page component
    const { data: onboardingData, isLoading, isError, error } = useGetFullOnboardingData(true);
    
    return (
        <EditDeveloperProfile 
            onboardingData={onboardingData}
            authUser={authUser}
            isLoading={isLoading}
            isError={isError}
            error={error}
        />
    )
}

export default EditProfile