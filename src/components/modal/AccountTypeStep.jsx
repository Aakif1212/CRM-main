import React, { useState } from 'react';
import { Box, Button, Group } from '@mantine/core';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { ACCOUNT_TYPES } from '../../constants';
import OnboardingLogo from '../shared/OnboardingLogo';
import OnboardingStepIndicator from '../shared/OnboardingStepIndicator';
import { Check } from 'lucide-react';
import { AiOutlineUser } from 'react-icons/ai';
import { PiUsersThree } from "react-icons/pi";
import { IoIosArrowBack } from 'react-icons/io';
import classesBtn from '../../styles/Button.module.css';
import { HiOutlineSpeakerphone } from "react-icons/hi";

const AccountTypeStep = ({ currentStep, totalSteps }) => {
    const { nextStep, prevStep, userRole, accountType, setAccountType, updateFormData } = useOnboardingStore();
    const [selectedType, setSelectedType] = useState(accountType || '');

    const handleContinue = () => {
        if (!selectedType) return;

        // Update store
        setAccountType(selectedType);
        updateFormData({ accountType: selectedType });

        nextStep();
    };

    const getAccountOptions = () => {
        if (userRole === 'agent') {
            return [
                {
                    value: ACCOUNT_TYPES.INDIVIDUAL_AGENT,
                    label: 'Individual Agent',
                    description: 'Upload and manage your own listings and clients.',
                    icon: <AiOutlineUser size={22} stroke={1.5} />,
                },
                {
                    value: ACCOUNT_TYPES.AGENCY,
                    label: 'Agency',
                    description: 'Manage multiple agents under one company',
                    icon: <PiUsersThree size={22} stroke={1.5} />,
                },
            ];
        }

        if (userRole === 'developer') {
            return [
                {
                    value: ACCOUNT_TYPES.INDIVIDUAL_DEVELOPER,
                    label: 'Developer',
                    description: 'Upload and manage your own projects and clients.',
                    icon: <AiOutlineUser size={22} stroke={1.5} />,
                },
                {
                    value: ACCOUNT_TYPES.MARKETING_AGENCY,
                    label: 'Marketing Agency',
                    description: 'Manage marketing campaigns across multiple projects under one account.',
                    icon: <HiOutlineSpeakerphone size={32} className='' />,
                },
            ];
        }

        return [];
    };

    const options = getAccountOptions();

    return (
        <Box p={20}>
            <OnboardingLogo />
            <h2 className='text-[#1E293B] font-bold text-[26px] leading-[40px] mt-4'>
                Choose Account Type
            </h2>
            <p className='text-[#1E293B] font-[500] text-[16px] leading-6'>
                Select the option that best describes how you work
            </p>

            <div className='grid grid-cols-2 gap-4 mb-4 mt-4'>
                {options.map((option) => (
                    <div
                        key={option.value}
                        className={`relative p-6 rounded-2xl border-2 cursor-pointer transition-all ${selectedType === option.value
                            ? 'border-[#10D1FC] bg-white'
                            : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                            }`}
                        onClick={() => setSelectedType(option.value)}
                    >
                        {selectedType === option.value && (
                            <div className='absolute top-4 right-4 w-6 h-6 bg-[#10D1FC] rounded-full flex items-center justify-center'>
                                <Check size={16} color='white' strokeWidth={3} />
                            </div>
                        )}

                        <div className={`mb-4 rounded-full w-[44px] h-[44px] flex items-center justify-center ${selectedType === option.value ? 'text-[#10D1FC] bg-[#EBFEFF]' : 'text-[#64748B] bg-[#F8FAFC]'
                            }`}>
                            {option.icon}
                        </div>

                        <h3 className='text-[#1E293B] font-semibold text-[18px] leading-7 mb-1'>
                            {option.label}
                        </h3>

                        <p className='text-[#475569] font-normal text-[14px] leading-5'>
                            {option.description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="relative flex gap-3 items-center justify-between mt-5">
                <Button
                    onClick={prevStep}
                    leftSection={<IoIosArrowBack />}
                    styles={{
                        root: {
                            background: "white",
                            color: "#475569"
                        }
                    }}
                >
                    Back
                </Button>
                
                <OnboardingStepIndicator currentStep={currentStep} totalSteps={totalSteps} />
                
                <Button
                    onClick={handleContinue}
                    disabled={!selectedType}
                    className={classesBtn.buttonNext}
                    styles={{
                        root: {
                            border: "1px solid #10D1FC",
                            background: "#10D1FC",
                            color: "#fff"
                        }
                    }}
                >
                    Continue
                </Button>
            </div>
        </Box>
    );
};

export default AccountTypeStep;