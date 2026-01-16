import React, { useState, useMemo, useEffect, useRef } from 'react';
import { TextInput, Button, Group, Avatar, Popover, ScrollArea, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconUpload, IconMail } from '@tabler/icons-react';
import { AiOutlineUser } from 'react-icons/ai';
import { notifications } from '@mantine/notifications';
import { useAuth } from '../../providers/AuthProvider';
import { uploadFilesToAWS, validateFile } from '../../utils/awsHelper';
import { getCountriesFromPhoneLib, parsePhoneNumber } from '../../utils/countryDataFromPhoneLib';
import classes from '../../styles/Demo.module.css';
import classesBtn from '../../styles/Button.module.css';

const EditProfileAbout = ({ onDiscard, onNext, userData, updateUserProfile }) => {
    const { user: authUser } = useAuth();
    // Use onboarding data if provided and has actual data, otherwise fall back to auth user
    // Check if userData has actual properties (not just an empty object)
    const hasUserData = userData && Object.keys(userData).length > 0;
    const user = hasUserData ? userData : authUser;

    const [profileImageFile, setProfileImageFile] = useState(null);
    const [profileImagePreview, setProfileImagePreview] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    // Store initial values to compare changes
    const initialValuesRef = useRef({
        fullName: '',
        phoneNumber: '',
        whatsapp: '',
        profileImage: null,
    });

    // Get countries from react-phone-number-input library
    const countryCodes = useMemo(() => getCountriesFromPhoneLib(), []);

    // Extract country code and number from existing phone numbers
    const phoneData = parsePhoneNumber(user?.phoneNumber || '');
    const whatsappData = parsePhoneNumber(user?.whatsapp || '');

    const [phoneCountryCode, setPhoneCountryCode] = useState(phoneData.countryCode || 'IL');
    const [whatsappCountryCode, setWhatsappCountryCode] = useState(whatsappData.countryCode || 'IL');
    const [phoneModalOpened, setPhoneModalOpened] = useState(false);
    const [whatsappModalOpened, setWhatsappModalOpened] = useState(false);
    const [phoneSearchQuery, setPhoneSearchQuery] = useState('');
    const [whatsappSearchQuery, setWhatsappSearchQuery] = useState('');

    // Update form values when user data changes (e.g., when onboarding data loads)
    useEffect(() => {
        // Check if we have actual user data (not empty object)
        const currentUser = (userData && Object.keys(userData).length > 0) ? userData : authUser;

        if (currentUser && (currentUser.fullName || currentUser.email || currentUser.phoneNumber)) {
            const newPhoneData = parsePhoneNumber(currentUser?.phoneNumber || '');
            const newWhatsappData = parsePhoneNumber(currentUser?.whatsapp || '');

            form.setValues({
                fullName: currentUser?.fullName || '',
                email: currentUser?.email || '',
                phoneNumber: newPhoneData.number,
                whatsappNumber: newWhatsappData.number,
            });

            setPhoneCountryCode(newPhoneData.countryCode || 'IL');
            setWhatsappCountryCode(newWhatsappData.countryCode || 'IL');
            setProfileImagePreview(currentUser?.profileImage || null);

            // Update initial values ref
            initialValuesRef.current = {
                fullName: currentUser?.fullName || '',
                phoneNumber: currentUser?.phoneNumber || '',
                whatsapp: currentUser?.whatsapp || '',
                profileImage: currentUser?.profileImage || null,
            };
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userData, authUser?.fullName, authUser?.email, authUser?.phoneNumber, authUser?.whatsapp, authUser?.profileImage]);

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
            fullName: (hasUserData ? userData?.fullName : authUser?.fullName) || '',
            email: (hasUserData ? userData?.email : authUser?.email) || '',
            phoneNumber: phoneData.number || '',
            whatsappNumber: whatsappData.number || '',
        },
        validate: {
            fullName: (value) => {
                if (!value) return 'Full name is required';
                if (value.length > 20) return 'Full name must be 20 characters or less';
                return null;
            },
            email: (value) => {
                if (!value) return 'Email is required';
                return /^\S+@\S+\.\S+$/.test(value) ? null : 'Invalid email';
            },
            phoneNumber: (value) => {
                if (!value) return 'Phone number is required';
                return value.length >= 10 ? null : 'Invalid phone number';
            },
            whatsappNumber: (value) => {
                if (!value) return 'WhatsApp number is required';
                return value.length >= 10 ? null : 'Invalid WhatsApp number';
            },
        },
    });

    // const handleImageChange = (file) => {
    //     if (!file) return;

    //     const validation = validateFile(file, {
    //         maxSize: 5 * 1024 * 1024,
    //         allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
    //         allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    //     });

    //     if (!validation.valid) {
    //         notifications.show({
    //             title: 'Invalid File',
    //             message: validation.error,
    //             color: 'red',
    //         });
    //         return;
    //     }

    //     setProfileImageFile(file);

    //     const reader = new FileReader();
    //     reader.onloadend = () => setProfileImagePreview(reader.result);
    //     reader.readAsDataURL(file);
    // };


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

        setIsUploading(true);
        setProfileImageFile(file);

        try {
            // 🔹 Upload image to AWS
            const dateTime = new Date().getTime();
            const imageUrl = await uploadFilesToAWS(
                file,
                dateTime,
                'profiles',
                'profile-images',
                ''
            );

            setProfileImagePreview(imageUrl);

            // 🔹 Auto Save API Call
            await updateUserProfile.mutateAsync({
                fullName: form.values.fullName,
                phoneNumber: countryCodes.find(c => c.value === phoneCountryCode)?.code + form.values.phoneNumber,
                whatsapp: countryCodes.find(c => c.value === whatsappCountryCode)?.code + form.values.whatsappNumber,
                profileImage: imageUrl,
            });

            // 🔹 Update initial values (important)
            initialValuesRef.current.profileImage = imageUrl;
            setProfileImageFile(null);

            notifications.show({
                title: 'Profile Updated',
                message: 'Profile photo updated successfully.',
                color: 'green',
            });

        } catch (error) {
            console.error(error);
            notifications.show({
                title: 'Upload Failed',
                message: 'Failed to upload image.',
                color: 'red',
            });
        } finally {
            setIsUploading(false);
        }
    };


    // Check if there are changes
    const hasChanges = (values) => {
        // Combine country code with phone number for comparison
        const phoneCountry = countryCodes.find(c => c.value === phoneCountryCode);
        const whatsappCountry = countryCodes.find(c => c.value === whatsappCountryCode);
        const fullPhoneNumber = phoneCountry ? `${phoneCountry.code}${values.phoneNumber}` : values.phoneNumber;
        const fullWhatsappNumber = whatsappCountry ? `${whatsappCountry.code}${values.whatsappNumber}` : values.whatsappNumber;

        // Check if profile image has changed (either new file selected or preview changed)
        const currentProfileImage = profileImageFile ? profileImagePreview : (profileImagePreview || initialValuesRef.current.profileImage);

        return (
            values.fullName !== initialValuesRef.current.fullName ||
            fullPhoneNumber !== initialValuesRef.current.phoneNumber ||
            fullWhatsappNumber !== initialValuesRef.current.whatsapp ||
            currentProfileImage !== initialValuesRef.current.profileImage
        );
    };

    const handleSave = async (values) => {
        // Check if there are any changes before proceeding
        if (!hasChanges(values)) {
            return;
        }

        setIsUploading(true);

        let profileImageUrl = profileImagePreview;

        // Upload image if user selected a new one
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
        const fullPhoneNumber = phoneCountry ? `${phoneCountry.code}${values.phoneNumber}` : values.phoneNumber;
        const fullWhatsappNumber = whatsappCountry ? `${whatsappCountry.code}${values.whatsappNumber}` : values.whatsappNumber;

        // Prepare updated data
        const updatedData = {
            fullName: values.fullName,
            phoneNumber: fullPhoneNumber,
            whatsapp: fullWhatsappNumber,
            profileImage: profileImageUrl,
        };

        try {
            // Use PATCH /api/user/profile for professional details
            await updateUserProfile.mutateAsync(updatedData);

            // Update initial values after successful save
            initialValuesRef.current = {
                fullName: updatedData.fullName,
                phoneNumber: updatedData.phoneNumber,
                whatsapp: updatedData.whatsapp,
                profileImage: updatedData.profileImage,
            };

            // Reset profile image file state after successful save
            setProfileImageFile(null);

            // Show success toast instead of navigating
            notifications.show({
                title: 'Profile Updated',
                message: 'Your profile information has been updated successfully.',
                color: 'green',
            });
        } catch (error) {
            console.error('Update failed:', error);
            // Error notification is already handled by the mutation hook
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div>
            <h3 className="text-lg font-semibold text-[#111827] mb-4">Basic Information</h3>

            <form onSubmit={form.onSubmit(handleSave)}>
                {/* Profile Photo */}
                {/* Profile Photo */}
                <div className="mb-6">
                    <label className="text-sm font-[500] text-[#374151] mb-2 block">
                        Profile Photo
                    </label>
                    <div className="flex items-center gap-4">
                        {/* Avatar Preview */}
                        <div className="relative">
                            <Avatar
                                src={profileImagePreview}
                                size={80}
                                radius={60}
                                style={{ backgroundColor: '#EBFEFF' }}
                            >
                                <AiOutlineUser size={30} color="#10D1FC" />
                            </Avatar>

                            {/* Small Upload Icon on Avatar */}
                            <label htmlFor="profile-image-upload-small">
                                <div
                                    className="absolute bottom-0 right-0 w-6 h-6 bg-white rounded-full border-2 border-white flex items-center justify-center cursor-pointer hover:bg-gray-50"
                                    style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                                >
                                    <IconUpload size={14} color="#10D1FC" />
                                </div>
                            </label>

                            <input
                                id="profile-image-upload-small"
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => handleImageChange(e.target.files?.[0])}
                            />
                        </div>

                        {/* Upload New Button */}
                        <div>
                            <label htmlFor="profile-image-upload">
                                <div className="inline-flex items-center border border-[#E5E7EB] gap-2 rounded px-4 py-1 bg-[#F3F4F6] cursor-pointer hover:bg-gray-50 transition-all">
                                    <IconUpload size={16} className="text-[#374151]" />
                                    <span className="text-sm font-normal text-[#374151]">
                                        Upload New
                                    </span>
                                </div>
                            </label>
                            <input
                                id="profile-image-upload"
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => handleImageChange(e.target.files?.[0])}
                            />
                            <p className="text-xs text-[#6B7280] mt-1">
                                JPG, PNG, WEBP up to 5MB
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                    {/* Full Name and Email */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <TextInput
                                placeholder="Ishfaq Ahmed"
                                classNames={classes}
                                label="Full Name"
                                radius="xl"
                                required
                                maxLength={20}
                                leftSection={<AiOutlineUser className="size-5" />}
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: "14px" },
                                    input: { padding: '10px 12px', paddingLeft: 36, paddingRight:36, },
                                }}
                                {...form.getInputProps('fullName')}
                            />
                        </div>

                        <div>
                            {/* <label className="text-sm font-semibold text-[#475569] mb-2 block">
                              <span className="text-[#EF4444]">*</span>
                            </label> */}
                            <TextInput
                                placeholder="someone@femail.com"
                                disabled
                                label="  Email Address"
                                readOnly
                                required
                                classNames={classes}
                                radius="xl"
                                leftSection={<IconMail className="size-5" />}
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: "14px" },
                                    input: { padding: '10px 12px', paddingLeft: 36,paddingRight:36, },
                                }}
                                {...form.getInputProps('email')}
                            />
                        </div>
                    </div>

                    {/* Phone Number and WhatsApp */}
                    <div className="grid grid-cols-2 gap-4">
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
                                                <div className='w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0'>
                                                    <span className="text-2xl leading-none flex mb-2  items-center justify-center">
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
                                        form.setFieldValue('phoneNumber', value);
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
                                            paddingRight: '41px',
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

                        <div>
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
                                                <div className='w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0'>
                                                    <span className="text-2xl mb-2 leading-none flex items-center justify-center">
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
                                        form.setFieldValue('whatsappNumber', value);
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
                                            paddingRight: '41px',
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
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <Group justify=" end" mt={32}>
                    <Button
                        onClick={onDiscard}
                        disabled={isUploading}
                        styles={{
                            root: {
                                border: "1px solid #CBD5E1",
                                background: "white",
                                color: "#475569"
                            }
                        }}
                        className={classesBtn.buttonBackDraft}
                    >
                        Discard
                    </Button>

                    <Button
                        type="submit"
                        disabled={isUploading || !hasChanges(form.values)}
                        styles={{
                            root: {
                                border: "1px solid #10D1FC",
                                background: "#10D1FC",
                                color: "#fff",
                                '&:disabled': {
                                    backgroundColor: '#E2E8F0',
                                    borderColor: '#E2E8F0',
                                    color: '#94A3B8',
                                    cursor: 'not-allowed'
                                }
                            }
                        }}
                        className={classesBtn.buttonNext}
                    >
                        Save
                    </Button>
                </Group>
            </form>
        </div>
    );
};

export default EditProfileAbout;