import React, { useState, useEffect, useMemo, forwardRef } from 'react';
import { Box, Text, Button, TextInput, Group, Avatar, Stack, Select, Popover, ScrollArea } from '@mantine/core';
import { useForm } from '@mantine/form';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { IconUpload, IconMail } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useOnboardingStore } from '../../stores/onboardingStore';
import '../../styles/phoneInput.css';
import { useAuth } from '../../providers/AuthProvider';
import { uploadFilesToAWS, validateFile } from '../../utils/awsHelper';
import OnboardingLogo from '../shared/OnboardingLogo';
import { AiOutlineUser } from 'react-icons/ai';
import { IoIosArrowBack } from "react-icons/io";
import { MdOutlineCalendarToday } from "react-icons/md";
import { getCountriesFromPhoneLib, parsePhoneNumber } from '../../utils/countryDataFromPhoneLib';
import OnboardingStepIndicator from '../shared/OnboardingStepIndicator';
import classesBtn from '../../styles/Button.module.css';
import classes from '../../styles/Demo.module.css';
import { CalendarCheck } from 'lucide-react';
import { IoChevronDown } from "react-icons/io5";

const CountrySelectItem = forwardRef(({ label, code, flag, countryName, ...others }, ref) => (
    <div ref={ref} {...others}>
        <div className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50">
            <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0" style={{ fontSize: '20px' }}>
                {flag || label}
            </div>
            <span className="text-sm text-gray-700 flex-1">{countryName || label}</span>
            <span className="text-sm font-bold text-gray-900">{code}</span>
        </div>
    </div>
));

