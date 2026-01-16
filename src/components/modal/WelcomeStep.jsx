import { Box, Button, Image } from '@mantine/core';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { IconArrowRight } from '@tabler/icons-react';
import classesBtn from '../../styles/Button.module.css';
import OnboardingLogo from '../shared/OnboardingLogo';

const WelcomeStep = () => {
    const { nextStep, userRole } = useOnboardingStore();

    // Get role-specific welcome message
    const getRoleMessage = () => {
        switch (userRole) {
            case 'private-owner':
                return 'Let\'s finish setting up your profile so you can start listing and managing your personal properties.';
            case 'agent':
                return 'Let\'s finish setting up your profile so you can start listing and managing properties for your clients.';
            case 'developer':
                return 'Let\'s finish setting up your profile so you can start showcasing your project portfolio.';
            default:
                return 'Let\'s finish setting up your profile.';
        }
    };

    const handleContinue = () => {
        nextStep();
    };

    return (
        <div className='pl-5'>
            <div className='flex gap-6 items-center'>
                <div className='flex-1'>
                    <OnboardingLogo />
                    <h2 className='text-[#1E293B] font-bold text-[26px] leading-[40px] mt-6'>
                        Welcome to LifeMatch
                    </h2>
                    <p className='text-[#1E293B] font-[500] text-[16px] leading-6'>
                        {getRoleMessage()}
                    </p>
                    <Button
                        styles={{
                            root: {
                                border: "1px solid #10D1FC",
                                background: "#10D1FC",
                                color: "#fff",
                                marginTop: 30
                            },
                            inner: {
                                outline: "none"
                            }
                        }}
                        onClick={handleContinue}
                        rightSection={<IconArrowRight size={16} />}
                        className={classesBtn.buttonNext}
                    >
                        Let's Get Started
                    </Button>
                </div>

                <div className='flex-1'>
                    <Image
                        src={userRole === "developer" ? "/images/onboarding-img-2.png" : "/images/onboarding-img-1.png"}
                        alt="Welcome"
                        fit="contain"
                    />
                </div>
            </div>
        </div>
    );
};

export default WelcomeStep;