import React, { useRef, useEffect } from 'react';
import { Button } from '@mantine/core';
import { PiMapPinLineLight } from "react-icons/pi";
import { IconArrowLeft, IconCheck, IconDeviceFloppy } from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { useGetProperty, usePublishProperty, useUpdateProperty, useGetPropertyStayTypes } from '../../hooks/useProperties';
import ContactInformation from '../shared/ContactInformation';
import OverviewSection from '../shared/OverviewSection';
import ListingDescription from './ListingDescription';
import RoomAndInterior from './RoomAndInterior';
import WindowView from '../shared/WindowView';
import StayTypesSection from './StayTypesSection';
import classesBtn from '../../styles/Button.module.css';
import { useAuth } from '../../providers/AuthProvider';
import { useListingsStore } from '../../stores/useListingsStore';

const PublishStep = ({ propertyId, onBack, listing, mode, isLoading, setActiveStep }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    
    // Get Zustand store functions for clearing data
    const { resetAllData } = useListingsStore();

    // Get dashboard path based on user role
    const getDashboardPath = () => {
        if (user?.role === 'superadmin') {
            return '/superadmin/listings-projects';
        } else if (user?.role === 'private-owner') {
            return '/private-owner/dashboard';
        } else if (user?.role === 'developer') {
            return '/developer/dashboard';
        }
        return '/agent/dashboard'; // Default to agent
    };
    const queryClient = useQueryClient();
    const { mutate: publishProperty, isPending: publishing } = usePublishProperty();
    const { mutate: updateProperty, isPending: updating } = useUpdateProperty();
    const { data: stayTypes = [], isLoading: isLoadingStayTypes } = useGetPropertyStayTypes(propertyId);
    const initialValuesRef = useRef(null);

    const form = useForm({
        initialValues: {
            contactNumber: listing?.contactNumber || listing?.owner?.phoneNumber || '',
            email: listing?.email || listing?.owner?.email || '',
            whatsappNumber: listing?.whatsappNumber || listing?.owner?.whatsapp || '',
            whatsappEnabled: true,
        },
        validate: {
            contactNumber: (value) => {
                if (!value) return 'Phone number is required';
                if (value.length < 10) return 'Please enter a valid phone number';
                return null;
            },
            email: (value) => {
                if (!value) return 'Email is required';
                if (!/^\S+@\S+\.\S+$/.test(value)) return 'Invalid email format';
                return null;
            },
            whatsappNumber: (value, values) => {
                if (values.whatsappEnabled && !value) return 'WhatsApp number is required when enabled';
                if (values.whatsappEnabled && value.length < 10) return 'Please enter a valid WhatsApp number';
                return null;
            },
        },
    });

    // Set initial values reference when listing data loads
    useEffect(() => {
        if (listing && !initialValuesRef.current) {
            const values = {
                contactNumber: listing?.contactNumber || listing?.owner?.phoneNumber || '',
                email: listing?.email || listing?.owner?.email || '',
                whatsappNumber: listing?.whatsappNumber || listing?.owner?.whatsapp || '',
                whatsappEnabled: true,
            };
            form.setValues(values);
            initialValuesRef.current = values;
        }
    }, [listing]);

    // Check if form values have changed from initial values
    const hasChanges = () => {
        if (!initialValuesRef.current) return false;
        const currentValues = {
            contactNumber: form.values.contactNumber,
            email: form.values.email,
            whatsappNumber: form.values.whatsappNumber,
        };
        const initialValues = {
            contactNumber: initialValuesRef.current.contactNumber,
            email: initialValuesRef.current.email,
            whatsappNumber: initialValuesRef.current.whatsappNumber,
        };
        return JSON.stringify(currentValues) !== JSON.stringify(initialValues);
    };

    const handleSubmit = (isDraft) => {
        const validation = form.validate();
        if (Object.keys(validation.errors).length > 0) {
            return;
        }

        const values = form.values;

        // First, update contact information if changed
        if (hasChanges()) {
            updateProperty(
                {
                    id: propertyId,
                    data: {
                        contactNumber: values.contactNumber,
                        email: values.email,
                        whatsappNumber: values.whatsappNumber,
                    },
                },
                {
                    onSuccess: () => {
                        handlePublishOrDraft(isDraft, values);
                    },
                    onError: (error) => {
                        notifications.show({
                            title: 'Error',
                            message: error.response?.data?.message || 'Failed to update contact information',
                            color: 'red',
                        });
                    },
                }
            );
        } else {
            // If no changes in contact info, directly publish/draft
            handlePublishOrDraft(isDraft, values);
        }
    };

    // Function to clear all localStorage data for the property
    const clearPropertyLocalStorage = (id) => {
        if (!id) return;
        
        // Clear all step-specific localStorage keys
        const localStorageKeys = [
            `property-${id}-location`,
            `property-${id}-overview`,
            `property-${id}-view`,
            `property-${id}-rooms`,
            `property-${id}-building`,
            `property-${id}-stayTypes`,
            `property-${id}-documents`,
            // Also clear temp keys
            'property-temp-location',
            'property-temp-overview',
            'property-temp-view',
            'property-temp-rooms',
            'property-temp-building',
            'property-temp-stayTypes',
            'property-temp-documents',
        ];
        
        localStorageKeys.forEach(key => {
            localStorage.removeItem(key);
        });
    };

    const handlePublishOrDraft = (isDraft, values) => {
        const publishData = {
            contactNumber: values.contactNumber,
            email: values.email,
            whatsappNumber: values.whatsappNumber,
            draft: isDraft, // Send draft flag to backend
        };

        publishProperty(
            {
                id: propertyId,
                data: publishData,
            },
            {
                onSuccess: (data) => {
                    notifications.show({
                        title: 'Success',
                        message: isDraft
                            ? 'Property saved as draft successfully'
                            : 'Property published successfully',
                        color: 'green',
                    });

                    initialValuesRef.current = {
                        contactNumber: values.contactNumber,
                        email: values.email,
                        whatsappNumber: values.whatsappNumber,
                        whatsappEnabled: values.whatsappEnabled,
                    };

                    // Only clear data if listing is published (not draft)
                    if (!isDraft) {
                        // Clear all localStorage data for this property
                        clearPropertyLocalStorage(propertyId);
                        
                        // Clear Zustand store data completely
                        resetAllData();
                    }

                    // Invalidate queries
                    queryClient.invalidateQueries({ queryKey: ['property', propertyId] });
                    queryClient.invalidateQueries({ queryKey: ['properties'] });
                    
                    // Navigate to dashboard
                    navigate(getDashboardPath());
                },
                onError: (error) => {
                    notifications.show({
                        title: 'Error',
                        message: error.response?.data?.message ||
                            (isDraft ? 'Failed to save as draft' : 'Failed to publish property'),
                        color: 'red',
                    });
                },
            }
        );
    };

    const handlePublish = () => handleSubmit(false);
    const handleSaveAsDraft = () => handleSubmit(true);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="flex flex-col items-center">
                    <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
                    <div className="text-lg text-gray-600">Loading Overview...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full mx-auto mt-3">
            <form onSubmit={(e) => { e.preventDefault(); handlePublish(); }}>
                {/* Header */}
                <div className="flex items-start gap-4 bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4 mb-3">
                    <img
                        src={listing?.images?.[0]?.url || '/placeholder-image.png'}
                        alt="Property"
                        className="w-[80px] h-[80px] rounded-full object-cover"
                    />
                    <div>
                        <h2 className="text-[22px] font-bold text-[#334155] mb-1">
                            {listing?.propertyName || 'Beautiful Family House'}
                        </h2>
                        <div className="flex items-center gap-1">
                            <PiMapPinLineLight className="size-4 text-[#FF3B30]" />
                            <span className="text-[#64748B] font-[400] text-[15px]">
                                {(() => {
                                    if (!listing) return '';
                                    const addressParts = [];
                                    if (listing?.streetAddress && listing.streetAddress.trim()) {
                                        addressParts.push(listing.streetAddress.trim());
                                    }
                                    if (listing?.streetNumber && listing.streetNumber.trim()) {
                                        addressParts.push(listing.streetNumber.trim());
                                    }
                                    if (listing?.city && listing.city.trim()) {
                                        addressParts.push(listing.city.trim());
                                    }
                                    if (listing?.country && listing.country.trim()) {
                                        addressParts.push(listing.country.trim());
                                    }
                                    return addressParts.join(', ');
                                })()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Contact Information Section */}
                <ContactInformation form={form} listing={listing} />

                {/* Overview Section */}
                <OverviewSection
                    title={"Overview"}
                    numberOfRooms={listing?.numberOfRooms}
                    numberOfBathrooms={listing?.numberOfBathrooms}
                    propertySize={listing?.propertySize}
                    floorNumber={listing?.floorNumber}
                    yearOfConstruction={listing?.buildings?.[0]?.yearOfConstruction}
                    images={listing?.images?.map(img => img.url) ?? []}
                    setActiveStep={setActiveStep}
                    showfeatures={true}
                />

                <ListingDescription
                    setActiveStep={setActiveStep}
                    amenities={listing?.amenities}
                    description={listing?.shortDescription}
                />

                <RoomAndInterior
                    rooms={listing?.rooms}
                    setActiveStep={setActiveStep}
                />

                <WindowView
                    views={listing?.propertyViews}
                    setActiveStep={setActiveStep}
                />

                <div className='mt-3'>
                    <OverviewSection
                        title={"Building"}
                        showAmenities
                        amenities={listing?.buildings?.[0]?.propertyAmenities}
                        images={listing?.buildings?.[0]?.buildingPhotos}
                        setActiveStep={setActiveStep}
                        showfeatures={false}
                    />
                </div>

                <StayTypesSection
                    stayType={stayTypes || listing?.stayType || []}
                    setActiveStep={setActiveStep}
                />

                {/* Action Buttons */}
                <div className="flex items-center justify-between mt-8 border-gray-200">
                    <Button
                        styles={{
                            root: {
                                border: "1px solid #CBD5E1",
                                background: "white",
                                color: "#475569"
                            }
                        }}
                        className={classesBtn.buttonBackDraft}
                        leftSection={<IconArrowLeft size={16} />}
                        onClick={onBack}
                        disabled={publishing || updating}
                    >
                        Back
                    </Button>

                    <div className="flex gap-3">
                        <Button
                            styles={{
                                root: {
                                    border: "1px solid #CBD5E1",
                                    background: "white",
                                    color: "#475569"
                                }
                            }}
                            className={classesBtn.buttonBackDraft}
                            leftSection={<IconDeviceFloppy size={16} />}
                            onClick={handleSaveAsDraft}
                            disabled={publishing || updating}
                        // disabled={isButtonDisabled}
                        >
                            Save
                        </Button>

                        <Button
                            type="submit"
                            styles={{
                                root: {
                                    border: "1px solid #10D1FC",
                                    background: "#10D1FC",
                                    color: "#fff"
                                }
                            }}
                            className={classesBtn.buttonNext}
                            disabled={publishing || updating}
                        // disabled={isPublishDisabled}
                        >
                            Submit
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
};


export default PublishStep;