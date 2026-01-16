import { useQuery } from '@tanstack/react-query';
import * as API from '../API';
import { useAuth } from '../providers/AuthProvider';
import { useGetFullOnboardingData } from './useOnboarding';

/**
 * Unified hook to get user profile data AND onboarding data
 * If userId is provided and user is superadmin, fetches from super admin APIs
 * Otherwise fetches current user's data from auth context and regular APIs
 * @param {string} userId - Optional userId for super admin to view another user's data
 * @param {boolean} enabled - Whether the query is enabled
 * @returns {Object} { userProfile, onboardingData, isLoading, isError, error, refetch }
 * 
 * @example
 * // Regular user viewing their own profile
 * const { userProfile, onboardingData, isLoading } = useGetUserData();
 * 
 * // Super admin viewing another user's profile
 * const { userProfile, onboardingData, isLoading } = useGetUserData(userId);
 */
export const useGetUserProfileData = (userId = null, enabled = true) => {
    const { user: currentUser } = useAuth();
    const isSuperAdmin = currentUser?.role === 'superadmin';
    const shouldUseSuperAdminAPI = isSuperAdmin && userId;

    // Fetch user profile data
    const userProfileQuery = useQuery({
        queryKey: shouldUseSuperAdminAPI 
            ? ['user', 'superadmin', userId]
            : ['user', 'current'],
        queryFn: async () => {
            if (shouldUseSuperAdminAPI) {
                // Super admin viewing another user's profile
                const response = await API.getSuperAdminUserProfile(userId);
                // Extract user from response (API might return { userData: {...} } or { user: {...} } or direct user object)
                return response?.userData || response?.user || response;
            } else {
                // Regular user - return from auth context
                return currentUser;
            }
        },
        enabled: enabled && (!shouldUseSuperAdminAPI || !!userId),
        retry: false,
        refetchOnMount: true,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        staleTime: 0,
        gcTime: 5 * 60 * 1000,
    });

    // Fetch onboarding data
    const onboardingQuery = useGetFullOnboardingData(enabled, userId);

    return {
        userProfile: userProfileQuery.data,
        onboardingData: onboardingQuery.data,
        isLoading: userProfileQuery.isLoading || onboardingQuery.isLoading,
        isError: userProfileQuery.isError || onboardingQuery.isError,
        error: userProfileQuery.error || onboardingQuery.error,
        refetch: () => {
            userProfileQuery.refetch();
            onboardingQuery.refetch();
        }
    };
};

