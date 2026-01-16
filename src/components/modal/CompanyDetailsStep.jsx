import React, { useState } from 'react';
import { Box, Button, TextInput, Select, Group } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Building2, Hash, Calendar, FileText, Upload, Check } from 'lucide-react';
import { useOnboardingStore } from '../../stores/onboardingStore';
import OnboardingLogo from '../shared/OnboardingLogo';
import OnboardingStepIndicator from '../shared/OnboardingStepIndicator';
import { uploadFilesToAWS, validateFile } from '../../utils/awsHelper';
import { notifications } from '@mantine/notifications';
import classes from '../../styles/Demo.module.css';
import classesBtn from '../../styles/Button.module.css';
import { IoIosArrowBack } from 'react-icons/io';
import { useAuth } from '../../providers/AuthProvider';
import { IoChevronDown } from "react-icons/io5";

const CompanyDetailsStep = ({ currentStep, totalSteps }) => {
    const { nextStep, prevStep, formData, updateFormData, accountType, userRole } = useOnboardingStore();

    const [logoPreview, setLogoPreview] = useState(formData.companyLogoUrl || null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const { user } = useAuth()

    const isIndividualAgent = accountType === 'individual-agent';

    const form = useForm({
        initialValues: {
            companyName: formData.companyName || `${user?.fullName}'s Company` || '',
            registrationNumber: formData.registrationNumber || '',
            yearsOfExperience: formData.companyYearsOfExperience ? String(formData.companyYearsOfExperience) : '',
            licenseNumber: formData.licenseNumber || '',
            logoUrl: formData.companyLogoUrl || '',
            licenseDocumentUrl: formData.licenseDocumentUrl || '',
            logoFile: null,
            licenseFile: formData.licenseDocumentUrl ? {
                name: formData.licenseDocumentUrl.split('/').pop(),
                url: formData.licenseDocumentUrl,
                existing: true
            } : null,
        },
        validate: {
            companyName: (value) => (value ? null : 'Company name is required'),
            yearsOfExperience: (value) => {
                if (isIndividualAgent) return null; // Optional for individual-agent
                return value ? null : 'Years of experience is required';
            },

        },
    });

    // Handle logo file selection
    const handleLogoInput = (event) => {
        const file = event.target.files?.[0];
        if (file) {
            const validation = validateFile(file, {
                maxSize: 10 * 1024 * 1024,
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

    // Handle license file selection with upload progress simulation
    const handleFileInput = async (event) => {
        const file = event.target.files?.[0];
        if (file) {
            const validation = validateFile(file, {
                maxSize: 5 * 1024 * 1024,
                allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
                allowedExtensions: ['.jpg', '.jpeg', '.png', '.pdf'],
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
            setUploadProgress(0);

            // Simulate upload progress
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => {
                    if (prev >= 90) {
                        clearInterval(progressInterval);
                        return 90;
                    }
                    return prev + 10;
                });
            }, 100);

            setTimeout(() => {
                clearInterval(progressInterval);
                setUploadProgress(100);
                setIsUploading(false);
                form.setFieldValue('licenseFile', {
                    file,
                    name: file.name,
                    type: file.type,
                    size: file.size
                });
                form.setFieldValue('licenseDocumentUrl', '');
            }, 1000);
        }
    };

    // Remove license
    const removeFile = () => {
        form.setFieldValue('licenseFile', null);
        form.setFieldValue('licenseDocumentUrl', '');
        setUploadProgress(0);
        setIsUploading(false);
    };

    // Format file size
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 KB';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + sizes[i];
    };

    const handleSkip = () => {
        const dataToSave = {
            companyName:
                form.values.companyName || `${user?.fullName}'s Company`,
            registrationNumber: form.values.registrationNumber ?? null,
            companyYearsOfExperience: form.values.companyYearsOfExperience ?? null,
            licenseNumber: form.values.licenseNumber ?? null,
            companyLogoUrl: form.values.companyLogoUrl ?? null,
            licenseDocumentUrl: form.values.licenseDocumentUrl ?? null,
        };

        updateFormData(dataToSave);
        nextStep();
    };



    // Generate years of experience options
    const yearsOptions = Array.from({ length: 51 }, (_, i) => ({
        value: String(i + 1),
        label: `${i + 1} year${i + 1 > 1 ? 's' : ''}`,
    }));

    const handleSubmit = async (values) => {
        setIsUploading(true);

        let logoUrl = values.logoUrl;
        let licenseUrl = values.licenseDocumentUrl;

        try {
            // Upload logo if new file selected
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

            // Upload license document if new file selected
            if (values.licenseFile && values.licenseFile.file) {
                const dateTime = new Date().getTime();
                licenseUrl = await uploadFilesToAWS(
                    values.licenseFile.file,
                    dateTime,
                    'companies',
                    'licenses',
                    ''
                );
            } else if (values.licenseFile && values.licenseFile.existing) {
                // Keep existing URL
                licenseUrl = values.licenseFile.url;
            }

            // Save to store
            const companyData = {
                companyName: values.companyName,
                registrationNumber: values.registrationNumber || null,
                companyYearsOfExperience: values.yearsOfExperience ? Number(values.yearsOfExperience) : null,
                licenseNumber: values.licenseNumber || null,
                companyLogoUrl: logoUrl || null,
                licenseDocumentUrl: licenseUrl || null,
            };

            updateFormData(companyData);
            setIsUploading(false);
            nextStep();
        } catch (error) {
            console.error('Upload failed:', error);
            notifications.show({
                title: 'Upload Failed',
                message: 'Failed to upload files. Please try again.',
                color: 'red',
            });
            setIsUploading(false);
        }
    };

    return (
        <Box p={20}>
            <OnboardingLogo />
            <h2 className='text-[#1E293B] font-bold text-[26px] leading-[40px] mt-4'>
                Company Details
            </h2>
            <p className='text-[#1E293B] font-[500] text-[16px] leading-6'>
                Help us verify your business information.
            </p>

            <form onSubmit={form.onSubmit(handleSubmit)}>
                {/* Company Logo Upload */}
                <div className='mt-3 mb-6'>
                    {/* <label className='text-[#475569] font-bold text-[14px] mb-2 block'>
                        Company Logo {isIndividualAgent && (
                            <span className='text-[#94A3B8] font-normal'>(Optional)</span>
                        )}
                    </label> */}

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
                                input: { padding: '10px 12px', paddingLeft: 36 },
                            }}
                            {...form.getInputProps('companyName')}
                        />
                    </div>
                    <div>
                        <TextInput
                            placeholder='123498123daa'
                            leftSection={<Hash size={18} color='#64748B' />}
                            radius="xl"
                            required={""}
                            classNames={classes}
                            maxLength={20}
                            label={
                                <span>
                                    Registration Number
                                    {/* {isIndividualAgent && <span className='text-[#94A3B8] font-normal ml-1'>(Optional)</span>} */}
                                </span>
                            }
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36 },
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
                            required={!isIndividualAgent}
                            searchable
                            classNames={classes}
                            label={
                                <span>
                                    Years of Experience
                                    {/* {isIndividualAgent && <span className='text-[#94A3B8] font-normal ml-1'>(Optional)</span>} */}
                                </span>
                            }
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36, height: 42 },
                            }}
                            {...form.getInputProps('yearsOfExperience')}
                        />
                    </div>
                    <div>
                        <TextInput
                            placeholder='LC 2342233'
                            leftSection={<FileText size={18} color='#64748B' />}
                            radius="xl"
                            required={""}
                            classNames={classes}
                            maxLength={20}
                            label={
                                <span>
                                    License Number
                                    {/* {isIndividualAgent && <span className='text-[#94A3B8] font-normal ml-1'>(Optional)</span>} */}
                                </span>
                            }
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36 },
                            }}
                            {...form.getInputProps('licenseNumber')}
                        />
                    </div>
                </div>

                {/* Upload License Document */}
                <div className='mb-6'>
                    <label className='text-[#475569] font-bold text-[14px] mb-2 block'>
                        Upload License Document
                        {isIndividualAgent && <span className='text-[#94A3B8] font-normal ml-1'>(Optional)</span>}
                        {!isIndividualAgent && <span className='text-red-500'>*</span>}
                    </label>
                    {!form.values.licenseFile ? (
                        <div className='border border-dashed border-[#CBD5E1] rounded-2xl px-2 py-3 text-center bg-[#F8FAFC] cursor-pointer hover:bg-[#F1F5F9] transition-colors'>
                            <input
                                type='file'
                                id='file-upload'
                                className='hidden'
                                accept='.pdf,.jpg,.jpeg,.png'
                                onChange={handleFileInput}
                            />
                            <label htmlFor='file-upload' className='cursor-pointer flex flex-col items-center'>
                                <div className='w-12 h-12 bg-[#DFFBFF] rounded-full flex items-center justify-center mb-3'>
                                    <Upload size={24} color='#10D1FC' />
                                </div>
                                <div className='flex items-center gap-1'>
                                    <span className='text-[#10D1FC] font-semibold text-[14px] hover:text-[#0BC5E8]'>
                                        Click here
                                    </span>
                                    <span className='text-[#64748B] text-[14px]'> to upload your file or drag.</span>
                                </div>
                                <p className='text-[#94A3B8] text-[12px]'>
                                    Supported Format: PDF, JPG, PNG (Max 5mb)
                                </p>
                            </label>
                        </div>
                    ) : (
                        <div className='border border-[#E2E8F0] rounded-2xl p-4 bg-[#F8FAFC]'>
                            <div className='flex items-center justify-between'>
                                <div className='flex items-center gap-3 flex-1'>
                                    <div className='w-12 h-12 bg-[#FEE2E2] rounded-lg flex items-center justify-center flex-shrink-0'>
                                        <FileText size={24} color='#EF4444' />
                                    </div>
                                    <div className='flex-1 min-w-0'>
                                        <p className='text-[#0F172A] font-semibold text-[14px] truncate'>
                                            {form.values.licenseFile.name}
                                        </p>
                                        <p className='text-[#64748B] text-[12px]'>
                                            {form.values.licenseFile.size ? formatFileSize(form.values.licenseFile.size) : ''}
                                        </p>
                                    </div>
                                    {uploadProgress === 100 ? (
                                        <div className='flex items-center gap-2'>
                                            <div className='w-8 h-8 bg-[#10D1FC] rounded-full flex items-center justify-center'>
                                                <Check size={16} color='white' />
                                            </div>
                                            <span className='text-[#0F172A] font-semibold text-[14px]'>100%</span>
                                        </div>
                                    ) : isUploading ? (
                                        <span className='text-[#64748B] text-[14px]'>{uploadProgress}%</span>
                                    ) : null}
                                </div>
                                {!isUploading && (
                                    <button
                                        type="button"
                                        onClick={removeFile}
                                        className='ml-2 w-8 h-8 flex items-center justify-center bg-[#FFF1F2] rounded-full hover:bg-[#FEE2E2] transition-colors'
                                    >
                                        <img src="/icons/icon-close.svg" alt="" className='w-[14px] h-[14px]' />
                                    </button>
                                )}
                            </div>
                            {isUploading && (
                                <div className='mt-3 w-full bg-[#E2E8F0] rounded-full h-1.5'>
                                    <div
                                        className='bg-[#10D1FC] h-1.5 rounded-full transition-all duration-300'
                                        style={{ width: `${uploadProgress}%` }}
                                    ></div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="relative flex gap-3 items-center justify-between mt-5">
                    <Button
                        variant="subtle"
                        onClick={prevStep}
                        disabled={isUploading}
                        radius="xl"
                        styles={{
                            root: {
                                background: 'white',
                                color: '#64748B',
                                border: 'none',
                                fontWeight: 600,
                                fontSize: '14px',
                                padding: '10px 20px'
                            }
                        }}
                        leftSection={<IoIosArrowBack size={18} />}
                    >
                        Back
                    </Button>

                    <OnboardingStepIndicator currentStep={currentStep} totalSteps={totalSteps} />

                    {/* <Button
                        type="submit"
                        disabled={
                            !form.values.companyName ||
                            (!isIndividualAgent && (!form.values.registrationNumber ||
                                !form.values.yearsOfExperience || !form.values.licenseNumber ||
                                (!form.values.licenseFile && !form.values.licenseDocumentUrl))) ||
                            isUploading
                        }
                        loading={isUploading}
                        radius="xl"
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
                    </Button> */}

                    <div className='flex gap-2'>

                        <Button
                            // onClick={handleContinue}
                            onClick={handleSkip}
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
                            disabled={!form.values.companyName || isUploading}
                            loading={isUploading}
                            radius="xl"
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

export default CompanyDetailsStep;
