import React, { useEffect, useState } from 'react';
import { Box, Button, Select, Group, Switch } from '@mantine/core';
import { Copy } from 'lucide-react';
import { useOnboardingStore } from '../../stores/onboardingStore';
import OnboardingLogo from '../shared/OnboardingLogo';
import OnboardingStepIndicator from '../shared/OnboardingStepIndicator';
import classes from '../../styles/Demo.module.css';
import classesBtn from '../../styles/Button.module.css';
import { BsDot } from 'react-icons/bs';
import { IoIosArrowBack } from 'react-icons/io';
import { useCreateOnboarding } from '../../hooks/useOnboarding';
import { useAuth } from '../../providers/AuthProvider';
import { IoChevronDown } from "react-icons/io5";

const WorkingHoursStep = ({ currentStep, totalSteps }) => {
    const { prevStep, nextStep, accountType, formData, updateFormData, userRole } = useOnboardingStore();
    const createOnboarding = useCreateOnboarding();
    const { setUser, user } = useAuth()

    // Show skip button for private-owner or individual-agent (not agency or developer)
    const showSkipButton = userRole === 'private-owner' || (userRole === 'agent' && accountType === 'individual-agent');

    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    // Default working hours (Monday-Friday, 9 AM - 5 PM)
    const getDefaultWorkingHours = () => {
        return daysOfWeek.map(day => ({
            dayOfWeek: day,
            isOpen: day !== 'Saturday' && day !== 'Sunday',
            startTime: '09:00:00',
            endTime: '17:00:00',
        }));
    };

    const [schedule, setSchedule] = useState(
        formData.workingHours?.length > 0
            ? formData.workingHours
            : daysOfWeek.map(day => ({
                dayOfWeek: day,
                isOpen: day !== 'Saturday' && day !== 'Sunday',
                startTime: '09:00:00',
                endTime: '17:00:00',
            }))
    );

    // Convert 24-hour time to 12-hour format for display
    const formatTo12Hour = (time24) => {
        if (!time24) return '12:00 AM';
        const [hours, minutes] = time24.split(':');
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes || '00'} ${ampm}`;
    };

    // Convert 12-hour time to 24-hour format for storage
    const formatTo24Hour = (time12) => {
        if (!time12) return '00:00:00';
        const [timePart, ampm] = time12.split(' ');
        const [hours, minutes] = timePart.split(':');
        let hour24 = parseInt(hours, 10);
        if (ampm === 'PM' && hour24 !== 12) hour24 += 12;
        if (ampm === 'AM' && hour24 === 12) hour24 = 0;
        return `${hour24.toString().padStart(2, '0')}:${minutes || '00'}:00`;
    };

    // Generate 12-hour time options
    const timeOptions = Array.from({ length: 24 }, (_, i) => {
        const hour24 = i;
        const ampm = hour24 >= 12 ? 'PM' : 'AM';
        const hour12 = hour24 % 12 || 12;
        const time24 = `${hour24.toString().padStart(2, '0')}:00:00`;
        const time12 = `${hour12}:00 `;
        return { value: time24, label: time12 };
    });

    const toggleDay = (index) => {
        const updated = [...schedule];
        updated[index].isOpen = !updated[index].isOpen;
        setSchedule(updated);
    };

    const updateTime = (index, field, value) => {
        const updated = [...schedule];
        updated[index][field] = value;
        setSchedule(updated);
    };

    const copyToAll = () => {
        const mondaySchedule = schedule[0];
        const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        setSchedule(schedule.map(day => {
            // Only copy to weekdays, skip weekends (Saturday and Sunday)
            if (weekdays.includes(day.dayOfWeek)) {
                return {
                    ...day,
                    isOpen: mondaySchedule.isOpen,
                    startTime: mondaySchedule.startTime,
                    endTime: mondaySchedule.endTime,
                };
            }
            return day; // Keep weekends unchanged
        }));
    };

    const resetAll = () => {
        setSchedule(schedule.map(day => ({ ...day, isOpen: false })));
    };

    const handleComplete = () => {
        // Update working hours in store
        updateFormData({ workingHours: schedule });

        // Prepare complete onboarding data
        const completeData = {
            ...formData,
            workingHours: schedule,
        };

        // Call API to create onboarding
        createOnboarding.mutate(completeData, {
            onSuccess: () => {
                // Determine role based on accountType
                const finalRole = accountType === 'marketing-agency' ? 'marketer' : user?.role;

                const userData = {
                    ...user,
                    fullName: formData?.fullName,
                    phoneNumber: formData?.phoneNumber,
                    whatsapp: formData?.whatsapp,
                    profileImage: formData?.profileImage,
                    accountType: accountType,
                    role: finalRole,
                    onboardingCompleted: true
                };
                localStorage.setItem("userInfo", JSON.stringify(userData));
                setUser(userData);
                nextStep();
            },
            onError: (error) => {
                console.error('Onboarding creation failed:', error);
            },
        });
    };

    const handleSkip = async () => {
        // Use default working hours
        const defaultWorkingHours = getDefaultWorkingHours();

        // Update working hours in store with defaults
        updateFormData({ workingHours: defaultWorkingHours });

        // Prepare complete onboarding data with default working hours
        const completeData = {
            ...formData,
            workingHours: defaultWorkingHours,
        };

        try {
            // Call API to create onboarding with default data
            await createOnboarding.mutateAsync(completeData);

            // Determine role based on accountType
            const finalRole = accountType === 'marketing-agency' ? 'marketer' : user?.role;

            // Update user data and navigate to next step
            const userData = {
                ...user,
                fullName: formData?.fullName,
                phoneNumber: formData?.phoneNumber,
                whatsapp: formData?.whatsapp,
                profileImage: formData?.profileImage,
                accountType: accountType,
                role: finalRole,
                onboardingCompleted: true
            };
            localStorage.setItem("userInfo", JSON.stringify(userData));
            setUser(userData);
            nextStep();
        } catch (error) {
            console.error('Onboarding creation failed:', error);
        }
    };


    const isPending = createOnboarding.isPending


    return (
        <Box p={20}>
            <OnboardingLogo />
            <h2 className='text-[#1E293B] font-bold text-[26px] leading-[40px] mt-4'>
                Set your Working Hours
            </h2>
            <p className='text-[#1E293B] font-[500] text-[16px] leading-6'>
                Let your clients know when you are available to connect. You can update schedule at anytime from your profile settings.
            </p>

            <div className='flex items-center justify-between mt-3 mb-2'>
                <div
                    className='flex items-center gap-1 cursor-pointer text-[#10D1FC] text-[14px] font-bold'
                    onClick={copyToAll}
                    style={{ pointerEvents: isPending ? 'none' : 'auto', opacity: isPending ? 0.5 : 1 }}
                >
                    <Copy size={16} />
                    Copy Monday to All Weekdays
                </div>
                <div
                    onClick={resetAll}
                    className='flex items-center cursor-pointer gap-1 text-[#475569] text-[14px] font-bold'
                    style={{ pointerEvents: isPending ? 'none' : 'auto', opacity: isPending ? 0.5 : 1 }}
                >
                    <img src="/icons/icon-close.svg" alt="Close" className='w-[14px] h-[14px]' />
                    Reset all
                </div>
            </div>

            <div>
                {schedule.map((day, index) => (
                    <Group
                        key={day.dayOfWeek}
                        mb="sm"
                        style={{
                            paddingBlock: '8px',
                            paddingInline: '12px',
                            backgroundColor: day.isOpen ? '#F0FDF4' : '#FFFFFF',
                            border: day.isOpen ? '1px solid #BBF7D0' : '1px solid #E2E8F0',
                            borderRadius: '11px'
                        }}
                    >
                        <Switch
                            checked={day.isOpen}
                            onChange={() => toggleDay(index)}
                            label={day.dayOfWeek}
                            color='#16A34A'
                            disabled={isPending}
                            styles={{ label: { width: '100px', fontWeight: 600, fontSize: '14px' } }}
                        />

                        <div className='relative flex'>
                            <Select

                                classNames={classes}
                                data={timeOptions}
                                value={day.startTime}
                                onChange={(value) => updateTime(index, 'startTime', value)}
                                radius="xl"
                                rightSection={null}
                                style={{ width: '160px' }}
                                styles={{
                                    input: {
                                        height: '42px',
                                        backgroundColor: day.isOpen ? '#FFFFFF' : '#F8FAFC',
                                        color: day.isOpen ? '#000000' : '#CBD5E1',
                                        cursor: day.isOpen ? 'pointer' : 'not-allowed'
                                    }
                                }}
                                disabled={!day.isOpen || isPending}
                                comboboxProps={{ withinPortal: false }}
                            />
                            <div
                                className={`absolute top-0 right-0 border bottom-0 h-full w-[44px] rounded-r-full flex items-center justify-center ${day.isOpen
                                    ? 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                                    : 'bg-[#F8FAFC] text-[#CBD5E1] border-[#E2E8F0]'
                                    }`}
                            >
                                {(() => {
                                    const [hours] = day.startTime.split(':');
                                    const hour = parseInt(hours, 10);
                                    return hour >= 12 ? 'PM' : 'AM';
                                })()}
                            </div>
                        </div>
                        <div className='relative flex'>
                            <Select

                                classNames={classes}
                                data={timeOptions}
                                value={day.endTime}
                                onChange={(value) => updateTime(index, 'endTime', value)}
                                radius="xl"
                                rightSection={null}
                                style={{ width: '160px' }}
                                styles={{
                                    input: {
                                        height: '42px',
                                        backgroundColor: day.isOpen ? '#FFFFFF' : '#F8FAFC',
                                        color: day.isOpen ? '#000000' : '#CBD5E1',
                                        cursor: day.isOpen ? 'pointer' : 'not-allowed'
                                    }
                                }}
                                disabled={!day.isOpen || isPending}
                                comboboxProps={{ withinPortal: false }}
                            />
                            <div
                                className={`absolute top-0 right-0 border bottom-0 h-full w-[44px] rounded-r-full flex items-center justify-center ${day.isOpen
                                    ? 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                                    : 'bg-[#F8FAFC] text-[#CBD5E1] border-[#E2E8F0]'
                                    }`}
                            >
                                {(() => {
                                    const [hours] = day.endTime.split(':');
                                    const hour = parseInt(hours, 10);
                                    return hour >= 12 ? 'PM' : 'AM';
                                })()}
                            </div>
                        </div>
                        {day.isOpen ? (
                            <div className='bg-transparent border border-[#22C55E] rounded-full p-1 pr-2 flex items-center ml-auto'>
                                <BsDot size={20} color='#22C55E' />
                                <span className='font-semibold text-sm leading-5 text-[#22C55E]'>Open</span>
                            </div>
                        ) : (
                            <div className='bg-transparent border border-[#FCA5A5] rounded-full p-1 pr-2 flex items-center ml-auto'>
                                <BsDot size={20} color='#EF4444' />
                                <span className='font-semibold text-sm leading-5 text-[#EF4444]'>Closed</span>
                            </div>
                        )}
                    </Group>
                ))}
            </div>

            <div className="relative flex gap-3 items-center justify-between mt-5">
                <Button
                    variant="subtle"
                    onClick={prevStep}
                    disabled={isPending}
                    leftSection={<IoIosArrowBack />}
                    styles={{
                        root: {
                            background: 'white',
                            color: '#475569'
                        }
                    }}
                >
                    Back
                </Button>

                <OnboardingStepIndicator currentStep={currentStep} totalSteps={totalSteps} />

                <div className="flex items-center gap-2">

                    <Button
                        onClick={handleSkip}
                        disabled={isPending}
                        variant="subtle"
                        styles={{
                            root: {
                                background: '#CCFAFF',
                                color: '#10D1FC',
                                border: '1px solid #CCFAFF',
                                fontWeight: 600,
                                fontSize: '14px',
                                padding: '10px 20px'
                            }
                        }}
                    >
                        Skip
                    </Button>

                    <Button
                        onClick={handleComplete}
                        disabled={isPending}
                        loading={isPending}
                        className={classesBtn.buttonNext}
                        styles={{
                            root: {
                                border: '1px solid #10D1FC',
                                background: '#10D1FC',
                                color: '#fff'
                            }
                        }}
                    >
                        {isPending ? "Saving..." : "Continue"}
                    </Button>
                </div>
            </div>
        </Box>
    );
};

export default WorkingHoursStep;