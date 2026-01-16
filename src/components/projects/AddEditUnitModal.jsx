import { useState, useEffect } from "react";
import { Modal, TextInput, NumberInput, Select, Checkbox, Button, FileInput, Menu } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconUpload, IconPencil, IconChevronDown } from "@tabler/icons-react";
import { PiPhone, PiPhoneCallFill, PiPhoneThin } from "react-icons/pi";
import { BsChatSquareDots, BsWhatsapp } from "react-icons/bs";
import { notifications } from "@mantine/notifications";
import { uploadFilesToAWS, validateFile } from "../../utils/awsHelper";
import classes from "../../styles/Demo.module.css";
import classesBtn from '../../styles/Button.module.css';
import { ChevronDown } from "lucide-react";
import { useAuth } from "../../providers/AuthProvider";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import { IoChevronDown } from "react-icons/io5";

const AddEditUnitModal = ({ opened, onClose, onSave, unit, buildingId, projectId, isEdit, disabled, building, projectOwner }) => {
    const { user } = useAuth();
    const [isUploading, setIsUploading] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [showChangeContactModal, setShowChangeContactModal] = useState(false);
    const [currency, setCurrency] = useState('USD'); // USD or ILS
    const [showSizeRecommendation, setShowSizeRecommendation] = useState(false);

    // Hook to close dropdowns on scroll - returns a function to get props for each dropdown
    const getDropdownProps = useCloseDropdownOnScroll();

    // Recommended sizes based on bedrooms (in sqm)
    const getRecommendedSize = (bedrooms) => {
        const recommendations = {
            0: '30-50',
            1: '50-70',
            2: '70-100',
            3: '100-130',
            4: '130-160',
            5: '160-200',
        };
        return recommendations[bedrooms] || '200+';
    };

    // Helper function to format role name
    const formatRoleName = (role) => {
        if (!role) return null; // Return null instead of 'Business Owner' to allow fallback
        const roleMap = {
            'agent': 'Agent',
            'developer': 'Developer',
            'private-owner': 'Private Owner',
            'owner': 'Owner',
            'individual-agent': 'Agent',
            'agency': 'Agency',
            'marketing-agency': 'Marketing Agency',
            'superadmin': 'Super Admin',
        };
        const formatted = roleMap[role.toLowerCase()] || role.charAt(0).toUpperCase() + role.slice(1).replace(/-/g, ' ');
        return formatted;
    };

    // Helper function to get initial contact values from user or project owner (for super admin) or defaults
    const getInitialContactValues = () => {
        // If super admin and project owner exists, use project owner details
        if (user?.role === 'superadmin' && projectOwner) {
            // Try to get role from multiple possible fields
            const ownerRole = projectOwner.role || projectOwner.userRole || projectOwner.accountType;
            const formattedRole = formatRoleName(ownerRole);
            
            return {
                contactName: projectOwner.name || projectOwner.fullName || projectOwner.username || "David Sons",
                contactPhone: projectOwner.phoneNumber || projectOwner.whatsapp || projectOwner.phone || projectOwner.contactNumber || "+1 (555) 123-4567",
                contactEmail: projectOwner.email || "david.sons@example.com",
                contactRole: formattedRole || 'Business Owner', // Fallback only if role is truly not found
                contactAvatar: projectOwner.profileImage || projectOwner.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
                contactVerified: projectOwner.verified !== undefined ? projectOwner.verified : (projectOwner.contactVerified !== undefined ? projectOwner.contactVerified : true),
            };
        }
        
        // Otherwise use current user details
        if (user) {
            const userRole = user.role || user.userRole || user.accountType;
            const formattedRole = formatRoleName(userRole);
            
            return {
                contactName: user.fullName || user.name || user.username || "David Sons",
                contactPhone: user.phoneNumber || user.whatsapp || user.phone || "+1 (555) 123-4567",
                contactEmail: user.email || "david.sons@example.com",
                contactRole: formattedRole || 'Business Owner',
                contactAvatar: user.profileImage || user.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
                contactVerified: true,
            };
        }
        return {
            contactName: "David Sons",
            contactPhone: "+1 (555) 123-4567",
            contactEmail: "david.sons@example.com",
            contactRole: "Business Owner",
            contactAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
            contactVerified: true,
        };
    };

    // Get initial contact values - call function directly to ensure it uses latest projectOwner
    const initialContactValues = getInitialContactValues();

    const form = useForm({
        initialValues: {
            unitNumber: "",
            buildingNumber: "",
            unitType: "Residential",
            floorNumber: 1,
            unitSize: "",
            bedrooms: 1,
            bathrooms: 1,
            contactName: initialContactValues.contactName,
            contactPhone: initialContactValues.contactPhone,
            contactEmail: initialContactValues.contactEmail,
            contactRole: initialContactValues.contactRole,
            contactAvatar: initialContactValues.contactAvatar,
            contactVerified: initialContactValues.contactVerified,
            features: [],
            airDirection: [],
            unitPrice: "",
            availabilityStatus: "Available",
            sketchUrl: "",
        },
        validate: {
            unitNumber: (value) => {
                if (!value || !value.trim()) return "Unit number is required.";
                return null;
            },
            unitType: (value) => {
                if (!value) return "Unit type is required.";
                const validTypes = ['Residential', 'Commercial', 'Retail', 'Office'];
                if (!validTypes.includes(value)) return "Unit type must be Residential, Commercial, Retail, or Office.";
                return null;
            },
            floorNumber: (value) => {
                if (value === null || value === undefined) return "Floor number is required.";
                if (!Number.isInteger(value)) return "Floor number must be a numeric value.";
                if (building && building.totalFloors && value > building.totalFloors) {
                    return `Floor number cannot exceed building's total floors (${building.totalFloors}).`;
                }
                return null;
            },
            unitSize: (value) => {
                if (!value || !value.trim()) return "Unit size is required.";
                return null;
            },
            bedrooms: (value) => {
                if (value === null || value === undefined) return "Bedrooms is required.";
                if (!Number.isInteger(value) || value < 0) return "Bedrooms must be a positive integer.";
                return null;
            },
            bathrooms: (value) => {
                if (value === null || value === undefined) return "Bathrooms is required.";
                if (!Number.isInteger(value) || value < 0) return "Bathrooms must be a positive integer.";
                return null;
            },
            airDirection: (value) => {
                if (!value || !Array.isArray(value) || value.length === 0) {
                    return "Select at least one air direction.";
                }
                return null;
            },
            unitPrice: (value) => {
                if (!value || !value.trim()) return "Price cannot be empty.";
                // Check if it's numeric (allow currency symbols and spaces)
                const numericValue = value.replace(/\s*(USD|ILS|\$|₪)\s*/gi, '').trim();
                if (isNaN(parseFloat(numericValue))) {
                    return "Price must be a numeric value.";
                }
                const parsedValue = parseFloat(numericValue);
                if (parsedValue > 100000000) {
                    return "Price cannot exceed 100,000,000.";
                }
                return null;
            },
            availabilityStatus: (value) => {
                if (!value) return "Availability status is required.";
                const validStatuses = ['Available', 'Pending', 'Sold'];
                if (!validStatuses.includes(value)) {
                    return "Availability must be Available, Pending, or Sold.";
                }
                return null;
            },
            contactEmail: (value) => {
                if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    return "Invalid email format";
                }
                return null;
            },
        },
    });

    useEffect(() => {
        if (unit && isEdit) {
            // Extract currency from unitPrice if available
            let detectedCurrency = 'USD';
            if (unit.unitPrice) {
                const priceStr = unit.unitPrice.toString().toUpperCase();
                if (priceStr.includes('ILS') || priceStr.includes('₪')) {
                    detectedCurrency = 'ILS';
                } else if (priceStr.includes('USD') || priceStr.includes('$')) {
                    detectedCurrency = 'USD';
                }
            }
            setCurrency(detectedCurrency);
            setShowSizeRecommendation(false); // Reset recommendation

            const contactDefaults = getInitialContactValues();
            form.setValues({
                unitNumber: unit.unitNumber || "",
                unitType: unit.unitType || "Residential",
                floorNumber: unit.floorNumber || 1,
                buildingNumber: unit.buildingNumber || "",
                unitSize: unit.unitSize || "",
                bedrooms: unit.bedrooms || 1,
                bathrooms: unit.bathrooms || 1,
                contactName: unit.contactName || contactDefaults.contactName,
                contactPhone: unit.contactPhone || contactDefaults.contactPhone,
                contactEmail: unit.contactEmail || contactDefaults.contactEmail,
                contactRole: unit.contactRole || contactDefaults.contactRole,
                contactAvatar: unit.contactAvatar || contactDefaults.contactAvatar,
                contactVerified: unit.contactVerified !== undefined ? unit.contactVerified : contactDefaults.contactVerified,
                features: unit.features || [],
                airDirection: unit.airDirection || [],
                unitPrice: unit.unitPrice || "",
                availabilityStatus: unit.availabilityStatus || "Available",
                sketchUrl: unit.sketchUrl || "",
            });
            
            // Debug: Check if sketchUrl is being set
            console.log('Unit sketchUrl:', unit.sketchUrl);
            console.log('Form sketchUrl after setValues:', form.values.sketchUrl);
        } else {
            // For new units, initialize with current user's information or project owner (for super admin)
            // Call getInitialContactValues() here to ensure it uses the latest projectOwner
            const contactValues = getInitialContactValues();
            setShowSizeRecommendation(false); // Reset recommendation
            form.setValues({
                unitNumber: "",
                buildingNumber: "",
                unitType: "Residential",
                floorNumber: 1,
                unitSize: "",
                bedrooms: 1,
                bathrooms: 1,
                contactName: contactValues.contactName,
                contactPhone: contactValues.contactPhone,
                contactEmail: contactValues.contactEmail,
                contactRole: contactValues.contactRole,
                contactAvatar: contactValues.contactAvatar,
                contactVerified: contactValues.contactVerified,
                features: [],
                airDirection: [],
                unitPrice: "",
                availabilityStatus: "Available",
                sketchUrl: "",
            });
            setCurrency('USD'); // Reset to USD for new units
        }
    }, [unit, isEdit, opened, user, projectOwner]); // Add projectOwner to dependencies

    const handleSketchUpload = async (file) => {
        if (!file) return;

        const validation = validateFile(file, {
            maxSize: 10 * 1024 * 1024, // 10MB
            allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'application/pdf'],
            allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.pdf']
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
        try {
            const dateTime = new Date().getTime();
            const fileUrl = await uploadFilesToAWS(
                file,
                dateTime,
                "projects",
                `project-${projectId}/units/sketches`,
                ""
            );

            form.setFieldValue("sketchUrl", fileUrl);
            notifications.show({
                title: 'Success',
                message: 'Sketch uploaded successfully',
                color: 'green',
            });
        } catch (error) {
            console.error('Error uploading sketch:', error);
            notifications.show({
                title: 'Upload Failed',
                message: 'Failed to upload sketch. Please try again.',
                color: 'red',
            });
        } finally {
            setIsUploading(false);
        }
    };

    const handleAvatarUpload = async (file) => {
        if (!file) return;

        const validation = validateFile(file, {
            maxSize: 5 * 1024 * 1024, // 5MB
            allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
            allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp']
        });

        if (!validation.valid) {
            notifications.show({
                title: 'Invalid File',
                message: validation.error,
                color: 'red',
            });
            return;
        }

        setIsUploadingAvatar(true);
        try {
            const dateTime = new Date().getTime();
            const fileUrl = await uploadFilesToAWS(
                file,
                dateTime,
                "projects",
                `project-${projectId}/units/avatars`,
                ""
            );

            form.setFieldValue("contactAvatar", fileUrl);
            notifications.show({
                title: 'Success',
                message: 'Avatar uploaded successfully',
                color: 'green',
            });
        } catch (error) {
            console.error('Error uploading avatar:', error);
            notifications.show({
                title: 'Upload Failed',
                message: 'Failed to upload avatar. Please try again.',
                color: 'red',
            });
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    const handleSubmit = (values) => {
        // Ensure unitPrice includes the selected currency
        let finalUnitPrice = values.unitPrice;
        if (finalUnitPrice && !finalUnitPrice.toUpperCase().includes(currency)) {
            // Remove any existing currency and add the selected one
            const priceWithoutCurrency = finalUnitPrice.replace(/\s*(USD|ILS|\$|₪)\s*/gi, '').trim();
            finalUnitPrice = `${priceWithoutCurrency} ${currency}`;
        }

        const unitData = {
            ...values,
            unitPrice: finalUnitPrice,
            buildingId,
        };

        if (isEdit && unit) {
            unitData.id = unit.id;
        }

        onSave(unitData);
    };

    return (
        <>
            <Modal
                opened={opened}
                onClose={onClose}
                title={
                    <div className="flex items-center gap-2 mb-4">
                        <div className="h-[5px] w-[60px] bg-[#10D1FC]"></div>
                        <h3 className="text-[20px] font-bold text-[#1E293B]">
                            {isEdit ? 'Edit Unit' : 'Add New Unit'}
                        </h3>
                    </div>
                }
                size="600"
                padding="xl"
                styles={{
                    root: {

                    },
                    content: {
                        background: '#F7FAFC',
                        padding: 0,
                        margin: 0,
                    },
                    header: {
                        background: '#F7FAFC',
                        margin: 0,
                        padding: 0,
                        height: '20px',
                        zIndex: 1000,
                        paddingTop: 10,

                    }
                }}
                centered
            >
                <form onSubmit={form.onSubmit(handleSubmit)}>
                    <div className="space-y-3">
                        {/* Basic Information */}
                        <div>
                            <h3 className="text-[17px] font-bold text-[#334155] mb-3">Basic Information</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <TextInput
                                    label="Unit Number"
                                    placeholder="e.g., A-101"
                                    radius="xl"
                                    required
                                    maxLength={40}
                                    error={form.errors.unitNumber}
                                    styles={{
                                        label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                        input: { padding: '10px 12px', paddingLeft: 36, height: 10,fontSize: '14px' },
                                    }}
                                    leftSection={
                                        <div className="h-[14px] w-[14px]">
                                            <img src="/icons/hashtag.svg" alt="unit" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    classNames={classes}
                                    key={form.key("unitNumber")}
                                    {...form.getInputProps("unitNumber")}
                                />

                                <TextInput
                                    label="Building Number"
                                    placeholder="e.g., A"
                                    radius="xl"
                                    maxLength={40}
                                    styles={{
                                        label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                        input: { padding: '10px 12px', paddingLeft: 36, fontSize: '14px' },
                                    }}
                                    leftSection={
                                        <div className="h-[15px] w-[15px]">
                                            <img src="/icons/building.svg" alt="building" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    classNames={classes}
                                    key={form.key("buildingNumber")}
                                    {...form.getInputProps("buildingNumber")}
                                />

                                <Select
                                    label="Unit Type"
                                    required
                                    error={form.errors.unitType}
                                    rightSection={
                                        <ChevronDown className=" size-5 text-[#CBD5E1]" />
                                    }
                                    data={[
                                        { value: 'Residential', label: 'Residential' },
                                        { value: 'Commercial', label: 'Commercial' },
                                        { value: 'Office', label: 'Office' },
                                        { value: 'Retail', label: 'Retail' },
                                    ]}
                                    radius="xl"
                                    leftSection={
                                        <div className="h-[15px] w-[15px]">
                                            <img src="/icons/world.svg" alt="type" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    styles={{
                                        label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                        input: { padding: '10px 12px', height: 42, paddingLeft: 36 },
                                    }}
                                    classNames={classes}
                                    key={form.key("unitType")}
                                    {...getDropdownProps("unitType")}
                                    {...form.getInputProps("unitType")}
                                />

                                <NumberInput
                                    label="Floor Number"
                                    placeholder="e.g., 15"
                                    required
                                    max={building?.totalFloors || 200}
                                    min={0}
                                    error={form.errors.floorNumber}
                                    leftSection={
                                        <div className="h-[15px] w-[15px]">
                                            <img src="/icons/hashtag.svg" alt="floor" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    styles={{
                                        label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                        input: { padding: '10px 12px', height: 44, paddingLeft: 36, fontSize: '14px' },
                                    }}
                                    classNames={classes}
                                    key={form.key("floorNumber")}
                                    {...form.getInputProps("floorNumber")}
                                />
                            </div>
                        </div>

                        {/* Unit Details */}
                        <div className="">
                            <h3 className="text-md font-bold text-[#334155] mb-3">Unit Details</h3>
                            <div className="grid grid-cols-3 gap-4">
                                <TextInput
                                    label="Unit Size"
                                    placeholder="e.g., 233 sqm"
                                    required
                                    radius="xl"
                                    error={form.errors.unitSize}
                                    classNames={classes}
                                    maxLength={10}
                                    key={form.key("unitSize")}
                                    {...form.getInputProps("unitSize")}
                                    leftSection={
                                        <div className="h-[18px] w-[18px]">
                                            <img src="/icons/scale.svg" alt="size" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    styles={{
                                        label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                        input: { padding: '10px 12px', height: 44, paddingLeft: 36, fontSize: '14px' },
                                    }}
                                />

                                <div>
                                <NumberInput
                                    label="Bedrooms"
                                    required
                                    maxLength={10}
                                    min={0}
                                    radius="xl"
                                        error={form.errors.bedrooms}
                                    classNames={classes}
                                    key={form.key("bedrooms")}
                                        {...form.getInputProps("bedrooms", {
                                            onChange: (value) => {
                                                form.setFieldValue("bedrooms", value);
                                                if (value !== null && value !== undefined) {
                                                    setShowSizeRecommendation(true);
                                                }
                                            }
                                        })}
                                    leftSection={
                                        <div className="h-[15px] w-[15px]">
                                            <img src="/icons/house.svg" alt="bedrooms" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    styles={{
                                        label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                        input: { padding: '10px 12px', height: 44, paddingLeft: 36, fontSize: '14px' },
                                    }}
                                />
                                    {showSizeRecommendation && form.values.bedrooms !== null && form.values.bedrooms !== undefined && (
                                        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                                            <p className="text-xs text-blue-700">
                                                <span className="font-semibold">Recommended size:</span> {getRecommendedSize(form.values.bedrooms)} sqm for {form.values.bedrooms} bedroom{form.values.bedrooms !== 1 ? 's' : ''}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <NumberInput
                                    label="Bathrooms"
                                    required
                                    maxLength={10}
                                    min={0}
                                    radius="xl"
                                    error={form.errors.bathrooms}
                                    classNames={classes}
                                    key={form.key("bathrooms")}
                                    {...form.getInputProps("bathrooms")}
                                    leftSection={
                                        <div className="h-[15px] w-[15px]">
                                            <img src="/icons/bathroom.svg" alt="bathrooms" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    styles={{
                                        label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                        input: { padding: '10px 12px', height: 44, paddingLeft: 36, fontSize: '14px' },
                                    }}
                                />
                            </div>
                        </div>

                        {/* Contact Person for this Unit */}
                        <div className="">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-[16px] font-bold text-[#1E293B]">Contact Person for this Unit</h3>
                                {/* <button
                                    type="button"
                                    onClick={() => setShowChangeContactModal(true)}
                                    className="flex items-center gap-1.5 text-[#10D1FC] hover:text-[#0EBDE5] transition-colors"
                                >
                                    <IconPencil size={16} />
                                    <span className="text-[14px] font-medium">Change Contact</span>
                                </button> */}
                            </div>
                            <div className="bg-white border border-[#10D1FC] rounded-xl p-4">
                                <div className="flex items-start gap-4">
                                    {/* Profile Picture */}
                                    <div className="relative flex-shrink-0">
                                        <img
                                            src={form.values.contactAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=David"}
                                            alt={form.values.contactName}
                                            className="w-12 h-12 rounded-full object-cover"
                                        />
                                        {form.values.contactVerified && (
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                                                <img src="/icons/verify.svg" alt="verified" className="object-cover w-full h-full" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Contact Info */}
                                    <div className="flex-1">
                                        <div className="mb-2">
                                            <h4 className="text-[14px] font-bold text-[#1E293B] truncate ">{form.values.contactName || "David Sons"}</h4>
                                            <p className="text-[12px] text-[#10D1FC] font-bold truncate">{form.values.contactRole || "Business Owner"}</p>
                                        </div>

                                        {/* Contact Numbers */}
                                        <div className="flex items-center gap-6 mt-3">
                                            {/* Phone */}
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-[#E9FFE9] rounded-full flex items-center justify-center">
                                                    <PiPhoneCallFill className="w-4 h-4 text-[#16A34A]" />
                                                </div>
                                                <div>
                                                    <div className="text-[14px] font-medium text-[#1E293B] truncate max-w-[150px]">{form.values.contactPhone || "+1 (555) 123-4567"}</div>
                                                    <div className="flex items-center gap-1 mt-0.5">
                                                        <svg className="w-3 h-3 text-white bg-[#16A34A] rounded-full p-0.5" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                        <span className="text-[12px] text-green-500 font-medium">Verified</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* WhatsApp */}
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-[#E9FFE9] rounded-full flex items-center justify-center">
                                                    <BsWhatsapp className="w-4 h-4 text-[#16A34A]" />
                                                </div>
                                                <div>
                                                    <div className="text-[14px] font-medium text-[#1E293B] truncate max-w-[150px]">{form.values.contactPhone || "+1 (555) 123-4567"}</div>
                                                    <div className="flex items-center gap-1 mt-0.5">
                                                        <svg className="w-3 h-3 text-white bg-[#16A34A] rounded-full p-0.5" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                        <span className="text-[12px] text-green-500 font-medium">Verified</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Features */}
                        <div className="">

                            <div className="space-y-4">
                                <Checkbox.Group
                                    label="Features"
                                    key={form.key("features")}
                                    {...form.getInputProps("features")}
                                    styles={{
                                        label: {
                                            fontSize: 14,
                                            fontWeight: 600,
                                            color: "black",
                                            marginBottom: 8
                                        }
                                    }}
                                >
                                    <div className="grid grid-cols-2 gap-3 mt-2">
                                        <Checkbox
                                            value="Balcony"
                                            label="Balcony"
                                            styles={{
                                                label: { color: "#475569" }
                                            }}
                                        />
                                        <Checkbox
                                            value="Parking"
                                            label="Parking"
                                            styles={{
                                                label: { color: "#475569" }
                                            }}
                                        />
                                        {/* <Checkbox
                                        value="Storage"
                                        label="Storage"
                                        styles={{
                                            label: { color: "#475569" }
                                        }}
                                    />
                                    <Checkbox
                                        value="Garden"
                                        label="Garden"
                                        styles={{
                                            label: { color: "#475569" }
                                        }}
                                    /> */}
                                    </div>
                                </Checkbox.Group>

                                <Checkbox.Group
                                    label="Air Direction"
                                    required
                                    key={form.key("airDirection")}
                                    {...form.getInputProps("airDirection")}
                                    error={form.errors.airDirection}
                                    styles={{
                                        label: {
                                            fontSize: 14,
                                            fontWeight: 600,
                                            color: "black",
                                            marginBottom: 8
                                        },
                                        error: {
                                            marginTop: 4,
                                            fontSize: 12,
                                            color: '#dc2626'
                                        }
                                    }}
                                >
                                    <div className="grid grid-cols-2 gap-3 mt-2">
                                        <Checkbox
                                            value="North"
                                            label="North"
                                            styles={{
                                                label: { color: "#475569" }
                                            }}
                                        />
                                        <Checkbox
                                            value="South"
                                            label="South"
                                            styles={{
                                                label: { color: "#475569" }
                                            }}
                                        />
                                        <Checkbox
                                            value="East"
                                            label="East"
                                            styles={{
                                                label: { color: "#475569" }
                                            }}
                                        />
                                        <Checkbox
                                            value="West"
                                            label="West"
                                            styles={{
                                                label: { color: "#475569" }
                                            }}
                                        />
                                    </div>
                                </Checkbox.Group>
                            </div>
                        </div>

                        {/* Pricing & Availability */}
                        <div className="">
                            <h3 className="text-md font-bold text-[#334155] mb-3">Pricing & Availability</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="relative">
                                    <TextInput
                                        label="Unit Price"
                                        placeholder={currency === 'USD' ? "e.g., 250000 USD" : "e.g., 250000 ILS"}
                                        required
                                        radius="xl"
                                        error={form.errors.unitPrice}
                                        classNames={classes}
                                        key={form.key("unitPrice")}
                                        value={form.values.unitPrice || ''}
                                        onChange={(event) => {
                                            const inputValue = event.currentTarget.value;
                                            // Remove currency suffix (USD, ILS, $, ₪) to check only numeric value
                                            const numericValue = inputValue.replace(/\s*(USD|ILS|\$|₪)\s*/gi, '').trim();
                                            
                                            // Parse numeric value
                                            const parsedValue = parseFloat(numericValue);
                                            
                                            // Check if numeric value exceeds max (100000000)
                                            if (!isNaN(parsedValue) && parsedValue > 100000000) {
                                                // Cap at 100000000 and re-add currency
                                                form.setFieldValue('unitPrice', `100000000 ${currency}`);
                                                return;
                                            }
                                            
                                            // Check if numeric part exceeds 9 characters (to prevent typing very long numbers)
                                            if (numericValue.length > 9) {
                                                // Truncate to 9 characters and re-add currency
                                                const truncatedNumeric = numericValue.slice(0, 9);
                                                const truncatedParsed = parseFloat(truncatedNumeric);
                                                if (!isNaN(truncatedParsed) && truncatedParsed > 100000000) {
                                                    form.setFieldValue('unitPrice', `100000000 ${currency}`);
                                                } else {
                                                    form.setFieldValue('unitPrice', `${truncatedNumeric} ${currency}`);
                                                }
                                            } else {
                                                // Allow the input, but preserve currency if it was there
                                                // If the value ends with currency, keep it; otherwise add it when user finishes typing
                                                const hasCurrencySuffix = /\s*(USD|ILS)\s*$/i.test(inputValue);
                                                if (hasCurrencySuffix) {
                                                    form.setFieldValue('unitPrice', inputValue);
                                                } else if (numericValue) {
                                                    // If there's a numeric value but no currency, allow it (user might be typing)
                                                    form.setFieldValue('unitPrice', inputValue);
                                                } else {
                                                    form.setFieldValue('unitPrice', inputValue);
                                                }
                                            }
                                        }}
                                        onBlur={(event) => {
                                            // When user leaves the field, ensure currency suffix is present and value doesn't exceed max
                                            const currentValue = form.values.unitPrice || '';
                                            const numericValue = currentValue.replace(/\s*(USD|ILS|\$|₪)\s*/gi, '').trim();
                                            const parsedValue = parseFloat(numericValue);
                                            
                                            if (!isNaN(parsedValue) && parsedValue > 100000000) {
                                                // Cap at 100000000
                                                form.setFieldValue('unitPrice', `100000000 ${currency}`);
                                                return;
                                            }
                                            
                                            if (numericValue && !currentValue.match(/\s*(USD|ILS)\s*$/i)) {
                                                form.setFieldValue('unitPrice', `${numericValue} ${currency}`);
                                            }
                                        }}
                                        leftSection={
                                            <div className="pl-2">
                                                <Menu
                                                    position="bottom-start"
                                                    withArrow
                                                    shadow="md"
                                                    width={120}
                                                    withinPortal
                                                >
                                                    <Menu.Target>
                                                        <button
                                                            type="button"
                                                            className="h-[42px] px-3 bg-[#F1F5F9] rounded-l-full flex items-center justify-center gap-1 cursor-pointer hover:bg-[#E2E8F0] transition-colors focus:outline-none"
                                                        >
                                                            <span className="text-[#475569] font-semibold text-base">
                                                                {currency === 'USD' ? '$' : '₪'}
                                                            </span>
                                                            <span className="text-[#475569] text-[10px]"><IconChevronDown size={11} /></span>
                                                        </button>
                                                    </Menu.Target>
                                                    <Menu.Dropdown>
                                                        <Menu.Item
                                                            onClick={() => {
                                                                setCurrency('USD');
                                                                const currentPrice = form.values.unitPrice;
                                                                if (currentPrice) {
                                                                    const priceWithoutCurrency = currentPrice.replace(/\s*(USD|ILS|\$|₪)\s*/gi, '').trim();
                                                                    form.setFieldValue('unitPrice', `${priceWithoutCurrency} USD`);
                                                                }
                                                            }}
                                                            className={currency === 'USD' ? 'bg-[#EFF6FF]' : ''}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-semibold">$</span>
                                                                <span className="text-sm">USD</span>
                                                            </div>
                                                        </Menu.Item>
                                                        <Menu.Item
                                                            onClick={() => {
                                                                setCurrency('ILS');
                                                                const currentPrice = form.values.unitPrice;
                                                                if (currentPrice) {
                                                                    const priceWithoutCurrency = currentPrice.replace(/\s*(USD|ILS|\$|₪)\s*/gi, '').trim();
                                                                    form.setFieldValue('unitPrice', `${priceWithoutCurrency} ILS`);
                                                                }
                                                            }}
                                                            className={currency === 'ILS' ? 'bg-[#EFF6FF]' : ''}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-semibold">₪</span>
                                                                <span className="text-sm">ILS</span>
                                                            </div>
                                                        </Menu.Item>
                                                    </Menu.Dropdown>
                                                </Menu>
                                            </div>
                                        }
                                        styles={{
                                            label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                            input: { padding: '10px 12px', height: 44, paddingLeft: 55, fontSize: '14px' },
                                        }}
                                    />
                                </div>

                                <Select
                                rightSection={<IoChevronDown size={16} className="text-gray-400" />}            
                                    label="Availability"
                                    required
                                    error={form.errors.availabilityStatus}
                                    data={[
                                        { value: 'Available', label: 'Available' },
                                        { value: 'Pending', label: 'Pending' },
                                        { value: 'Sold', label: 'Sold' },
                                    ]}
                                    radius="xl"
                                    leftSection={
                                        <div className="h-[16px] w-[16px]">
                                            <img src="/icons/availability.svg" alt="availability" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    styles={{
                                        label: { fontWeight: 700, fontSize: "15px", marginBottom: 4, color: '#475569' },
                                        input: { padding: '10px 12px', height: 44, paddingLeft: 36 },
                                    }}
                                    classNames={classes}
                                    key={form.key("availabilityStatus")}
                                    {...getDropdownProps("availabilityStatus")}
                                    {...form.getInputProps("availabilityStatus")}
                                />
                            </div>
                        </div>

                        {/* Upload Sketch */}
                        <div>
                            <h3 className="text-[14px] font-bold text-[#334155] mb-3">Upload Sketch (Optional)</h3>
                            <FileInput
                                placeholder="Choose file"
                                accept="image/*,application/pdf"
                                leftSection={<IconUpload size={16} />}
                                onChange={handleSketchUpload}
                                disabled={isUploading}
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    input: { padding: '10px 12px', height: 44, paddingLeft: 36 },
                                }}
                            />
                            {form.values.sketchUrl && form.values.sketchUrl.trim() !== "" && (
                                <div className="mt-3">
                                    <div className="flex items-center gap-2">
                                        <a
                                            href={form.values.sketchUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-[#10D1FC] hover:underline text-sm flex items-center gap-1 font-medium"
                                        >
                                            <span>✓</span>
                                            View uploaded sketch
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                form.setFieldValue("sketchUrl", "");
                                            }}
                                            className="text-red-600 hover:text-red-700 text-sm font-medium"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                    {/* Show preview if it's an image */}
                                    {form.values.sketchUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) && (
                                        <div className="mt-2">
                                            <img 
                                                src={form.values.sketchUrl} 
                                                alt="Sketch preview" 
                                                className="max-w-full h-auto rounded-lg border border-gray-200"
                                                style={{ maxHeight: '200px' }}
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        </div>
                                    )}
                                    {/* Show PDF indicator if it's a PDF */}
                                    {form.values.sketchUrl.match(/\.pdf$/i) && (
                                        <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                                            <span>📄</span>
                                            <span>PDF Document</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                variant="default"
                                onClick={onClose}
                                disabled={isUploading || disabled}
                                className={classesBtn.buttonBackDraft}
                                styles={{
                                    root: {
                                        border: "1px solid #CBD5E1",
                                        background: "white",
                                        color: "#475569"
                                    }
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isUploading || disabled}
                                styles={{
                                    root: {
                                        border: "1px solid #10D1FC",
                                        background: "#10D1FC",
                                        color: "#fff"
                                    }
                                }}
                                className={classesBtn.buttonNext}
                            >
                                {isEdit ? 'Update Unit' : 'Add Unit'}
                            </Button>
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Change Contact Modal */}
            {/* <Modal
                opened={showChangeContactModal}
                onClose={() => setShowChangeContactModal(false)}
                title="Change Contact Person"
                size="md"
                centered
            >
                <div className="space-y-4">
                    <TextInput
                        label="Contact Name"
                        placeholder="Enter contact name"
                        value={form.values.contactName}
                        onChange={(e) => form.setFieldValue("contactName", e.target.value)}
                        radius="xl"
                    />
                    <TextInput
                        label="Contact Role"
                        placeholder="e.g., Business Owner"
                        value={form.values.contactRole}
                        onChange={(e) => form.setFieldValue("contactRole", e.target.value)}
                        radius="xl"
                    />
                    <TextInput
                        label="Phone Number"
                        placeholder="Enter phone number"
                        value={form.values.contactPhone}
                        onChange={(e) => form.setFieldValue("contactPhone", e.target.value)}
                        radius="xl"
                    />
                    <TextInput
                        label="Email"
                        placeholder="Enter email"
                        value={form.values.contactEmail}
                        onChange={(e) => form.setFieldValue("contactEmail", e.target.value)}
                        radius="xl"
                    />
                    
                 
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-[#475569]">Avatar</label>
                        
                        
                        <div className="flex items-center gap-4">
                            <div className="relative flex-shrink-0">
                                <img
                                    src={form.values.contactAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=David"}
                                    alt="Current avatar"
                                    className="w-16 h-16 rounded-full object-cover border-2 border-[#10D1FC]"
                                    onError={(e) => {
                                        e.target.src = "https://api.dicebear.com/7.x/avataaars/svg?seed=David";
                                    }}
                                />
                                {form.values.contactVerified && (
                                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                                        <img src="/icons/verify.svg" alt="verified" className="object-cover w-full h-full" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-[#64748B] mb-2">Current avatar preview</p>
                            </div>
                        </div>
                        
                      
                        <FileInput
                            placeholder="Upload new avatar image"
                            accept="image/*"
                            leftSection={<IconUpload size={16} />}
                            onChange={handleAvatarUpload}
                            disabled={isUploadingAvatar}
                            classNames={classes}
                            radius="xl"
                            styles={{
                                input: { padding: '10px 12px', height: 44, paddingLeft: 36 },
                            }}
                        />
                        
                       
                        
                    </div>
                    
                    <Checkbox
                        label="Verified Contact"
                        checked={form.values.contactVerified}
                        onChange={(e) => form.setFieldValue("contactVerified", e.target.checked)}
                    />
                    <div className="flex justify-end gap-3 pt-4">
                        <Button
                            variant="default"
                            onClick={() => setShowChangeContactModal(false)}
                            styles={{
                                root: {
                                    border: "1px solid #CBD5E1",
                                    background: "white",
                                    color: "#475569"
                                }
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={() => {
                                // The form values are already updated via the onChange handlers
                                // Just close the modal - the card will automatically reflect the changes
                                setShowChangeContactModal(false);
                            }}
                            styles={{
                                root: {
                                    border: "1px solid #10D1FC",
                                    background: "#10D1FC",
                                    color: "#fff"
                                }
                            }}
                        >
                            Save Contact
                        </Button>
                    </div>
                </div>
            </Modal> */}
        </>
    );
};

export default AddEditUnitModal;