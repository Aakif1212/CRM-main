import React from 'react'
import EditAgentProfile from "../../../components/profile/Editagentprofile"
import { useGetFullOnboardingData } from '../../../hooks/useOnboarding'
import { useAuth } from '../../../providers/AuthProvider'

const EditProfile = () => {
    const { user: authUser } = useAuth();
    
    // Fetch onboarding data in the page component
    const { data: onboardingData, isLoading, isError, error } = useGetFullOnboardingData(true);
    
    return (
        <EditAgentProfile 
            onboardingData={onboardingData}
            authUser={authUser}
            isLoading={isLoading}
            isError={isError}
            error={error}
        />
    )
}

export default EditProfile