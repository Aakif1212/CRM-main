import React from 'react';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { getStepsForUser } from '../../constants';

const OnboardingStepIndicator = ({ currentStep, totalSteps }) => {
    const { userRole, accountType } = useOnboardingStore();

    console.log(currentStep, totalSteps);

    if (!currentStep || !totalSteps) return null;

    const allSteps = getStepsForUser(userRole, accountType);
    const accountTypeIndex = allSteps.indexOf('account-type');

    // For private-owner (no account-type step), show indicator from step 2 (profile step)
    if (userRole === 'private-owner') {
        // Private-owner steps: ['welcome', 'profile', 'working-hours', 'completion']
        // Show indicator starting from profile step (step 2)
        if (currentStep < 2) {
            return null; // Don't show on welcome step
        }
        
        // Calculate steps to show (from profile onwards, excluding welcome)
        const stepsToShow = allSteps.slice(1); // Skip 'welcome'
        const currentStepInIndicator = currentStep - 1; // Adjust for skipping welcome
        
        // Static total steps for private-owner is 2 (profile and working-hours, completion is not counted)
        const staticTotalSteps = 2;
        
        return (
            <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-2">
                {Array.from({ length: staticTotalSteps }).map((_, index) => {
                    const stepNumber = index + 1;
                    const isActive = stepNumber === currentStepInIndicator;
                    const isCompleted = stepNumber < currentStepInIndicator;
                    return (
                        <div
                            key={stepNumber}
                            className={`h-2.5 rounded-full transition-all duration-300 ${isActive || isCompleted
                                ? 'bg-[#10D1FC]'
                                : 'bg-[#E5E7EB]'
                                }`}
                            style={{
                                width: '33px',
                            }}
                        />
                    );
                })}
            </div>
        );
    }

    // For other roles, use existing logic
    // Only show indicator if we're at or past account-type step
    if (accountTypeIndex === -1 || currentStep < accountTypeIndex + 1) {
        return null;
    }

    // Calculate steps to show (from account-type onwards)
    const stepsToShow = allSteps.slice(accountTypeIndex);
    const currentStepInIndicator = currentStep - accountTypeIndex;

    // Static total steps based on user role
    const staticTotalSteps = userRole === 'private-owner' ? 2 : 5;

    return (
        <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-2">
            {Array.from({ length: staticTotalSteps }).map((_, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber === currentStepInIndicator;
                const isCompleted = stepNumber < currentStepInIndicator;
                return (
                    <div
                        key={stepNumber}
                        className={`h-2.5 rounded-full transition-all duration-300 ${isActive || isCompleted
                            ? 'bg-[#10D1FC]'
                            : 'bg-[#E5E7EB]'
                            }`}
                        style={{
                            width: '33px',
                        }}
                    />
                );
            })}
        </div>
    );
};

export default OnboardingStepIndicator;