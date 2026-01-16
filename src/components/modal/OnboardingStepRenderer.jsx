import React from 'react';
import WelcomeStep from './WelcomeStep';
import AccountTypeStep from './AccountTypeStep';
import ProfileStep from './ProfileStep';
import CompanyDetailsStep from './CompanyDetailsStep';
import GeographicFootprintStep from './GeographicFootprintStep';
import WorkAreasStep from './WorkAreasStep';
import WorkingHoursStep from './WorkingHoursStep';
import CompletionStep from './CompletionStep';

const OnboardingStepRenderer = ({ stepName, currentStep, totalSteps }) => {
    const commonProps = {
        currentStep,
        totalSteps
    };

    switch (stepName) {
        case 'welcome':
            return <WelcomeStep {...commonProps} />;
        case 'account-type':
            return <AccountTypeStep {...commonProps} />;
        case 'profile':
            return <ProfileStep {...commonProps} />;
        case 'company-details':
            return <CompanyDetailsStep {...commonProps} />;
        case 'geographic-footprint':
            return <GeographicFootprintStep {...commonProps} />;
        case 'work-areas':
            return <WorkAreasStep {...commonProps} />;
        case 'working-hours':
            return <WorkingHoursStep {...commonProps} />;
        case 'completion':
            return <CompletionStep {...commonProps} />;
        default:
            return (
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                    <p>Unknown step: {stepName}</p>
                    <p>Please contact support.</p>
                </div>
            );
    }
};

export default OnboardingStepRenderer;