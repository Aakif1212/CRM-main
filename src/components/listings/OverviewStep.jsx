import { useState, useEffect, useRef } from "react";
import { TextInput, Textarea, NumberInput, Select, Button, Grid, Switch, Collapse, Checkbox, Modal } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useNavigate } from "react-router-dom";
import MediaGallery from "../shared/MediaGallery";
import AmenitiesSelector from "./AmenitiesSelector";
import { useUpdateProperty } from '../../hooks/useProperties';
import classes from "../../styles/Demo.module.css";
import classesBtn from '../../styles/Button.module.css';
import { IconArrowLeft, IconArrowRight, IconDeviceFloppy, IconPlus, IconX } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import MediaBank from "../shared/MediaBank";
import { useAuth } from '../../providers/AuthProvider';
import { enhancePropertyDescription } from "../../utils/aiEnhancement";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import { useListingsStore } from '../../stores/useListingsStore';

const OverviewStep = ({ propertyId, onNext, onBack, listing, mode, activeStep = 0 }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isEnhancing, setIsEnhancing] = useState(false);
    const [showReloadModal, setShowReloadModal] = useState(false);
    const [isRTL, setIsRTL] = useState(document.documentElement.dir === "rtl");


    useEffect(() => {
        const observer = new MutationObserver(() => {
            setIsRTL(document.documentElement.dir === "rtl");
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
        return () => observer.disconnect();
    }, []);

    // Use store propertyId as fallback if prop is null
    const effectivePropertyId = propertyId || current_propertyId;

    /* ================= ZUSTAND ================= */
    const {
        media_gallery_images,
        setMedia_gallery_images,
        resetMediaGalleryData,
        // Overview data from Zustand
        overview_propertyName,
        overview_propertyType,
        overview_numberOfRooms,
        overview_numberOfBathrooms,
        overview_propertySizeValue,
        overview_propertySizeUnit,
        overview_floorNumber,
        overview_houseCondition,
        overview_shortDescription,
        overview_amenities,
        overview_images,
        overview_hasPrivateParking,
        overview_privateParkingQuantity,
        overview_hasGarden,
        overview_gardenSizeValue,
        overview_gardenSizeUnit,
        overview_hasBalcony,
        overview_balconyDav,
        setOverviewData,
        getOverviewData,
        resetOverviewData,
        current_propertyId,
    } = useListingsStore();
    const hasCheckedForSavedData = useRef(false);
    const hasHydrated = useRef(false);
    const isRestoringRef = useRef(false);
    const notificationShownRef = useRef(false);

    // Reset hydration flag on mount to allow re-hydration when navigating back
    useEffect(() => {
        // Reset on mount to allow re-hydration
        hasHydrated.current = false;
        isRestoringRef.current = false;
        notificationShownRef.current = false;
    }, []);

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
    const updateProperty = useUpdateProperty();
    const initialValuesRef = useRef(null);
    const loadedListingIdRef = useRef(null);

    /* ================= LOCALSTORAGE KEY ================= */
    const LOCALSTORAGE_KEY = effectivePropertyId ? `property-${effectivePropertyId}-overview` : 'property-temp-overview';

    const [mediaDrawerOpened, setMediaDrawerOpened] = useState(false);
    const [selectedMasterDirection, setSelectedMasterDirection] = useState(null);
    const [masterDraggedIndex, setMasterDraggedIndex] = useState(null);
    const [masterDragOverIndex, setMasterDragOverIndex] = useState(null);
    const [hasFormErrors, setHasFormErrors] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    // Hook to close dropdowns on scroll - returns a function to get props for each dropdown
    const getDropdownProps = useCloseDropdownOnScroll();

    const directions = ["North", "East", "South", "West"];
    const viewOptions = [
        "Sea view",
        "City view/Skyline",
        "Blocked",
        "Park/Green view",
        "Mountain view",
        "Desert view",
        "Street view",
        "Other",
    ];

    const viewIcons = {
        "Sea view": "/icons/sea.svg",
        "City view/Skyline": "/icons/city.svg",
        "Blocked": "/icons/mountain.svg",
        "Park/Green view": "/icons/park.svg",
        "Mountain view": "/icons/mountain.svg",
        "Desert view": "/icons/mountain.svg",
        "Street view": "/icons/street.svg",
        "Other": "/icons/other.svg",
    };

    const propertyTypes = ["Apartment", "House", "Room", "Studio", "Villa", "Townhouse", "Penthouse", "Building"];
    const houseConditions = ["New", "Excellent", "Good", "Fair", "Needs Renovation"];

    const form = useForm({
        mode: "controlled",
        initialValues: {
            propertyName: "",
            propertyType: "",
            numberOfRooms: 0,
            numberOfBathrooms: 0,
            propertySizeValue: 0,
            propertySizeUnit: "sqm",
            floorNumber: 0,
            houseCondition: "",
            shortDescription: "",
            amenities: [],
            images: [],
            hasPrivateParking: false,
            privateParkingQuantity: 0,
            hasGarden: false,
            gardenSizeValue: 0,
            gardenSizeUnit: "sqm",
            hasBalcony: false,
            balconyDav: [],
        },
        validate: {
            propertyName: (value) => {
                if (!value.trim()) return "Property name is required";
                if (value.length < 3) return "Property name must be at least 3 characters";
                if (value.length > 100) return "Property name must be less than 100 characters";
                return null;
            },
            propertyType: (value) => (!value ? "Property type is required" : null),
            numberOfRooms: (value) => {
                if (value < 1 || value > 50) return "Number of rooms must be between 1 and 50";
                return null;
            },
            numberOfBathrooms: (value) => {
                if (value < 1 || value > 20) return "Number of bathrooms must be between 1 and 20";
                return null;
            },
            propertySizeValue: (value) => {
                if (value <= 1 || value > 100000) return "Property size must be between 1 and 100,000";
                return null;
            },
            propertySizeUnit: (value) => (!["sqm", "sqft"].includes(value) ? "Invalid unit" : null),
            floorNumber: (value) => {
                if (value < -10 || value > 200) return "Floor number must be between -10 and 200";
                return null;
            },
            houseCondition: (value) => (!value ? "House condition is required" : null),
            shortDescription: (value) => {
                if (!value || !value.trim()) return "Description is required";
                if (value.length > 1000) return "Description cannot exceed 500 characters";
                return null;
            },
            amenities: (value) => {
                if (value.length < 1) return "At least one amenity is required";
                return null;
            },
            images: (value) => {
                if (!value || value.length < 5) return "At least 5 images are required";
                if (value.length > 20) return "Maximum 20 images allowed";
                const coverImages = value.filter((img) => img.isCover);
                if (coverImages.length !== 1) return "Exactly one image must be marked as cover";
                return null;
            },
            privateParkingQuantity: (value, values) => {
                if (values.hasPrivateParking && (value < 1 || !Number.isInteger(value))) return "Enter a valid quantity (at least 1)";
                return null;
            },
            gardenSizeValue: (value, values) => {
                if (values.hasGarden && (value <= 0 || value > 100000)) return "Garden size must be between 1 and 100,000";
                return null;
            },
            gardenSizeUnit: (value, values) => {
                if (values.hasGarden && !["sqm", "sqft"].includes(value)) return "Invalid unit";
                return null;
            },
            balconyDav: (value, values) => {
                if (!values.hasBalcony) return null;
                if (!Array.isArray(value) || value.length === 0) return "At least one direction with its view and image is required";
                for (let i = 0; i < value.length; i++) {
                    const view = value[i];
                    if (!view.directions || view.directions.length === 0) {
                        return `Balcony View ${i + 1}: At least one direction is required`;
                    }
                    if (!view.viewTypes || view.viewTypes.length === 0) {
                        return `Balcony View ${i + 1}: At least one view type is required`;
                    }
                    if (!view.windowViewImages || view.windowViewImages.length === 0) {
                        return `Balcony View ${i + 1}: At least one image is required`;
                    }
                }
                return null;
            },
        },
    });

    /* ================= CHECK FOR SAVED DATA ON PAGE LOAD ================= */
    useEffect(() => {
        if (hasCheckedForSavedData.current) return;

        // Check if Zustand store has data in localStorage
        const zustandStoreKey = "user-listings-store";
        const zustandStoreData = localStorage.getItem(zustandStoreKey);

        if (zustandStoreData) {
            try {
                const parsed = JSON.parse(zustandStoreData);
                const state = parsed.state || parsed || {};

                // Check if there's meaningful overview data in Zustand store
                const hasOverviewData =
                    (state.overview_propertyName && String(state.overview_propertyName).trim() !== "") ||
                    (state.overview_propertyType && String(state.overview_propertyType).trim() !== "") ||
                    (state.overview_shortDescription && String(state.overview_shortDescription).trim() !== "") ||
                    (Array.isArray(state.overview_images) && state.overview_images.length > 0) ||
                    (Array.isArray(state.overview_amenities) && state.overview_amenities.length > 0);

                if (hasOverviewData) {
                    setShowReloadModal(true);
                }
            } catch (error) {
                console.error("Error parsing Zustand store data:", error);
            }
        }

        hasCheckedForSavedData.current = true;
    }, []);

    /* ================= RESTORE FROM ZUSTAND ON MOUNT/NAVIGATION ================= */
    useEffect(() => {
        // Prevent multiple restore attempts
        if (isRestoringRef.current || hasHydrated.current) return;

        // Reset hydration flag on mount to allow re-hydration when navigating back
        if (hasHydrated.current && !overview_propertyName && !overview_propertyType) {
            hasHydrated.current = false;
        }

        // Check if Zustand has overview data
        if (overview_propertyName || overview_propertyType || overview_shortDescription ||
            (Array.isArray(overview_images) && overview_images.length > 0) ||
            (Array.isArray(overview_amenities) && overview_amenities.length > 0)) {

            const restoredValues = {
                propertyName: overview_propertyName || "",
                propertyType: overview_propertyType || "",
                numberOfRooms: overview_numberOfRooms || 0,
                numberOfBathrooms: overview_numberOfBathrooms || 0,
                propertySizeValue: overview_propertySizeValue || 0,
                propertySizeUnit: overview_propertySizeUnit || "sqm",
                floorNumber: overview_floorNumber || 0,
                houseCondition: overview_houseCondition || "",
                shortDescription: overview_shortDescription || "",
                amenities: Array.isArray(overview_amenities) ? overview_amenities : [],
                images: Array.isArray(overview_images) ? overview_images : [],
                hasPrivateParking: overview_hasPrivateParking || false,
                privateParkingQuantity: overview_privateParkingQuantity || 0,
                hasGarden: overview_hasGarden || false,
                gardenSizeValue: overview_gardenSizeValue || 0,
                gardenSizeUnit: overview_gardenSizeUnit || "sqm",
                hasBalcony: overview_hasBalcony || false,
                balconyDav: Array.isArray(overview_balconyDav) ? overview_balconyDav : [],
            };

            // Only restore if there's actual data
            const hasData =
                restoredValues.propertyName.trim() !== "" ||
                restoredValues.propertyType.trim() !== "" ||
                restoredValues.shortDescription.trim() !== "" ||
                restoredValues.images.length > 0 ||
                restoredValues.amenities.length > 0;

            if (hasData) {
                isRestoringRef.current = true;

                setTimeout(() => {
                    form.setValues(restoredValues);
                    initialValuesRef.current = restoredValues;

                    // Show notification only once
                    if (!notificationShownRef.current) {
                        notifications.show({
                            title: 'Data Restored',
                            message: 'Your overview data has been restored from saved cache.',
                            color: 'blue',
                            autoClose: 3000,
                        });
                        notificationShownRef.current = true;
                    }

                    hasHydrated.current = true;
                    isRestoringRef.current = false;
                }, 0);
            }
        } else {
            // If Zustand is empty, also check localStorage directly as fallback
            const zustandStoreKey = "user-listings-store";
            const zustandStoreData = localStorage.getItem(zustandStoreKey);

            if (zustandStoreData) {
                try {
                    const parsed = JSON.parse(zustandStoreData);
                    const state = parsed.state || parsed || {};

                    if (state.overview_propertyName || state.overview_propertyType || state.overview_shortDescription ||
                        (Array.isArray(state.overview_images) && state.overview_images.length > 0) ||
                        (Array.isArray(state.overview_amenities) && state.overview_amenities.length > 0)) {

                        const restoredValues = {
                            propertyName: state.overview_propertyName || "",
                            propertyType: state.overview_propertyType || "",
                            numberOfRooms: state.overview_numberOfRooms || 0,
                            numberOfBathrooms: state.overview_numberOfBathrooms || 0,
                            propertySizeValue: state.overview_propertySizeValue || 0,
                            propertySizeUnit: state.overview_propertySizeUnit || "sqm",
                            floorNumber: state.overview_floorNumber || 0,
                            houseCondition: state.overview_houseCondition || "",
                            shortDescription: state.overview_shortDescription || "",
                            amenities: Array.isArray(state.overview_amenities) ? state.overview_amenities : [],
                            images: Array.isArray(state.overview_images) ? state.overview_images : [],
                            hasPrivateParking: state.overview_hasPrivateParking || false,
                            privateParkingQuantity: state.overview_privateParkingQuantity || 0,
                            hasGarden: state.overview_hasGarden || false,
                            gardenSizeValue: state.overview_gardenSizeValue || 0,
                            gardenSizeUnit: state.overview_gardenSizeUnit || "sqm",
                            hasBalcony: state.overview_hasBalcony || false,
                            balconyDav: Array.isArray(state.overview_balconyDav) ? state.overview_balconyDav : [],
                        };

                        const hasData =
                            restoredValues.propertyName.trim() !== "" ||
                            restoredValues.propertyType.trim() !== "" ||
                            restoredValues.shortDescription.trim() !== "" ||
                            restoredValues.images.length > 0 ||
                            restoredValues.amenities.length > 0;

                        if (hasData) {
                            isRestoringRef.current = true;

                            setTimeout(() => {
                                form.setValues(restoredValues);
                                initialValuesRef.current = restoredValues;

                                // Sync back to Zustand store
                                setOverviewData(restoredValues);

                                // Show notification only once
                                if (!notificationShownRef.current) {
                                    notifications.show({
                                        title: 'Data Restored',
                                        message: 'Your overview data has been restored from saved cache.',
                                        color: 'blue',
                                        autoClose: 3000,
                                    });
                                    notificationShownRef.current = true;
                                }

                                hasHydrated.current = true;
                                isRestoringRef.current = false;
                            }, 0);
                        }
                    }
                } catch (error) {
                    console.error("Error parsing Zustand store data for restore:", error);
                }
            }
        }
    }, [
        overview_propertyName,
        overview_propertyType,
        overview_numberOfRooms,
        overview_numberOfBathrooms,
        overview_propertySizeValue,
        overview_propertySizeUnit,
        overview_floorNumber,
        overview_houseCondition,
        overview_shortDescription,
        overview_amenities,
        overview_images,
        overview_hasPrivateParking,
        overview_privateParkingQuantity,
        overview_hasGarden,
        overview_gardenSizeValue,
        overview_gardenSizeUnit,
        overview_hasBalcony,
        overview_balconyDav,
        setOverviewData,
    ]);

    /* ================= HYDRATE FROM LISTING ================= */
    useEffect(() => {
        // Priority: 1. Listing data, 2. Zustand (already handled above), 3. LocalStorage
        if (hasHydrated.current || isRestoringRef.current) return;

        if (listing && listing.id) {
            // Only update form if listing ID changed (different property) or if it's the first load
            const isFirstLoad = loadedListingIdRef.current === null;
            const listingIdChanged = loadedListingIdRef.current !== listing.id;

            // Only set values on initial load or if listing ID changed (different property)
            if (isFirstLoad || listingIdChanged) {
                // Parse propertySize
                let propertySizeValue = 0;
                let propertySizeUnit = 'sqm';
                if (listing.propertySize) {
                    const match = listing.propertySize.match(/^(\d+(?:\.\d+)?)\s*(sqm|sqft)$/i);
                    if (match) {
                        propertySizeValue = parseFloat(match[1]);
                        propertySizeUnit = match[2].toLowerCase();
                    }
                }

                // Parse gardenSize
                let gardenSizeValue = 0;
                let gardenSizeUnit = 'sqm';
                if (listing.gardenSize) {
                    const match = listing.gardenSize.match(/^(\d+(?:\.\d+)?)\s*(sqm|sqft)$/i);
                    if (match) {
                        gardenSizeValue = parseFloat(match[1]);
                        gardenSizeUnit = match[2].toLowerCase();
                    }
                }

                const values = {
                    propertyName: listing.propertyName || '',
                    propertyType: listing.propertyType || '',
                    numberOfRooms: listing.numberOfRooms || 0,
                    numberOfBathrooms: listing.numberOfBathrooms || 0,
                    propertySizeValue: propertySizeValue,
                    propertySizeUnit: propertySizeUnit,
                    floorNumber: listing.floorNumber || 0,
                    houseCondition: listing.houseCondition || '',
                    shortDescription: listing.shortDescription || '',
                    amenities: listing.amenities || [],
                    images: listing.images || [],
                    hasPrivateParking: listing.hasPrivateParking || false,
                    privateParkingQuantity: listing.privateParkingQuantity || 0,
                    hasGarden: listing.hasGarden || false,
                    gardenSizeValue: gardenSizeValue,
                    gardenSizeUnit: gardenSizeUnit,
                    hasBalcony: listing.hasBalcony || false,
                    balconyDav: listing.balconyDetails || []
                };

                isRestoringRef.current = true;

                setTimeout(() => {
                    form.setValues(values);
                    initialValuesRef.current = values;
                    loadedListingIdRef.current = listing.id;

                    // Sync to Zustand
                    setOverviewData(values);

                    hasHydrated.current = true;
                    isRestoringRef.current = false;
                }, 0);
            }
            // If listing ID hasn't changed, don't update form values - preserve user's current work
        }
    }, [listing?.id, setOverviewData]); // Only depend on listing.id, not the entire listing object

    /* ================= SYNC FORM → ZUSTAND + LOCALSTORAGE ================= */
    useEffect(() => {
        // Only sync if form has been hydrated to prevent overwriting Zustand data on initial load
        // Also skip if we're currently restoring data
        if (!hasHydrated.current || isRestoringRef.current) return;

        // Only sync if there's actual data to prevent overwriting with empty values
        const hasFormData =
            form.values.propertyName?.trim() ||
            form.values.propertyType?.trim() ||
            form.values.shortDescription?.trim() ||
            (Array.isArray(form.values.images) && form.values.images.length > 0) ||
            (Array.isArray(form.values.amenities) && form.values.amenities.length > 0);

        if (!hasFormData) return;

        // Sync to Zustand store
        setOverviewData({
            propertyName: form.values.propertyName || "",
            propertyType: form.values.propertyType || "",
            numberOfRooms: form.values.numberOfRooms || 0,
            numberOfBathrooms: form.values.numberOfBathrooms || 0,
            propertySizeValue: form.values.propertySizeValue || 0,
            propertySizeUnit: form.values.propertySizeUnit || "sqm",
            floorNumber: form.values.floorNumber || 0,
            houseCondition: form.values.houseCondition || "",
            shortDescription: form.values.shortDescription || "",
            amenities: Array.isArray(form.values.amenities) ? form.values.amenities : [],
            images: Array.isArray(form.values.images) ? form.values.images : [],
            hasPrivateParking: form.values.hasPrivateParking || false,
            privateParkingQuantity: form.values.privateParkingQuantity || 0,
            hasGarden: form.values.hasGarden || false,
            gardenSizeValue: form.values.gardenSizeValue || 0,
            gardenSizeUnit: form.values.gardenSizeUnit || "sqm",
            hasBalcony: form.values.hasBalcony || false,
            balconyDav: Array.isArray(form.values.balconyDav) ? form.values.balconyDav : [],
        });

        // Save to localStorage as backup
        localStorage.setItem(
            LOCALSTORAGE_KEY,
            JSON.stringify({ values: form.values })
        );

        // Track unsaved changes
        setHasUnsavedChanges(true);
    }, [form.values, setOverviewData]);

    useEffect(() => {
        if (form.getValues().hasBalcony && form.getValues().balconyDav.length > 0 && !selectedMasterDirection) {
            setSelectedMasterDirection(form.getValues().balconyDav[0].directions[0]);
        } else if (!form.getValues().hasBalcony) {
            setSelectedMasterDirection(null);
        }
    }, [form.getValues().hasBalcony, form.getValues().balconyDav]);

    // Validate form on value changes and update error state
    useEffect(() => {
        if (hasFormErrors) {
            const validation = form.validate();
            if (!validation.hasErrors) {
                setHasFormErrors(false);
            }
        }
    }, [form.values]);

    const hasChanges = () => {
        if (!initialValuesRef.current) return true;
        return JSON.stringify(form.values) !== JSON.stringify(initialValuesRef.current);
    };

    const handleImageSelect = (selectedImages) => {
        const currentImages = form.getValues().images;
        const remainingSlots = 20 - currentImages.length;

        if (remainingSlots <= 0) {
            notifications.show({
                title: 'Maximum Images Reached',
                message: 'You can only add 20 images maximum. Remove some images first.',
                color: 'orange',
            });
            return;
        }

        const isVideo = (url = "") => typeof url === "string" && /\.(mp4|webm|ogg)$/i.test(url);

        const imagesToAdd = selectedImages.slice(0, remainingSlots);

        // Find the first non-video image to set as cover (if no existing images)
        const firstNonVideoIndex = imagesToAdd.findIndex(media => !isVideo(media.fileUrl));

        const newImages = imagesToAdd.map((media, index) => ({
            url: media.fileUrl,
            // Only set as cover if: no existing images, this is the first non-video image, and it's not a video
            isCover: currentImages.length === 0 && firstNonVideoIndex !== -1 && index === firstNonVideoIndex && !isVideo(media.fileUrl),
            mediaId: media.id
        }));

        form.setFieldValue("images", [...currentImages, ...newImages]);

        if (imagesToAdd.length < selectedImages.length) {
            notifications.show({
                title: 'Some Images Skipped',
                message: `Added ${imagesToAdd.length} image(s). ${selectedImages.length - imagesToAdd.length} skipped (maximum 20 allowed)`,
                color: 'yellow',
            });
        }
    };

    const getCurrentMasterView = () => {
        if (!selectedMasterDirection) return { directions: [], viewTypes: [], windowViewImages: [], otherViewText: "" };
        const view = form.getValues().balconyDav.find((v) => v.directions.includes(selectedMasterDirection)) || { directions: [selectedMasterDirection], viewTypes: [], windowViewImages: [], otherViewText: "" };
        return {
            directions: Array.isArray(view.directions) ? view.directions : [selectedMasterDirection],
            viewTypes: Array.isArray(view.viewTypes) ? view.viewTypes : [],
            windowViewImages: Array.isArray(view.windowViewImages) ? view.windowViewImages : [],
            otherViewText: view.otherViewText || "",
        };
    };

    const updateCurrentMasterView = (updatedView) => {
        if (!selectedMasterDirection) return;
        const currentDav = form.getValues().balconyDav || [];
        const viewIndex = currentDav.findIndex((v) => v.directions.includes(selectedMasterDirection));
        if (viewIndex !== -1) {
            form.setFieldValue(`balconyDav.${viewIndex}`, updatedView);
        } else {
            form.setFieldValue('balconyDav', [...currentDav, updatedView]);
        }
    };

    const handleMasterDirectionToggle = (direction) => {
        let currentDav = form.getValues().balconyDav || [];
        const viewIndex = currentDav.findIndex((v) => v.directions.includes(direction));
        if (viewIndex !== -1) {
            currentDav = currentDav.filter((_, idx) => idx !== viewIndex);
            form.setFieldValue('balconyDav', currentDav);
            if (selectedMasterDirection === direction) {
                const remaining = directions.find((d) => currentDav.some((v) => v.directions.includes(d))) || null;
                setSelectedMasterDirection(remaining);
            }
        } else {
            if (currentDav.some((v) => v.directions.includes(direction))) {
                notifications.show({
                    title: "Error",
                    message: `Direction ${direction} is already selected`,
                    color: "red",
                });
                return;
            }
            const newView = { directions: [direction], viewTypes: [], windowViewImages: [] };
            currentDav = [...currentDav, newView];
            form.setFieldValue('balconyDav', currentDav);
            setSelectedMasterDirection(direction);
        }
    };

    const handleSelectMasterDirection = (direction) => {
        if (form.getValues().balconyDav.some((v) => v.directions.includes(direction))) {
            setSelectedMasterDirection(direction);
        }
    };

    const handleMasterViewToggle = (viewType) => {
        if (!selectedMasterDirection) return;
        const currentView = getCurrentMasterView();
        const updatedViewTypes = currentView.viewTypes.includes(viewType)
            ? currentView.viewTypes.filter((v) => v !== viewType)
            : [...currentView.viewTypes, viewType];
        updateCurrentMasterView({
            ...currentView,
            viewTypes: updatedViewTypes,
            // Clear otherViewText when "Other" is unchecked
            otherViewText: viewType === "Other" && !updatedViewTypes.includes("Other") ? "" : currentView.otherViewText,
        });
    };

    const handleMasterRemoveImage = (index) => {
        const currentView = getCurrentMasterView();
        const updatedImages = currentView.windowViewImages.filter((_, idx) => idx !== index);
        updateCurrentMasterView({
            ...currentView,
            windowViewImages: updatedImages,
        });
    };

    const handleMasterDragStart = (e, index) => {
        setMasterDraggedIndex(index);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleMasterDragOver = (e, index) => {
        e.preventDefault();
        setMasterDragOverIndex(index);
    };

    const handleMasterDragLeave = () => {
        setMasterDragOverIndex(null);
    };

    const handleMasterDrop = (e, dropIndex) => {
        e.preventDefault();
        const currentView = getCurrentMasterView();
        let updatedImages = [...currentView.windowViewImages];
        const mediaString = e.dataTransfer.getData("mediaItem");
        if (mediaString) {
            try {
                const media = JSON.parse(mediaString);
                updatedImages.splice(dropIndex, 0, media.fileUrl);
                // notifications.show({
                //     title: "Image Added",
                //     message: "Added image to balcony view",
                //     color: "green",
                // });
            } catch (error) {
                console.error("Error parsing dragged media:", error);
            }
        } else if (masterDraggedIndex !== null && masterDraggedIndex !== dropIndex) {
            const [dragged] = updatedImages.splice(masterDraggedIndex, 1);
            updatedImages.splice(dropIndex, 0, dragged);
        }
        updateCurrentMasterView({ ...currentView, windowViewImages: updatedImages });
        setMasterDraggedIndex(null);
        setMasterDragOverIndex(null);
    };

    const handleMasterDragEnd = () => {
        setMasterDraggedIndex(null);
        setMasterDragOverIndex(null);
    };

    const handleKeepData = () => {
        // Do nothing, keep Zustand + localStorage
        setShowReloadModal(false);
    };

    const handleDiscardData = () => {
        // Clear Zustand overview data
        resetOverviewData();

        // Remove component's localStorage
        localStorage.removeItem(LOCALSTORAGE_KEY);

        // Clear Zustand store's localStorage as well
        const zustandStoreKey = "user-listings-store";
        const zustandStoreData = localStorage.getItem(zustandStoreKey);
        if (zustandStoreData) {
            try {
                const parsed = JSON.parse(zustandStoreData);
                // Reset only overview fields, keep other data if any
                parsed.state = {
                    ...parsed.state,
                    overview_propertyName: "",
                    overview_propertyType: "",
                    overview_numberOfRooms: 0,
                    overview_numberOfBathrooms: 0,
                    overview_propertySizeValue: 0,
                    overview_propertySizeUnit: "sqm",
                    overview_floorNumber: 0,
                    overview_houseCondition: "",
                    overview_shortDescription: "",
                    overview_amenities: [],
                    overview_images: [],
                    overview_hasPrivateParking: false,
                    overview_privateParkingQuantity: 0,
                    overview_hasGarden: false,
                    overview_gardenSizeValue: 0,
                    overview_gardenSizeUnit: "sqm",
                    overview_hasBalcony: false,
                    overview_balconyDav: [],
                };
                localStorage.setItem(zustandStoreKey, JSON.stringify(parsed));
            } catch (error) {
                console.error("Error clearing Zustand store:", error);
                // If parsing fails, just remove the entire store
                localStorage.removeItem(zustandStoreKey);
            }
        }

        // Reset form
        form.reset();
        initialValuesRef.current = null;

        setShowReloadModal(false);
    };

    const handleAIEnhancement = async () => {
        setIsEnhancing(true);

        try {
            await enhancePropertyDescription(
                form.getValues().shortDescription,
                (enhancedText) => {
                    // On success: apply the enhanced text
                    form.setFieldValue('shortDescription', enhancedText);
                },
                (error) => {
                    // On error: log it (notification already shown by utility)
                    console.error('Enhancement error:', error);
                }
            );
        } finally {
            setIsEnhancing(false);
        }
    };


    const handleSaveAsDraft = async () => {
        // Check if propertyId is available
        if (!effectivePropertyId) {
            notifications.show({
                title: 'Error',
                message: 'Property ID is missing. Please go back to Location step first to create the property.',
                color: 'red',
            });
            return;
        }

        // NO VALIDATION for draft - save with whatever data is available
        try {
            const formValues = form.getValues();

            // Sort images so cover image (isCover: true) comes first
            const sortedImages = [...(formValues.images || [])].sort((a, b) => {
                const aIsCover = a && typeof a === 'object' && (a.isCover === true || a.isCover === 'true');
                const bIsCover = b && typeof b === 'object' && (b.isCover === true || b.isCover === 'true');
                if (aIsCover && !bIsCover) return -1;
                if (!aIsCover && bIsCover) return 1;
                return 0;
            });

            const stepData = {
                propertyName: formValues.propertyName || null,
                propertyType: formValues.propertyType || null,
                numberOfRooms: formValues.numberOfRooms || null,
                numberOfBathrooms: formValues.numberOfBathrooms || null,
                propertySize: formValues.propertySizeValue ? `${formValues.propertySizeValue} ${formValues.propertySizeUnit}` : null,
                floorNumber: formValues.floorNumber || null,
                houseCondition: formValues.houseCondition || null,
                shortDescription: formValues.shortDescription || null,
                amenities: formValues.amenities || [],
                images: sortedImages, // Use sorted images
                hasPrivateParking: formValues.hasPrivateParking || false,
                privateParkingQuantity: formValues.privateParkingQuantity || 0,
                hasGarden: formValues.hasGarden || false,
                gardenSize: formValues.hasGarden && formValues.gardenSizeValue
                    ? `${formValues.gardenSizeValue} ${formValues.gardenSizeUnit}`
                    : null,
                hasBalcony: formValues.hasBalcony || false,
                balconyDetails: formValues.balconyDav?.map((d) => ({
                    directions: d.directions,
                    viewTypes: d.viewTypes || [],
                    windowViewImages: d.windowViewImages || [],
                })) || [],
                currentStep: activeStep + 1,
                isDraft: true
            };

            await updateProperty.mutateAsync({ id: effectivePropertyId, data: stepData });

            notifications.show({
                title: 'Saved',
                message: 'Your changes have been saved successfully.',
                color: 'green',
            });
        } catch (error) {
            console.error('Error saving draft:', error);
            notifications.show({
                title: 'Save Failed',
                message: 'An error occurred while saving the draft. Please try again.',
                color: 'red',
            });
        }
    };

    // Update handleSubmit function:
    const handleSubmit = async (values) => {
        // Check if propertyId is available
        if (!effectivePropertyId) {
            notifications.show({
                title: 'Error',
                message: 'Property ID is missing. Please go back to Location step first to create the property.',
                color: 'red',
            });
            return;
        }

        const validation = form.validate();
        setHasFormErrors(validation.hasErrors);
        if (validation.hasErrors) {
            notifications.show({
                title: 'Validation Error',
                message: 'Please fix all errors before proceeding.',
                color: 'red',
            });
            return;
        }

        // Sort images so cover image (isCover: true) comes first
        const sortedImages = [...(values.images || [])].sort((a, b) => {
            const aIsCover = a && typeof a === 'object' && (a.isCover === true || a.isCover === 'true');
            const bIsCover = b && typeof b === 'object' && (b.isCover === true || b.isCover === 'true');
            if (aIsCover && !bIsCover) return -1;
            if (!aIsCover && bIsCover) return 1;
            return 0;
        });

        const stepData = {
            ...values,
            images: sortedImages, // Use sorted images
            propertySize: `${values.propertySizeValue} ${values.propertySizeUnit}`,
            gardenSize: values.hasGarden ? `${values.gardenSizeValue} ${values.gardenSizeUnit}` : null,
            balconyDetails: values.balconyDav.map((d) => ({
                directions: d.directions,
                viewTypes: d.viewTypes || [],
                windowViewImages: d.windowViewImages || [],
            })),
            currentStep: 3,
        };

        delete stepData.propertySizeValue;
        delete stepData.propertySizeUnit;
        delete stepData.gardenSizeValue;
        delete stepData.gardenSizeUnit;
        delete stepData.balconyDav;

        try {
            await updateProperty.mutateAsync({ id: effectivePropertyId, data: stepData }); // CHANGED

            notifications.show({
                title: 'Success',
                message: 'Overview updated successfully.',
                color: 'green',
            });

            onNext();
        } catch (error) {
            console.error('Error submitting overview:', error);
            notifications.show({
                title: 'Submission Failed',
                message: 'Failed to save overview. Please try again.',
                color: 'red',
            });
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        // Check for multiple items first
        const mediaItemsString = e.dataTransfer.getData('mediaItems');
        const mediaString = e.dataTransfer.getData('mediaItem');

        if (mediaItemsString) {
            try {
                const mediaItems = JSON.parse(mediaItemsString);
                handleImageSelect(mediaItems);
            } catch (error) {
                console.error('Error parsing dragged media items:', error);
            }
        } else if (mediaString) {
            try {
                const media = JSON.parse(mediaString);
                handleImageSelect([media]);
            } catch (error) {
                console.error('Error parsing dragged media:', error);
            }
        }
    };


    return (
        <div className="w-full mx-auto mt-5">
            <form onSubmit={form.onSubmit(handleSubmit)}>
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Overview</h2>
                    <p className="text-[16px] text-[#6B7280] font-normal leading-[24px]">
                        {mode === 'edit' ? 'Edit your property overview' : 'Upload your main media here (5-20 images required)'}
                    </p>
                </div>

                {/* Main Photos Section */}
                <div
                    className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                >
                    <div className="flex items-center gap-2 mb-4">
                        <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                        <h3 className="text-[24px] font-bold text-[#1E293B]">Main Photos</h3>
                    </div>

                    <MediaGallery
                        images={form.getValues().images}
                        onImagesChange={(images) => form.setFieldValue("images", images)}
                        onMediaDrawerOpen={() => setMediaDrawerOpened(true)}
                        error={form.errors.images}
                    />
                </div>

                {/* Property Specification Section */}
                <div className="mb-6 bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                        <h3 className="text-[24px] font-bold text-[#1E293B]">Property Specification</h3>
                    </div>

                    <Grid gutter="md">
                        <Grid.Col span={{ base: 12, sm: 4 }}>
                            <Select
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, height: 40 },
                                }}
                                label="Property Type"
                                placeholder="Building"
                                data={propertyTypes}
                                error={form.errors.propertyType}
                                leftSection={<img src="/icons/buildings-icon.svg" alt="Home" className="w-4 h-4" />}
                                key={form.key("propertyType")}
                                {...getDropdownProps("propertyType")}
                                {...form.getInputProps("propertyType")}
                            />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, sm: 4 }}>
                            <TextInput
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, fontSize: "14px" },
                                }}
                                label="Property Name"
                                maxLength={40}
                                placeholder="Give your property a title"
                                error={form.errors.propertyName}
                                leftSection={<img src="/icons/name-icon.svg" alt="Home" className="w-4 h-4" />}
                                key={form.key("propertyName")}
                                {...form.getInputProps("propertyName")}
                            />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, sm: 4 }}>
                            <div className="flex items-end gap-2 relative">
                                <NumberInput
                                    hideControls
                                    classNames={classes}
                                    radius="xl"
                                    styles={{
                                        label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                        input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, fontSize: "14px" },
                                    }}
                                    label="Property Size"
                                    leftSection={<img src="/icons/scale.svg" alt="Home" className="w-4 h-4 start-0" />}
                                    placeholder="e.g. 10"
                                    min={1}
                                    max={100000}
                                    error={form.errors.propertySizeValue}
                                    key={form.key("propertySizeValue")}
                                    {...form.getInputProps("propertySizeValue")}
                                    onFocus={(e) => {
                                        if (form.values.propertySizeValue === 0) {
                                            form.setFieldValue("propertySizeValue", "");
                                        }
                                    }}
                                    className="flex-1"
                                />
                                <div
                                    className="absolute top-[30px] transition-all duration-500" // smooth movement
                                    style={{
                                        right: isRTL ? "auto" : "0",
                                        left: isRTL ? "0" : "auto",
                                        transitionProperty: "left, right", // ensure smooth
                                    }}
                                >
                                    <Select
                                        data={["sqm", "sqft"]}
                                        key={form.key("propertySizeUnit")}
                                        {...getDropdownProps("propertySizeUnit")}
                                        {...form.getInputProps("propertySizeUnit")}
                                        className="w-24"
                                        radius="0px"
                                        color="#F8FAFC"
                                        classNames={classes}
                                        error={form.errors.propertySizeUnit}
                                        styles={{
                                            input: {
                                                background: "#F8FAFC",
                                                paddingBlock: "20px",
                                                borderRadius: isRTL ? "20px 0px 0px 20px" : "0px 20px 20px 0px",
                                            },
                                        }}
                                    />
                                </div>




                            </div>
                        </Grid.Col>
                    </Grid>

                    <Grid gutter="md" className="mt-4">
                        <Grid.Col span={{ base: 12, sm: 3 }}>
                            <NumberInput
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, fontSize: "14px" },
                                }}
                                label="Floor Number"
                                placeholder="e.g. 10"
                                error={form.errors.floorNumber}
                                min={-10}
                                max={200}
                                leftSection={<img src="/icons/hash-icon.svg" alt="Home" className="w-4 h-4" />}
                                key={form.key("floorNumber")}
                                {...form.getInputProps("floorNumber")}
                                onFocus={(e) => {
                                    if (form.values.floorNumber === 0) {
                                        form.setFieldValue("floorNumber", "");
                                    }
                                }}
                                onClick={(e) => {
                                    if (form.values.floorNumber === 0) {
                                        form.setFieldValue("floorNumber", "");
                                        e.target.select();
                                    }
                                }}
                            />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, sm: 3 }}>
                            <NumberInput
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, fontSize: "14px" },
                                }}
                                error={form.errors.numberOfRooms}
                                label="Total Rooms"
                                placeholder="e.g. 10"
                                min={0}
                                max={50}
                                leftSection={<img src="/icons/home-ls.svg" alt="Home" className="w-4 h-4" />}
                                key={form.key("numberOfRooms")}
                                {...form.getInputProps("numberOfRooms")}
                                onFocus={(e) => {
                                    if (form.values.numberOfRooms === 0) {
                                        form.setFieldValue("numberOfRooms", "");
                                    }
                                }}
                            />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, sm: 3 }}>
                            <NumberInput
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, fontSize: "14px" },
                                }}
                                label="Total Bathrooms"
                                placeholder="e.g. 10"
                                error={form.errors.numberOfBathrooms}
                                min={0}
                                max={20}
                                leftSection={<img src="/icons/bathroom.svg" alt="Home" className="w-4 h-4" />}
                                key={form.key("numberOfBathrooms")}
                                {...form.getInputProps("numberOfBathrooms")}
                                onFocus={(e) => {
                                    if (form.values.numberOfBathrooms === 0) {
                                        form.setFieldValue("numberOfBathrooms", "");
                                    }
                                }}
                            />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, sm: 3 }}>
                            <Select
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, height: 40 },
                                }}
                                label="House Condition"
                                placeholder="Good Condition"
                                data={houseConditions}
                                leftSection={<img src="/icons/buildings-icon.svg" alt="Home" className="w-4 h-4" />}
                                error={form.errors.houseCondition}
                                key={form.key("houseCondition")}
                                {...getDropdownProps("houseCondition")}
                                {...form.getInputProps("houseCondition")}
                            />
                        </Grid.Col>
                    </Grid>
                    <div className="flex items-center gap-4">
                        <div className="flex-1">
                            <div className="mt-4 space-y-6">
                                <div>
                                    <Switch
                                        styles={{
                                            label: {
                                                color: "#1F2937",
                                                fontSize: "16px",
                                                fontWeight: 700
                                            }
                                        }}
                                        label="Does this property have private parking?"
                                        key={form.key("hasPrivateParking")}
                                        {...form.getInputProps("hasPrivateParking", { type: "checkbox" })}
                                    />
                                    <Collapse in={form.getValues().hasPrivateParking}>
                                        <Select
                                            classNames={classes}
                                            radius="xl"
                                            styles={{
                                                label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                                input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, marginTop: 10 },
                                            }}

                                            placeholder="Select Quantity"
                                            data={Array.from({ length: 10 }, (_, i) => ({
                                                value: String(i + 1),
                                                label: String(i + 1)
                                            }))}
                                            value={form.values.privateParkingQuantity ? String(form.values.privateParkingQuantity) : ""}
                                            onChange={(value) => {
                                                form.setFieldValue("privateParkingQuantity", value ? parseInt(value, 10) : 0);
                                            }}
                                            error={form.errors.privateParkingQuantity}
                                            key={form.key("privateParkingQuantity")}
                                            {...getDropdownProps("privateParkingQuantity")}
                                        />
                                    </Collapse>
                                </div>
                                <div>
                                    <Switch
                                        styles={{
                                            label: {
                                                color: "#1F2937",
                                                fontSize: "16px",
                                                fontWeight: 700
                                            }
                                        }}
                                        label="Does this property have a garden?"
                                        key={form.key("hasGarden")}
                                        {...form.getInputProps("hasGarden", { type: "checkbox" })}
                                    />
                                    <Collapse in={form.getValues().hasGarden}>
                                        <div className="flex items-end gap-2 relative">
                                            <NumberInput
                                                hideControls
                                                classNames={classes}
                                                radius="xl"
                                                styles={{
                                                    root: { flex: 1 },
                                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                                    input: { padding: "10px 12px", paddingLeft: 36, paddingRight: 36, marginTop: 10 },
                                                }}

                                                placeholder="What's the size of Garden"
                                                min={1}
                                                max={100000}
                                                error={form.errors.gardenSizeValue}
                                                key={form.key("gardenSizeValue")}
                                                {...form.getInputProps("gardenSizeValue")}
                                                onFocus={(e) => {
                                                    if (form.values.gardenSizeValue === 0) {
                                                        form.setFieldValue("gardenSizeValue", "");
                                                    }
                                                }}
                                                className="flex-1"
                                            />
                                            <div
                                                className="absolute top-[10px] transition-all duration-500"
                                                style={{
                                                    right: isRTL ? "auto" : "0",
                                                    left: isRTL ? "0" : "auto",
                                                    transitionProperty: "left, right",
                                                }}
                                            >
                                                <Select
                                                    data={["sqm", "sqft"]}
                                                    key={form.key("gardenSizeUnit")}
                                                    {...getDropdownProps("gardenSizeUnit")}
                                                    {...form.getInputProps("gardenSizeUnit")}
                                                    className="w-24"
                                                    radius="0px"
                                                    color="#F8FAFC"
                                                    classNames={classes}
                                                    error={form.errors.gardenSizeUnit}
                                                    styles={{
                                                        input: {
                                                            background: "#F8FAFC",
                                                            paddingBlock: "20px",
                                                            borderRadius: isRTL ? "20px 0px 0px 20px" : "0px 20px 20px 0px",
                                                        },
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </Collapse>
                                </div>
                                <div>
                                    <Switch
                                        styles={{
                                            label: {
                                                color: "#1F2937",
                                                fontSize: "16px",
                                                fontWeight: 700
                                            }
                                        }}
                                        label="Does master bedroom have a balcony?"
                                        key={form.key("hasBalcony")}
                                        {...form.getInputProps("hasBalcony", { type: "checkbox" })}
                                    />
                                    <Collapse in={form.getValues().hasBalcony}>
                                        <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] mt-4">
                                            <div className="space-y-3">
                                                {directions.map((direction) => {
                                                    const isActive = form.getValues().balconyDav.some((v) => v.directions.includes(direction));
                                                    const isCurrentSelection = selectedMasterDirection === direction;
                                                    return (
                                                        <div
                                                            key={direction}
                                                            onClick={() => handleSelectMasterDirection(direction)}
                                                            className={`cursor-pointer p-2 rounded-md transition ${isCurrentSelection ? "bg-gray-100 drop-shadow-md" : "bg-white"}`}
                                                        >
                                                            <Checkbox
                                                                checked={isActive}
                                                                onChange={() => handleMasterDirectionToggle(direction)}
                                                                radius={6}
                                                                color="#10D1FC"
                                                                styles={{
                                                                    label: {
                                                                        fontSize: "14px",
                                                                        color: "#475569",
                                                                        fontWeight: "500",
                                                                        cursor: "pointer",
                                                                    },
                                                                }}
                                                                label={direction}
                                                            />
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <div className="bg-[#F7FAFC] p-4 rounded-lg drop-shadow-md">
                                                <h3 className="text-[16px] font-medium text-[#334155] leading-[24px] mb-4">
                                                    Select the views for {selectedMasterDirection || "selected direction"}
                                                </h3>
                                                <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                                                    {viewOptions.map((option) => (
                                                        <div key={option}>
                                                            <Checkbox
                                                                label={
                                                                    <div className="flex items-center">
                                                                        <img src={viewIcons[option]} alt={option} className="w-5 h-5 mr-2" />
                                                                        {option}
                                                                    </div>
                                                                }
                                                                labelPosition="right"
                                                                radius={6}
                                                                checked={getCurrentMasterView().viewTypes.includes(option)}
                                                                onChange={() => handleMasterViewToggle(option)}
                                                                color="#10D1FC"
                                                                styles={{
                                                                    root: {
                                                                        display: "flex",
                                                                        justifyContent: "space-between",
                                                                        width: "100%",
                                                                    },
                                                                    label: {
                                                                        fontSize: "14px",
                                                                        color: "#475569",
                                                                        fontWeight: "500",
                                                                        cursor: "pointer",
                                                                        marginRight: "auto",
                                                                    },
                                                                }}
                                                                disabled={!selectedMasterDirection}
                                                            />
                                                            {option === "Other" && getCurrentMasterView().viewTypes.includes("Other") && (
                                                                <div className="mt-2 ml-7">
                                                                    <TextInput
                                                                        placeholder="Enter View"
                                                                        value={getCurrentMasterView().otherViewText || ""}
                                                                        onChange={(e) => {
                                                                            const currentView = getCurrentMasterView();
                                                                            updateCurrentMasterView({
                                                                                ...currentView,
                                                                                otherViewText: e.target.value
                                                                            });
                                                                        }}
                                                                        classNames={classes}
                                                                        radius="xl"
                                                                        styles={{
                                                                            input: {
                                                                                padding: "8px 12px",
                                                                                fontSize: "13px",
                                                                                height: "36px",
                                                                                width: "70%",
                                                                            },
                                                                        }}
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="bg-[#F7FAFC] p-4 rounded-tr-xl rounded-br-xl drop-shadow-md border-l border-[#CBD5E1]">
                                                <h3 className="text-[16px] font-medium text-[#334155] mb-4">
                                                    Attach the view images for the selected view
                                                </h3>
                                                <div className="flex flex-row overflow-x-auto gap-3 pb-2">
                                                    <div
                                                        className={`flex-shrink-0 w-20 aspect-square bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer ${masterDragOverIndex === getCurrentMasterView().windowViewImages.length ? "ring-2 ring-cyan-500" : ""}`}
                                                        onClick={() => selectedMasterDirection && setMediaDrawerOpened(true)}
                                                        onDragOver={(e) => selectedMasterDirection && handleMasterDragOver(e, getCurrentMasterView().windowViewImages.length)}
                                                        onDragLeave={handleMasterDragLeave}
                                                        onDrop={(e) => selectedMasterDirection && handleMasterDrop(e, getCurrentMasterView().windowViewImages.length)}
                                                    >
                                                        <IconPlus className="w-6 h-6 text-gray-400" />
                                                    </div>

                                                    {getCurrentMasterView().windowViewImages.map((fileUrl, idx) => {
                                                        const isVideo = fileUrl.toLowerCase().endsWith(".mp4"); // check if video

                                                        return (
                                                            <div
                                                                key={idx}
                                                                className={`flex-shrink-0 w-20 aspect-square bg-gray-900 rounded-lg overflow-hidden relative group ${masterDragOverIndex === idx ? "ring-2 ring-cyan-500" : ""
                                                                    }`}
                                                                draggable
                                                                onDragStart={(e) => handleMasterDragStart(e, idx)}
                                                                onDragEnd={handleMasterDragEnd}
                                                                onDragOver={(e) => handleMasterDragOver(e, idx)}
                                                                onDragLeave={handleMasterDragLeave}
                                                                onDrop={(e) => handleMasterDrop(e, idx)}
                                                            >
                                                                {isVideo ? (
                                                                    <video
                                                                        src={fileUrl}
                                                                        controls
                                                                        className="w-full h-full object-cover"
                                                                        onError={(e) => (e.target.poster = "/icons/video-placeholder.svg")}
                                                                    />
                                                                ) : (
                                                                    <img
                                                                        src={fileUrl}
                                                                        alt={`View ${idx + 1}`}
                                                                        className="w-full h-full object-cover"
                                                                        onError={(e) => (e.target.src = "/icons/image-placeholder.svg")}
                                                                    />
                                                                )}

                                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                    <button
                                                                        onClick={() => handleMasterRemoveImage(idx)}
                                                                        className="bg-red-500 text-white p-1 rounded-full"
                                                                    >
                                                                        <IconX size={16} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}

                                                </div>
                                            </div>
                                        </div>
                                        {form.errors.balconyDav && (
                                            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                                                {form.errors.balconyDav}
                                            </div>
                                        )}
                                    </Collapse>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="mt-4 flex-1">
                        <Textarea
                            classNames={classes}
                            radius="25px"
                            styles={{
                                label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                input: {
                                    padding: "10px 12px",
                                    paddingLeft: 20,
                                    height: "auto",
                                    minHeight: "130px",
                                    lineHeight: "1.5",
                                },
                            }}
                            label="Property description"
                            placeholder="Describe your property in your own words than format with AI..."
                            minRows={8}
                            maxRows={6}
                            maxLength={1000}
                            error={form.errors.shortDescription}
                            key={form.key("shortDescription")}
                            {...form.getInputProps("shortDescription")}
                        />
                        <div className="flex items-center justify-end mt-2 gap-2">
                            <div className="text-[14px] font-normal text-[#94A3B8]">
                                {form.getValues().shortDescription?.length || 0}/1000 characters
                            </div>
                            <button
                                type="button"
                                onClick={handleAIEnhancement}
                                disabled={isEnhancing}
                                className={`rounded-full p-2 cursor-pointer bg-gradient-to-r from-[#8A82FA] to-[#E571B1] text-white flex items-center gap-2 transition-all ${isEnhancing ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}`}
                            >
                                {isEnhancing ? (
                                    <>
                                        <div className="w-[14px] h-[14px] animate-spin">
                                            <svg className="w-full h-full" viewBox="0 0 24 24" fill="none">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                        </div>
                                        <span className="text-[12px] font-bold">Enhancing...</span>
                                    </>
                                ) : (
                                    <>
                                        {/* <div className="w-[14px] h-[14px]">
                                            <img src="/icons/star-icon.svg" alt="stars" className="w-full h-full object-cover" />
                                        </div>
                                        <span className="text-[12px] font-bold">AI Enhancement</span> */}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Amenities and Features Section */}
                <div className="mb-6 bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="h-[6px] w-[60px] -mt-8 bg-[#10D1FC]"></div>
                        <div className="flex flex-col">
                            <h3 className="text-[24px] font-bold text-[#1E293B]">Amenities and Features</h3>
                            <p className="text-sm text-gray-500 mb-4">Select all amenities available in this property</p>
                        </div>
                    </div>

                    <AmenitiesSelector
                        selectedAmenities={form.getValues().amenities}
                        onAmenitiesChange={(amenities) => form.setFieldValue("amenities", amenities)}
                    />
                    {form.errors.amenities && (
                        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                            {form.errors.amenities}
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between border-gray-200">
                    <Button
                        styles={{
                            root: {
                                border: "1px solid #CBD5E1",
                                background: "white",
                                color: "#475569"
                            }
                        }}
                        leftSection={<IconArrowLeft size={16} />}
                        onClick={onBack}
                        disabled={updateProperty.isPending}
                        className={classesBtn.buttonBackDraft}
                    >
                        Back
                    </Button>

                    {/* Error message in center */}
                    {hasFormErrors && (
                        <div className="flex-1 flex justify-center">
                            <span className="text-red-500 text-sm font-medium">
                                Please fill all the fields with valid input
                            </span>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <Button
                            styles={{
                                root: {
                                    border: "1px solid #CBD5E1",
                                    background: "white",
                                    color: "#475569"
                                }
                            }}
                            leftSection={<IconDeviceFloppy size={16} />}
                            onClick={handleSaveAsDraft}
                            className={classesBtn.buttonBackDraft}
                            disabled={updateProperty.isPending}
                        >
                            Save
                        </Button>

                        <Button
                            styles={{
                                root: {
                                    border: "1px solid #10D1FC",
                                    background: "#10D1FC",
                                    color: "#fff"
                                }
                            }}
                            rightSection={<IconArrowRight size={16} />}
                            className={classesBtn.buttonNext}
                            type="submit"
                            disabled={updateProperty.isPending}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </form>

            {/* Media Bank Drawer */}
            <MediaBank
                opened={mediaDrawerOpened}
                onClose={() => setMediaDrawerOpened(false)}
                propertyId={effectivePropertyId}
            />

            {/* Reload Modal */}
            <Modal
                opened={showReloadModal}
                onClose={() => { }}
                closeOnClickOutside={false}
                closeOnEscape={false}
                centered
                radius="lg"
                size="sm"
                withCloseButton={false}
            >
                <div className="text-center px-2">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        Overview Changes
                    </h3>

                    <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                        You have previous overview data in the cache.
                        <br />
                        Do you want to continue with that?
                    </p>

                    <div className="flex justify-center gap-4">
                        <Button
                            variant="outline"
                            color="gray"
                            radius="xl"
                            onClick={handleDiscardData}
                        >
                            No, Reset
                        </Button>

                        <Button
                            color="blue"
                            radius="xl"
                            onClick={handleKeepData}
                        >
                            Yes, keep
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default OverviewStep;