const ProfileStep = ({ currentStep, totalSteps }) => {
    const { nextStep, prevStep, formData, updateFormData } = useOnboardingStore();
    const { user, setUser } = useAuth();

    const [profileImageFile, setProfileImageFile] = useState(null);
    const [profileImagePreview, setProfileImagePreview] = useState(formData.profileImage || user?.profileImage || null);
    const [uploadedProfileImageUrl, setUploadedProfileImageUrl] = useState(formData.profileImage || user?.profileImage || null);
    const [isUploading, setIsUploading] = useState(false);
    const isPrivateOwner = user?.role === 'private-owner';

    // Get countries from react-phone-number-input library
    const countryCodes = useMemo(() => getCountriesFromPhoneLib(), []);

    // Extract country code and number from existing phone numbers
    const phoneData = parsePhoneNumber(formData.phoneNumber || user?.phoneNumber || '');
    const whatsappData = parsePhoneNumber(formData.whatsapp || user?.whatsapp || '');

    const [phoneCountryCode, setPhoneCountryCode] = useState(phoneData.countryCode);
    const [whatsappCountryCode, setWhatsappCountryCode] = useState(whatsappData.countryCode);
    const [phoneModalOpened, setPhoneModalOpened] = useState(false);
    const [whatsappModalOpened, setWhatsappModalOpened] = useState(false);
    const [phoneSearchQuery, setPhoneSearchQuery] = useState('');
    const [whatsappSearchQuery, setWhatsappSearchQuery] = useState('');

    // Filter countries based on search query
    const filteredPhoneCountries = useMemo(() => {
        if (!phoneSearchQuery) return countryCodes;
        const query = phoneSearchQuery.toLowerCase();
        return countryCodes.filter(c =>
            c.label.toLowerCase().includes(query) ||
            c.code.includes(query)
        );
    }, [countryCodes, phoneSearchQuery]);

    const filteredWhatsappCountries = useMemo(() => {
        if (!whatsappSearchQuery) return countryCodes;
        const query = whatsappSearchQuery.toLowerCase();
        return countryCodes.filter(c =>
            c.label.toLowerCase().includes(query) ||
            c.code.includes(query)
        );
    }, [countryCodes, whatsappSearchQuery]);

    const form = useForm({
        initialValues: {
            fullName: formData.fullName || user?.fullName || '',
            email: user?.email || '',
            phoneNumber: phoneData.number,
            whatsappNumber: whatsappData.number,
            yearsOfExperience: formData.personalYearsOfExperience ? String(formData.personalYearsOfExperience) : '',
        },
        validate: {
            fullName: (value) => {
                if (!value) return 'Full name is required';
                if (value.length < 3) return 'Name must be at least 3 characters';
                if (value.length > 50) return 'Name must not exceed 50 characters';
                return null;
            },
            email: (value) => {
                if (!value) return 'Email is required';
                return /^\S+@\S+\.\S+$/.test(value) ? null : 'Invalid email';
            },
            phoneNumber: (value) => {
                if (!value) return 'Phone number is required';
                if (value.length < 7) return 'Phone number must be at least 7 digits';
                if (value.length > 15) return 'Phone number must not exceed 15 digits';
                return null;
            },
            whatsappNumber: (value) => {
                if (!value) return 'WhatsApp number is required';
                if (value.length < 7) return 'WhatsApp number must be at least 7 digits';
                if (value.length > 15) return 'WhatsApp number must not exceed 15 digits';
                return null;
            },
            yearsOfExperience: (value) => {
                if (isPrivateOwner) return null;
                return value && value > 0 ? null : 'Years of experience is required';
            },
        },
    });

    // ✅ Handle image change - show preview only
    const handleImageChange = async (file) => {
        if (!file) return;

        const validation = validateFile(file, {
            maxSize: 5 * 1024 * 1024,
            allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
            allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
        });

        if (!validation.valid) {
            notifications.show({
                title: 'Invalid File',
                message: validation.error,
                color: 'red',
            });
            return;
        }

        setProfileImageFile(file);

        // Show local preview only
        const reader = new FileReader();
        reader.onloadend = () => setProfileImagePreview(reader.result);
        reader.readAsDataURL(file);
    };

    const handleContinue = async (values) => {
        setIsUploading(true);

        let profileImageUrl = uploadedProfileImageUrl;

        // Upload image first if user selected a new one
        if (profileImageFile) {
            try {
                const dateTime = new Date().getTime();
                profileImageUrl = await uploadFilesToAWS(
                    profileImageFile,
                    dateTime,
                    'profiles',
                    'profile-images',
                    ''
                );
                setUploadedProfileImageUrl(profileImageUrl);
            } catch (error) {
                console.error('Image upload failed:', error);
                notifications.show({
                    title: 'Upload Failed',
                    message: 'Failed to upload profile image. Please try again.',
                    color: 'red',
                });
                setIsUploading(false);
                return;
            }
        }

        // Combine country code with phone number
        const phoneCountry = countryCodes.find(c => c.value === phoneCountryCode);
        const whatsappCountry = countryCodes.find(c => c.value === whatsappCountryCode);
        const phoneWithCode = phoneCountry ? `${phoneCountry.code}${values.phoneNumber}` : values.phoneNumber;
        const whatsappWithCode = whatsappCountry ? `${whatsappCountry.code}${values.whatsappNumber}` : values.whatsappNumber;

        // Save to Zustand store
        const profileData = {
            fullName: values.fullName,
            phoneNumber: phoneWithCode,
            whatsapp: whatsappWithCode,
            personalYearsOfExperience: isPrivateOwner ? null : Number(values.yearsOfExperience),
            profileImage: profileImageUrl,
        };

        updateFormData(profileData);
        setIsUploading(false);
        nextStep();
    };

    return (
        <Box p={20}>
            <div>
                <OnboardingLogo />
                <h2 className='text-[#1E293B] font-bold text-[26px] leading-[40px] mt-4'>
                    Setup Your Profile
                </h2>
                <p className='text-[#1E293B] font-[500] text-[16px] leading-6'>
                    Add your details to personalize your account.
                </p>
            </div>

            {/* Profile Image Upload */}
            <div className='flex justify-center mt-3 relative'>
                <Box style={{ position: 'relative' }}>
                    <Avatar
                        src={profileImagePreview}
                        size={100}
                        radius={60}
                        style={{ backgroundColor: '#EBFEFF' }}
                    >
                        <AiOutlineUser size={30} color="#10D1FC" />
                    </Avatar>

                    <label htmlFor="profile-image-upload">
                        <Box
                            style={{
                                position: 'absolute',
                                bottom: 0,
                                right: 0,
                                width: 17,
                                height: 17,
                                borderRadius: 18,
                                backgroundColor: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                            }}
                        >
                            <IconUpload size={18} color="#94A3B8" />
                        </Box>
                    </label>

                    <input
                        id="profile-image-upload"
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleImageChange(e.target.files?.[0])}
                    />
                </Box>

                {/* Loading spinner overlay while uploading */}
                {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-full">
                        <div className="animate-spin h-6 w-6 border-2 border-t-[#10D1FC] rounded-full"></div>
                    </div>
                )}
            </div>

            {/* Form */}
            <form onSubmit={form.onSubmit(handleContinue)} className='mt-4'>
                <Stack gap="md">
                    {/* Full Name and Email */}
                    <Group grow align="flex-start">
                        <TextInput
                            label="Full Name"
                            placeholder="Umama Noor"
                            required
                            classNames={classes}
                            radius="xl"
                            leftSection={<AiOutlineUser className='size-5' />}
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36 },
                            }}
                            {...form.getInputProps('fullName')}
                        />

                        <TextInput
                            label="Email"
                            placeholder="umama333@gmail.com"
                            required
                            disabled
                            readOnly
                            classNames={classes}
                            radius="xl"
                            leftSection={<IconMail className='size-5' />}
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36 },
                            }}
                            {...form.getInputProps('email')}
                        />
                    </Group>

                    {/* Phone Number and WhatsApp */}
                    <Group grow align="flex-start">
                        <div>
                            <div className='mb-1 font-bold text-[#475569] text-[14px]'>
                                Phone Number<span className='ml-0.5 text-[#EF4444]'>*</span>
                            </div>
                            <div className="relative flex items-center border border-[#CBD5E1] rounded-full overflow-hidden hover:border-[#94A3B8] focus-within:border-[#10D1FC] focus-within:shadow-[0_0_0_1px_#10D1FC] transition-all">
                                <div className="relative">
                                    <Popover
                                        opened={phoneModalOpened}
                                        onChange={setPhoneModalOpened}
                                        position="bottom-start"
                                        offset={8}
                                        withArrow
                                        shadow="md"
                                        width={400}
                                        withinPortal
                                        middlewares={{ flip: true, shift: true }}
                                    >
                                        <Popover.Target>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setPhoneModalOpened(!phoneModalOpened);
                                                    setPhoneSearchQuery('');
                                                }}
                                                className="h-[42px] w-[50px] rounded-l-full border-r border-[#CBD5E1] px-2 flex items-center justify-center cursor-pointer bg-transparent hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0">
                                                    <span className="text-3xl leading-none flex items-center justify-center">
                                                        {countryCodes.find(c => c.value === phoneCountryCode)?.flag || '🇮🇱'}
                                                    </span>
                                                </div>
                                            </button>
                                        </Popover.Target>
                                        <Popover.Dropdown>
                                            <div className="space-y-2 p-1">
                                                <TextInput
                                                    placeholder="Search country..."
                                                    value={phoneSearchQuery}
                                                    onChange={(e) => setPhoneSearchQuery(e.target.value)}
                                                    styles={{
                                                        input: {
                                                            height: '38px',
                                                            fontSize: '13px',
                                                            borderRadius: '10px'
                                                        }
                                                    }}
                                                    classNames={classes}
                                                />
                                                <ScrollArea h={300}>
                                                    <div className="space-y-0.5">
                                                        {filteredPhoneCountries.map((country) => (
                                                            <button
                                                                key={country.value}
                                                                type="button"
                                                                onClick={() => {
                                                                    setPhoneCountryCode(country.value);
                                                                    setPhoneModalOpened(false);
                                                                    setPhoneSearchQuery('');
                                                                }}
                                                                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${phoneCountryCode === country.value ? 'bg-blue-50' : ''
                                                                    }`}
                                                            >
                                                                <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0 text-lg">
                                                                    {country.flag}
                                                                </div>
                                                                <span className="text-xs text-gray-700 flex-1 text-left">{country.label}</span>
                                                                <span className="text-xs font-bold text-gray-900">{country.code}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </ScrollArea>
                                            </div>
                                        </Popover.Dropdown>
                                    </Popover>
                                </div>
                                <TextInput
                                    placeholder="(000) 000-0000"
                                    value={form.values.phoneNumber}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/[^0-9]/g, '');
                                        if (value.length <= 15) {
                                            form.setFieldValue('phoneNumber', value);
                                        }
                                    }}
                                    maxLength={15}
                                    type="tel"
                                    leftSection={
                                        <span className="text-sm text-gray-600 font-bold" style={{ fontSize: '14px' }}>
                                            {countryCodes.find(c => c.value === phoneCountryCode)?.code || '+972'}
                                        </span>
                                    }
                                    styles={{
                                        input: {
                                            height: '42px',
                                            border: 'none',
                                            borderRadius: '0',
                                            paddingLeft: '50px',
                                            paddingRight: '12px',
                                            fontSize: '14px'
                                        },
                                        wrapper: { border: 'none' },
                                        section: {
                                            paddingLeft: '12px',
                                            paddingRight: '4px'
                                        }
                                    }}
                                    classNames={classes}
                                    className="flex-1"
                                />
                            </div>
                            {form.errors.phoneNumber && (
                                <Text size="sm" c="red" mt={4}>
                                    {form.errors.phoneNumber}
                                </Text>
                            )}
                        </div>

                        <Box>
                            <div className='mb-1 font-bold text-[#475569] text-[14px]'>
                                Whatsapp<span className='ml-0.5 text-[#EF4444]'>*</span>
                            </div>
                            <div className="relative flex items-center border border-[#CBD5E1] rounded-full overflow-hidden hover:border-[#94A3B8] focus-within:border-[#10D1FC] focus-within:shadow-[0_0_0_1px_#10D1FC] transition-all">
                                <div className="relative">
                                    <Popover
                                        opened={whatsappModalOpened}
                                        onChange={setWhatsappModalOpened}
                                        position="bottom-start"
                                        offset={8}
                                        withArrow
                                        shadow="md"
                                        width={400}
                                        withinPortal
                                        middlewares={{ flip: true, shift: true }}
                                    >
                                        <Popover.Target>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setWhatsappModalOpened(!whatsappModalOpened);
                                                    setWhatsappSearchQuery('');
                                                }}
                                                className="h-[42px] w-[50px] rounded-l-full border-r border-[#CBD5E1] px-2 flex items-center justify-center cursor-pointer bg-transparent hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0">
                                                    <span className="text-3xl leading-none flex items-center justify-center">
                                                        {countryCodes.find(c => c.value === whatsappCountryCode)?.flag || '🇮🇱'}
                                                    </span>
                                                </div>
                                            </button>
                                        </Popover.Target>
                                        <Popover.Dropdown>
                                            <div className="space-y-2 p-1">
                                                <TextInput
                                                    placeholder="Search country..."
                                                    value={whatsappSearchQuery}
                                                    onChange={(e) => setWhatsappSearchQuery(e.target.value)}
                                                    styles={{
                                                        input: {
                                                            height: '38px',
                                                            fontSize: '13px',
                                                            borderRadius: '10px'
                                                        }
                                                    }}
                                                    classNames={classes}
                                                />
                                                <ScrollArea h={300}>
                                                    <div className="space-y-0.5">
                                                        {filteredWhatsappCountries.map((country) => (
                                                            <button
                                                                key={country.value}
                                                                type="button"
                                                                onClick={() => {
                                                                    setWhatsappCountryCode(country.value);
                                                                    setWhatsappModalOpened(false);
                                                                    setWhatsappSearchQuery('');
                                                                }}
                                                                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${whatsappCountryCode === country.value ? 'bg-blue-50' : ''
                                                                    }`}
                                                            >
                                                                <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0 text-lg">
                                                                    {country.flag}
                                                                </div>
                                                                <span className="text-xs text-gray-700 flex-1 text-left">{country.label}</span>
                                                                <span className="text-xs font-bold text-gray-900">{country.code}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </ScrollArea>
                                            </div>
                                        </Popover.Dropdown>
                                    </Popover>
                                </div>
                                <TextInput
                                    placeholder="(000) 000-0000"
                                    value={form.values.whatsappNumber}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/[^0-9]/g, '');
                                        if (value.length <= 15) {
                                            form.setFieldValue('whatsappNumber', value);
                                        }
                                    }}
                                    maxLength={15}
                                    type="tel"
                                    leftSection={
                                        <span className="text-sm text-gray-600 font-bold" style={{ fontSize: '14px' }}>
                                            {countryCodes.find(c => c.value === whatsappCountryCode)?.code || '+972'}
                                        </span>
                                    }
                                    styles={{
                                        input: {
                                            height: '42px',
                                            border: 'none',
                                            borderRadius: '0',
                                            paddingLeft: '50px',
                                            paddingRight: '12px',
                                            fontSize: '14px'
                                        },
                                        wrapper: { border: 'none' },
                                        section: {
                                            paddingLeft: '12px',
                                            paddingRight: '4px'
                                        }
                                    }}
                                    classNames={classes}
                                    className="flex-1"
                                />
                            </div>
                            {form.errors.whatsappNumber && (
                                <Text size="sm" c="red" mt={4}>
                                    {form.errors.whatsappNumber}
                                </Text>
                            )}
                        </Box>
                    </Group>

                    {/* Years of Experience */}
                    {!isPrivateOwner && (
                        <Select
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            label="Years of Experience"
                            placeholder="Number of years e.g 10"
                            data={Array.from({ length: 50 }, (_, i) => ({
                                value: String(i + 1),
                                label: `${i + 1} year${i + 1 > 1 ? 's' : ''}`,
                            }))}
                            classNames={classes}
                            radius="xl"
                            required={!isPrivateOwner}
                            leftSection={<CalendarCheck className="w-5 h-5 ml-2 text-gray-800" />}
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 40, height: 42, fontSize: '14px' },
                            }}
                            {...form.getInputProps('yearsOfExperience')}
                        />
                    )}
                </Stack>

                {/* Buttons */}
                <div className="relative flex gap-3 items-center justify-between mt-5">
                    <Button
                        onClick={prevStep}
                        disabled={isUploading}
                        leftSection={<IoIosArrowBack />}
                        styles={{
                            root: {
                                background: 'white',
                                color: '#475569',
                            },
                        }}
                    >
                        Back
                    </Button>

                    <OnboardingStepIndicator currentStep={currentStep} totalSteps={totalSteps} />
                    <div className='flex gap-2'>
                        <Button
                            onClick={handleContinue}
                            variant="subtle"
                            styles={{
                                root: {
                                    background: ' #CCFAFF',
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
                        type="submit"
                        disabled={isUploading}
                        loading={isUploading}
                        className={classesBtn.buttonNext}
                        styles={{
                            root: {
                                border: '1px solid #10D1FC',
                                background: '#10D1FC',
                                color: '#fff',
                            },
                        }}
                    >
                        {isUploading ? "Uploading..." : "Continue"}
                    </Button>
                       </div>
                </div>
            </form>
        </Box>
    );
};

export default ProfileStep;