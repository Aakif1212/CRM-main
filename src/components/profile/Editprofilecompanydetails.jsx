import React, { useState, useEffect, useRef } from 'react';
import { Box, Button, TextInput, Select, Group } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Building2, Hash, Calendar, FileText, Upload } from 'lucide-react';
import { uploadFilesToAWS, validateFile } from '../../utils/awsHelper';
import { notifications } from '@mantine/notifications';
import classes from '../../styles/Demo.module.css';
import classesBtn from '../../styles/Button.module.css';
import { IoChevronDown } from "react-icons/io5";

const EditProfileCompanyDetails = ({ onDiscard, onNext, userData, updateOnboarding }) => {
    const [logoPreview, setLogoPreview] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    
    // Track if we just saved to prevent useEffect from overwriting values
    const justSavedRef = useRef(false);
    
    // Store initial values to compare changes
    const initialValuesRef = useRef({
        companyName: '',
        registrationNumber: '',
        yearsOfExperience: '',
        licenseNumber: '',
        numberOfProjects: '',
        logoUrl: '',
    });

    // Generate years options (0-100)
    const yearsOptions = Array.from({ length: 101 }, (_, i) => ({
        value: String(i),
        label: `${i} ${i === 1 ? 'year' : 'years'}`
    }));

    // Format file size
    const formatFileSize = (bytes) => {
        if (!bytes) return '';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const form = useForm({
        initialValues: {
            companyName: userData?.companyName || '',
            registrationNumber: userData?.registrationNumber || '',
            yearsOfExperience: userData?.companyYearsOfExperience ? String(userData.companyYearsOfExperience) : '',
            licenseNumber: userData?.licenseNumber || '',
            numberOfProjects: userData?.numberOfProjects !== undefined && userData?.numberOfProjects !== null ? String(userData.numberOfProjects) : '',
            logoUrl: userData?.companyLogoUrl || '',
            logoFile: null,
        },
        validate: {
            companyName: (value) => (value ? null : 'Company name is required'),
            registrationNumber: (value) => (value ? null : 'Registration number is required'),
            yearsOfExperience: (value) => (value ? null : 'Years of experience is required'),
            licenseNumber: (value) => (value ? null : 'License number is required'),
        },
    });

    // Update form when userData changes
    useEffect(() => {
        // Don't reset form values while uploading/saving - keep user's entered values
        // Also skip if we just saved to prevent flicker
        if (userData && !isUploading && !justSavedRef.current) {
            const initialValues = {
                companyName: userData?.companyName || '',
                registrationNumber: userData?.registrationNumber || '',
                yearsOfExperience: userData?.companyYearsOfExperience ? String(userData.companyYearsOfExperience) : '',
                licenseNumber: userData?.licenseNumber || '',
                numberOfProjects: userData?.numberOfProjects !== undefined && userData?.numberOfProjects !== null ? String(userData.numberOfProjects) : '',
                logoUrl: userData?.companyLogoUrl || '',
            };
            
            form.setValues({
                ...initialValues,
                logoFile: null,
            });
            setLogoPreview(userData?.companyLogoUrl || null);
            
            // Update initial values ref
            initialValuesRef.current = initialValues;
        }
    }, [userData, isUploading]);

    // Handle logo file selection
    const handleLogoInput = (event) => {
        const file = event.target.files?.[0];
        if (file) {
            const validation = validateFile(file, {
                maxSize: 5 * 1024 * 1024,
                allowedTypes: ['image/jpeg', 'image/png', 'image/jpg'],
                allowedExtensions: ['.jpg', '.jpeg', '.png'],
            });
            if (!validation.valid) {
                notifications.show({
                    title: 'Invalid File',
                    message: validation.error,
                    color: 'red',
                });
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result);
                form.setFieldValue('logoFile', file);
                form.setFieldValue('logoUrl', ''); // Clear existing URL since we have new file
            };
            reader.readAsDataURL(file);
        }
    };


    // Check if there are changes
    const hasChanges = (values) => {
        // Check if logo file has changed (new file selected)
        const logoChanged = values.logoFile !== null;
        
        // Check if logo URL has changed (if no new file, compare URLs)
        const logoUrlChanged = !logoChanged && values.logoUrl !== initialValuesRef.current.logoUrl;
        
        return (
            values.companyName !== initialValuesRef.current.companyName ||
            values.registrationNumber !== initialValuesRef.current.registrationNumber ||
            values.yearsOfExperience !== initialValuesRef.current.yearsOfExperience ||
            values.licenseNumber !== initialValuesRef.current.licenseNumber ||
            values.numberOfProjects !== initialValuesRef.current.numberOfProjects ||
            logoChanged ||
            logoUrlChanged
        );
    };

    const handleSubmit = async (values) => {
        // Check if there are any changes before proceeding
        if (!hasChanges(values)) {
            return;
        }

        setIsUploading(true);
        try {
            let logoUrl = values.logoUrl;
            
            // Upload logo if a new file was selected
            if (values.logoFile) {
                const dateTime = new Date().getTime();
                logoUrl = await uploadFilesToAWS(
                    values.logoFile,
                    dateTime,
                    'companies',
                    'logos',
                    ''
                );
            }

            // Prepare update data
            // Handle numberOfProjects: convert to number, default to 0 if empty
            let numberOfProjectsValue = 0;
            if (values.numberOfProjects !== '' && values.numberOfProjects !== null && values.numberOfProjects !== undefined) {
                const parsed = parseInt(values.numberOfProjects, 10);
                numberOfProjectsValue = isNaN(parsed) ? 0 : parsed;
            }

            const updateData = {
                companyName: values.companyName,
                registrationNumber: values.registrationNumber || null,
                companyYearsOfExperience: values.yearsOfExperience ? parseInt(values.yearsOfExperience, 10) : null,
                licenseNumber: values.licenseNumber || null,
                numberOfProjects: numberOfProjectsValue,
                companyLogoUrl: logoUrl || null,
            };

            // Remove null values (but always keep numberOfProjects, even if 0)
            const keysToDelete = [];
            Object.keys(updateData).forEach(key => {
                if (key !== 'numberOfProjects' && (updateData[key] === null || updateData[key] === undefined)) {
                    keysToDelete.push(key);
                }
            });
            keysToDelete.forEach(key => delete updateData[key]);

            // Explicitly ensure numberOfProjects is always included
            updateData.numberOfProjects = numberOfProjectsValue;

            await updateOnboarding.mutateAsync(updateData);

            // Update initial values after successful save - preserve the actual saved number
            const savedValues = {
                companyName: values.companyName,
                registrationNumber: values.registrationNumber || '',
                yearsOfExperience: values.yearsOfExperience || '',
                licenseNumber: values.licenseNumber || '',
                numberOfProjects: String(numberOfProjectsValue),
                logoUrl: logoUrl || '',
            };
            
            initialValuesRef.current = savedValues;
            
            // Update form values to reflect saved data
            form.setValues({
                ...savedValues,
                logoFile: null,
            });
            
            // Update logo preview if logo was uploaded
            if (logoUrl) {
                setLogoPreview(logoUrl);
            }

            // Set flag to prevent useEffect from overwriting values
            justSavedRef.current = true;

            notifications.show({
                title: 'Profile Updated',
                message: 'Your company details have been updated successfully.',
                color: 'green',
            });
        } catch (error) {
            console.error('Update failed:', error);
            notifications.show({
                title: 'Update Failed',
                message: error.response?.data?.message || 'Failed to update company details. Please try again.',
                color: 'red',
            });
        } finally {
            setIsUploading(false);
            // Reset the flag after a short delay to allow parent's userData to update
            // This prevents the useEffect from overwriting values immediately after save
            setTimeout(() => {
                justSavedRef.current = false;
            }, 100);
        }
    };

    return (
        <Box p={8}>
            <h2 className='text-[#1E293B] font-bold text-[20px] leading-[40px]  mb-2'>
                Company Details
            </h2>
           

            <form onSubmit={form.onSubmit(handleSubmit)}>
                {/* Company Logo Upload */}
                <div className='  flex justify-start'>
                    <div className='mb-3'>
                        <div className='relative w-[100px] mx-auto h-[100px] bg-[#F1F5F9] rounded-2xl flex flex-col items-center justify-center mb-6'>
                            {logoPreview ? (
                                <img
                                    src={logoPreview}
                                    alt="Company Logo"
                                    className='w-full h-full object-contain rounded-lg'
                                />
                            ) : (
                                <div className='flex flex-col items-center'>
                                    <div className='w-12 h-12 flex items-center justify-center mb-2'>
                                        <Building2 size={24} color='#10D1FC' />
                                    </div>
                                </div>
                            )}

                            <input
                                type='file'
                                id='logo-upload'
                                className='hidden'
                                accept='image/jpeg,image/png,image/jpg'
                                onChange={handleLogoInput}
                            />

                            <label
                                htmlFor='logo-upload'
                                className='absolute bottom-0 right-0 w-6 h-6 bg-[#EBFEFF] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#F8FAFC] transition-colors'
                            >
                                <Upload size={16} color='#64748B' />
                            </label>
                        </div>
                    </div>
                </div>

                {/* Company Name and Registration Number */}
                <div className='grid grid-cols-2 gap-4 mb-4'>
                    <div>
                        <TextInput
                            placeholder='Example Company Ltd.'
                            leftSection={<Building2 size={18} color='#64748B' />}
                            radius="xl"
                            required
                            classNames={classes}
                            label="Company Name"
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36 , paddingRight:36 },
                            }}
                            {...form.getInputProps('companyName')}
                        />
                    </div>
                    <div>
                        <TextInput
                            placeholder='123498123daa'
                            leftSection={<Hash size={18} color='#64748B' />}
                            radius="xl"
                            required
                            classNames={classes}
                            maxLength={20}
                            label="Registration Number"
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36 , paddingRight:36  },
                            }}
                            {...form.getInputProps('registrationNumber')}
                        />
                    </div>
                </div>

                {/* Years of Experience and License Number */}
                <div className='grid grid-cols-2 gap-4 mb-4'>
                    <div>
                        <Select
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            placeholder='Number of years e.g 10'
                            leftSection={<Calendar size={18} color='#64748B' />}
                            data={yearsOptions}
                            radius="xl"
                            required
                            searchable
                            classNames={classes}
                            label="Years of Experience"
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36, height: 42 , paddingRight:36 },
                            }}
                            {...form.getInputProps('yearsOfExperience')}
                        />
                    </div>
                    {/* Projects in Portfolio */}
                <div >
                    <TextInput
                        placeholder='e.g. 20'
                        leftSection={<Building2 size={18} color='#64748B' />}
                        radius="xl"
                        
                        classNames={classes}
                        label="Projects in Portfolio"
                        styles={{
                            label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                            input: { padding: '10px 12px', paddingLeft: 36 , paddingRight:36 },
                        }}
                        {...form.getInputProps('numberOfProjects')}
                    />
                </div>

                   
                </div>
                <div>
                        <TextInput
                            placeholder='LC 2342233'
                            leftSection={<FileText size={18} color='#64748B' />}
                            radius="xl"
                            required
                            classNames={classes}
                            label="License Number"
                            maxLength={20}
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36 , paddingRight:36 },
                            }}
                            {...form.getInputProps('licenseNumber')}
                        />
                    </div>
                
                {/* Footer Buttons */}
                <Group justify="end" className="mt-6 pt-4 ">
                    <Button
                        variant="subtle"
                        onClick={onDiscard}
                        disabled={isUploading}
                        radius="xl"
                        styles={{
                            root: {
                                background: 'white',
                                color: '#64748B',
                                border: '1px solid #CBD5E1',
                                fontWeight: 600,
                                fontSize: '14px',
                                padding: '10px 20px'
                            }
                        }}
                    >
                        Discard
                    </Button>
                    
                    <Button
                        type="submit"
                        disabled={
                            !form.values.companyName ||
                            !form.values.registrationNumber ||
                            !form.values.yearsOfExperience ||
                            !form.values.licenseNumber ||
                            // !form.values.projectsInPortfolio ||
                            isUploading ||
                            !hasChanges(form.values)
                        }
                        loading={isUploading}
                        radius="xl"
                        className={classesBtn.buttonNext}
                        styles={{
                            root: {
                                border: '1px solid #10D1FC',
                                background: '#10D1FC',
                                color: '#fff',
                                '&:disabled': {
                                    backgroundColor: '#E2E8F0',
                                    borderColor: '#E2E8F0',
                                    color: '#94A3B8',
                                    cursor: 'not-allowed'
                                },
                            },
                        }}
                    >
                        {isUploading ? "Saving..." : "Save Changes"}
                    </Button>
                </Group>
            </form>
        </Box>
    );
};

export default EditProfileCompanyDetails;

