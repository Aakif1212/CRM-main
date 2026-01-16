import React, { useState, useRef, useEffect } from 'react';
import { Button, Group, Switch, Select } from '@mantine/core';
import { Copy } from 'lucide-react';
import { notifications } from '@mantine/notifications';
import { useAuth } from '../../providers/AuthProvider';
import { BsDot } from 'react-icons/bs';
import classes from '../../styles/Demo.module.css';

const EditProfileOpeningHours = ({ onDiscard, onNext, userData, updateOnboarding, language }) => {
    // - const EditProfileOpeningHours = ({ onDiscard, onNext, userData, updateOnboarding }) => {

    const { user: authUser } = useAuth();
    // Use onboarding data if provided, otherwise fall back to auth user
    const user = userData || authUser;

    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const initialSchedule = user?.workingHours?.length > 0
        ? user.workingHours
        : daysOfWeek.map(day => ({
            dayOfWeek: day,
            isOpen: day !== 'Saturday' && day !== 'Sunday',
            startTime: '09:00:00',
            endTime: '17:00:00',
        }));

    const [schedule, setSchedule] = useState(initialSchedule);

    // Store initial values to compare changes
    const initialScheduleRef = useRef(JSON.stringify(initialSchedule));

    // Update initial values when user data changes
    useEffect(() => {
        if (user?.workingHours?.length > 0) {
            setSchedule(user.workingHours);
            initialScheduleRef.current = JSON.stringify(user.workingHours);
        }
    }, [user?.workingHours]);

    // Generate 12-hour format time options with AM/PM
    const timeOptions = Array.from({ length: 24 }, (_, i) => {
        const hour24 = i;
        const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
        const ampm = hour24 < 12 ? 'AM' : 'PM';
        const hour24Str = hour24.toString().padStart(2, '0');
        return {
            value: `${hour24Str}:00:00`, // Keep 24-hour format for backend
            label: `${hour12}:00 ` // Display in 12-hour format
        };
    });

    const getAmpmLabel = (ampm, language) => {
        if (language === 'he' || language === 'israel') {
            return ampm === 'AM' ? 'לפנה״צ' : 'אחה״צ';
        }
        return ampm;
    };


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

        notifications.show({
            title: 'Hours Copied',
            message: 'Monday schedule copied to all weekdays.',
            color: 'blue',
        });
    };

    const resetAll = () => {
        setSchedule(schedule.map(day => ({ ...day, isOpen: false })));

        notifications.show({
            title: 'Schedule Reset',
            message: 'All days have been set to closed.',
            color: 'orange',
        });
    };

    // Check if there are changes
    const hasChanges = () => {
        const currentSchedule = JSON.stringify(schedule);
        return currentSchedule !== initialScheduleRef.current;
    };

    const handleSave = async () => {
        // Check if there are any changes
        if (!hasChanges()) {
            return;
        }

        try {
            // Send only workingHours field for PATCH /api/onboarding
            const onboardingData = {
                workingHours: schedule,
            };

            await updateOnboarding.mutateAsync(onboardingData);

            // Update initial values after successful save
            initialScheduleRef.current = JSON.stringify(schedule);

            // Show success toast instead of navigating
            notifications.show({
                title: 'Profile Updated',
                message: 'Your opening hours have been updated successfully.',
                color: 'green',
            });
        } catch (error) {
            console.error('Update failed:', error);
            // Error notification is already handled by the mutation hook
        }
    };






    return (
        <div className=' max-w-[600px] mx-auto'>
            <div className='flex items-center justify-between mb-4'>
                <div
                    className='flex items-center gap-2 cursor-pointer text-[#10D1FC] text-[14px] font-bold hover:text-[#0CB8E0] transition-colors'
                    onClick={copyToAll}
                >
                    <Copy size={16} />
                    Copy Monday to All Weekdays
                </div>
                <div
                    onClick={resetAll}
                    className='flex items-center cursor-pointer gap-2 text-[#475569] text-[14px] font-bold hover:text-[#1E293B] transition-colors'
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Reset all
                </div>
            </div>

            <div className="space-y-2 mb-6">
                {schedule.map((day, index) => (
                    <div
                        key={day.dayOfWeek}
                        className={`grid grid-cols-[120px_160px_160px_100px] gap-4 items-center p-3 rounded-xl border transition-all ${day.isOpen
                            ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                            : 'bg-white border-[#E2E8F0]'
                            }`}
                    >
                        {/* Switch and Day Name */}
                        <div className="flex items-center gap-3">
                            <Switch
                                checked={day.isOpen}
                                onChange={() => toggleDay(index)}
                                color='#16A34A'
                                styles={{
                                    root: { flexShrink: 0 }
                                }}
                            />
                            <span className="text-sm font-semibold text-[#475569] min-w-[100px]">
                                {day.dayOfWeek}
                            </span>
                        </div>

                        {/* Start Time Selector */}
                        <div className='relative flex'>
                            {(() => {
                                const hour24 = day.startTime ? parseInt(day.startTime.split(':')[0]) : 9;
                                const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
                                const ampm = hour24 < 12 ? 'AM' : 'PM';
                                return (
                                    <>
                                        <Select
                                            classNames={classes}
                                            data={timeOptions}
                                            value={day.startTime}
                                            onChange={(value) => updateTime(index, 'startTime', value)}
                                            radius="xl"
                                            rightSection={null}
                                            style={{ width: '140px' }}
                                            styles={{
                                                input: {
                                                    height: '38px',
                                                    fontSize: '13px',
                                                    backgroundColor: day.isOpen ? '#FFFFFF' : '#F8FAFC',
                                                    color: day.isOpen ? '#000000' : '#CBD5E1',
                                                    cursor: day.isOpen ? 'pointer' : 'not-allowed',
                                                    paddingRight: '95px'
                                                }
                                            }}
                                            disabled={!day.isOpen}
                                            comboboxProps={{ withinPortal: false }}
                                            valueComponent={({ value }) => {
                                                const hour24 = value ? parseInt(value.split(':')[0]) : 9;
                                                const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
                                                return <span>{hour12}:00</span>;
                                            }}
                                        />
                                        <div
                                            className={`absolute top-0 right-0 border bottom-0 pb- h-full w-[55px] text-center  rounded-r-full flex items-center justify-center text-xs font-semibold ${day.isOpen
                                                    ? 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                                                    : 'bg-[#F8FAFC] text-[#CBD5E1] border-[#E2E8F0]'
                                                }`}
                                        >
                                            {ampm}
                                        </div>


                                    </>
                                );
                            })()}
                        </div>

                        {/* End Time Selector */}
                        <div className='relative flex'>
                            {(() => {
                                const hour24 = day.endTime ? parseInt(day.endTime.split(':')[0]) : 17;
                                const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
                                const ampm = hour24 < 12 ? 'AM' : 'PM';
                                return (
                                    <>
                                        <Select
                                            classNames={classes}
                                            data={timeOptions}
                                            value={day.endTime}
                                            onChange={(value) => updateTime(index, 'endTime', value)}
                                            radius="xl"
                                            rightSection={null}
                                            style={{ width: '140px' }}
                                            styles={{
                                                input: {
                                                    height: '38px',
                                                    fontSize: '13px',
                                                    backgroundColor: day.isOpen ? '#FFFFFF' : '#F8FAFC',
                                                    color: day.isOpen ? '#000000' : '#CBD5E1',
                                                    cursor: day.isOpen ? 'pointer' : 'not-allowed',
                                                    paddingRight: '95px'
                                                }
                                            }}
                                            disabled={!day.isOpen}
                                            comboboxProps={{ withinPortal: false }}
                                            valueComponent={({ value }) => {
                                                const hour24 = value ? parseInt(value.split(':')[0]) : 17;
                                                const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
                                                return <span>{hour12}:00</span>;
                                            }}
                                        />
                                        <div
                                            className={`absolute top-0 right-0 border bottom-0 pb- h-full w-[55px] text-center rounded-r-full flex items-center justify-center text-xs font-semibold ${day.isOpen
                                                    ? 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                                                    : 'bg-[#F8FAFC] text-[#CBD5E1] border-[#E2E8F0]'
                                                }`}
                                        >
                                            {ampm}
                                        </div>
                                    </>
                                );
                            })()}
                        </div>

                        {/* Open/Closed Badge */}
                        <div className="flex justify-center align-middle items-center">
                            {day.isOpen ? (
                                <div className='bg-transparent border border-[#22C55E] rounded-full px-2 py-1  text-align-center flex items-center gap-1'>
                                    <BsDot size={20} color='#22C55E' />
                                    <span className='font-semibold text-xs text-[#22C55E]'>Open</span>
                                </div>
                            ) : (
                                <div className='bg-transparent border border-[#FCA5A5] rounded-full px-2 py-1 flex items-center gap-1'>
                                    <BsDot size={20} color='#EF4444' />
                                    <span className='font-semibold text-xs text-[#EF4444]'>Closed</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Action Buttons */}
            <Group justify="end">
                <Button
                    onClick={onDiscard}
                    variant="subtle"
                    styles={{
                        root: {
                            background: 'white',
                            color: '#475569',
                            border: '1px solid #E2E8F0',
                            borderRadius: '999px',
                            padding: '10px 24px',
                            fontWeight: 600,
                            '&:hover': {
                                backgroundColor: '#F8FAFC'
                            }
                        }
                    }}
                >
                    Discard
                </Button>

                <Button
                    onClick={handleSave}
                    disabled={!hasChanges()}
                    styles={{
                        root: {
                            background: '#10D1FC',
                            color: '#fff',
                            borderRadius: '999px',
                            padding: '10px 24px',
                            fontWeight: 600,
                            '&:hover': {
                                backgroundColor: '#0CB8E0'
                            },
                            '&:disabled': {
                                backgroundColor: '#E2E8F0',
                                borderColor: '#E2E8F0',
                                color: '#94A3B8',
                                cursor: 'not-allowed'
                            }
                        }
                    }}
                >
                    Save
                </Button>
            </Group>
        </div>
    );
};

export default EditProfileOpeningHours;