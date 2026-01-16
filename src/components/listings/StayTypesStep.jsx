import { useState, useEffect, useRef } from "react";
import { Button, Checkbox, Modal } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconArrowLeft, IconArrowRight, IconDeviceFloppy } from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";
import ForSaleTab from "./ForSaleTab";
import ForRentTab from "./ForRentTab";
import ShortTermTab from "./ShortTermTab";
import { useGetPropertyStayTypes, useCreatePropertyStayTypes, useUpdatePropertyStayType } from '../../hooks/useProperties';
import { notifications } from "@mantine/notifications";
import classesBtn from '../../styles/Button.module.css';
import { useAuth } from '../../providers/AuthProvider';
import { useListingsStore } from '../../stores/useListingsStore';

const StayTypesStep = ({ propertyId, onNext, onBack, listing }) => {
    const navigate = useNavigate();
    const { user } = useAuth();

    /* ================= ZUSTAND ================= */
    const {
        getStayTypesData,
        setStayTypesData,
        resetStayTypesData,
    } = useListingsStore();
    const hasCheckedForSavedData = useRef(false);
    const hasHydrated = useRef(false);
    const isRestoringRef = useRef(false);
    const notificationShownRef = useRef(false);

    /* ================= LOCALSTORAGE KEY ================= */
    const LOCALSTORAGE_KEY = propertyId ? `property-${propertyId}-stayTypes` : 'property-temp-stayTypes';

    // Get dashboard path based on user role
    const getDashboardPath = () => {
        if (user?.role === 'superadmin') {
            return '/superadmin/listings-projects';
        } else if (user?.role === 'private-owner') {
            return '/private-owner/dashboard';
        } else if (user?.role === 'developer') {
            return '/developer/dashboard';
        } else if (user?.role === 'marketer') {
            return '/marketer/dashboard';
        }
        return '/agent/dashboard'; // Default to agent
    };
    const [activeTab, setActiveTab] = useState(null);
    const initialValuesRef = useRef(null);
    const [hasFormErrors, setHasFormErrors] = useState(false);
    const [showReloadModal, setShowReloadModal] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    
    // Reset hydration flag on mount to allow re-hydration when navigating back
    useEffect(() => {
        // Reset on mount to allow re-hydration
        hasHydrated.current = false;
        isRestoringRef.current = false;
        notificationShownRef.current = false;
    }, []);

    const { data: existingStayTypes, isLoading } = useGetPropertyStayTypes(propertyId);
    const createStayTypes = useCreatePropertyStayTypes();
    const updateStayType = useUpdatePropertyStayType();

    const getNumericValue = (val) => {
        if (val === null || val === undefined) return 0;
        if (typeof val === "number") return val;
        if (typeof val === "string") return parseFloat(val.replace(/[A-Za-z]/g, "")) || 0;
        return 0;
    };

    // Helper function to convert stay duration to days for comparison
    const convertStayToDays = (stayString) => {
        if (!stayString || typeof stayString !== "string") return null;
        
        const lower = stayString.toLowerCase().trim();
        
        // Handle "No limit" or similar
        if (lower.includes("no limit") || lower === "unlimited") return Infinity;
        
        // Extract number and unit
        const match = lower.match(/(\d+(?:\.\d+)?)\s*(night|nights|day|days|week|weeks|month|months|year|years)/);
        if (!match) return null;
        
        const value = parseFloat(match[1]);
        const unit = match[2].toLowerCase();
        
        // Convert to days
        if (unit.startsWith("night") || unit.startsWith("day")) {
            return value;
        } else if (unit.startsWith("week")) {
            return value * 7;
        } else if (unit.startsWith("month")) {
            return value * 30; // Approximate: 1 month = 30 days
        } else if (unit.startsWith("year")) {
            return value * 365; // Approximate: 1 year = 365 days
        }
        
        return null;
    };

    // Define initial values as a constant so we can reference it later
    const defaultInitialValues = {
        forSale: {
            id: null,
            enabled: false,
            askingPrice: null,
            currency: "USD",
            requiresSecurityDeposit: false,
            depositPercentage: null,
            depositFixedPrice: null,
            hasRealEstateAgent: false,
            agentCommissionPercentage: null,
            agentCommissionFixedPrice: null,
            hasMonthlyMaintenance: false,
            monthlyMaintenanceAmount: null,
            availableFromToggle: false,
            availableFrom: "",
            availableMonthsFromNow: null,
            hasMortgage: false,
            mortgageAmount: null,
            hasDebtsRestrictions: false,
            debtsRestrictionsAmount: null,
            includePrivateParking: false,
            parkingSlots: null,
            includeStorageUnit: false,
            storageSize: null,
            includeFurnitureAppliances: false,
            storageSizeUnit: "sqm",
            furnitureDescription: "",
            hasSpecialRights: false,
            specialRightsDescription: "",
            legalDocuments: [],
        },
        forRent: {
            id: null,
            enabled: false,
            askingPrice: null,
            currency: "USD",
            requiresSecurityDeposit: false,
            depositType: null,
            depositFixedPrice: null,
            deposits: null,
            requiresAdvancedPayment: false,
            advancedPaymentAmount: null,
            advancedPaymentMonths: null,
            hasRealEstateAgent: false,
            agentCommissionPercentage: null,
            agentCommissionFixedPrice: null,
            hasMonthlyMaintenance: false,
            monthlyMaintenanceAmount: null,
            utilitiesIncluded: false,
            includedUtilities: [],
            petsAllowed: false,
            renovationAllowed: false,
            smokingAllowed: false,
            propertyCommercialType: "",
            isUnitShared: false,
            livingType: "",
            sharedRoomBeds: null,
            roommateGender: "",
            numberOfRoommates: null,
        },
        shortTerm: {
            id: null,
            enabled: false,
            askingPrice: null,
            currency: "USD",
            requiresSecurityDeposit: false,
            depositType: null,
            depositFixedPrice: null,
            deposits: null,
            requiresAdvancedPayment: false,
            advancedPaymentAmount: null,
            advancedPaymentMonths: null,
            hasRealEstateAgent: false,
            agentCommissionPercentage: null,
            agentCommissionFixedPrice: null,
            hasMonthlyMaintenance: false,
            monthlyMaintenanceAmount: null,
            utilitiesIncluded: false,
            includedUtilities: [],
            minimumStay: "",
            maximumStay: "",
            petsAllowed: false,
            renovationAllowed: false,
            smokingAllowed: false,
            propertyCommercialType: "",
            isUnitShared: false,
            livingType: "",
            sharedRoomBeds: null,
            roommateGender: "",
            numberOfRoommates: null,
        },
    };

    const form = useForm({
        mode: "uncontrolled",
        initialValues: defaultInitialValues,
        validate: (values) => {
            const errors = {};

            if (!values.forSale.enabled && !values.forRent.enabled && !values.shortTerm.enabled) {
                errors.general = "At least one stay type must be enabled";
                console.log("Validation Error: At least one stay type must be enabled");
            }

            if (values.forSale.enabled) {
                const salePrice = getNumericValue(values.forSale.askingPrice);
                if (values.forSale.askingPrice === null || salePrice <= 0) {
                    errors["forSale.askingPrice"] = "Sale price is required and must be positive";
                    console.log("Validation Error: forSale.askingPrice is invalid", values.forSale.askingPrice);
                } else if (salePrice > 100000000) {
                    errors["forSale.askingPrice"] = "Asking price cannot exceed 100,000,000";
                    console.log("Validation Error: forSale.askingPrice exceeds maximum", values.forSale.askingPrice);
                }
                if (values.forSale.requiresSecurityDeposit) {
                    if (
                        (values.forSale.depositPercentage === null || getNumericValue(values.forSale.depositPercentage) <= 0) &&
                        (values.forSale.depositFixedPrice === null || getNumericValue(values.forSale.depositFixedPrice) <= 0)
                    ) {
                        errors["forSale.depositPercentage"] = "Must provide either positive deposit percentage or fixed price";
                        errors["forSale.depositFixedPrice"] = "Must provide either positive deposit percentage or fixed price";
                        console.log("Validation Error: forSale.depositPercentage or forSale.depositFixedPrice is invalid", {
                            depositPercentage: values.forSale.depositPercentage,
                            depositFixedPrice: values.forSale.depositFixedPrice,
                        });
                    }
                }
                if (values.forSale.hasRealEstateAgent) {
                    if (
                        (values.forSale.agentCommissionPercentage === null || getNumericValue(values.forSale.agentCommissionPercentage) <= 0) &&
                        (values.forSale.agentCommissionFixedPrice === null || getNumericValue(values.forSale.agentCommissionFixedPrice) <= 0)
                    ) {
                        errors["forSale.agentCommissionPercentage"] = "Must provide either positive agent commission percentage or fixed price";
                        errors["forSale.agentCommissionFixedPrice"] = "Must provide either positive agent commission percentage or fixed price";
                        console.log("Validation Error: forSale.agentCommissionPercentage or forSale.agentCommissionFixedPrice is invalid", {
                            agentCommissionPercentage: values.forSale.agentCommissionPercentage,
                            agentCommissionFixedPrice: values.forSale.agentCommissionFixedPrice,
                        });
                    } else {
                        // Validate agent commission percentage is not negative or >100%
                        if (values.forSale.agentCommissionPercentage !== null) {
                            const commissionPercent = getNumericValue(values.forSale.agentCommissionPercentage);
                            if (commissionPercent < 0) {
                                errors["forSale.agentCommissionPercentage"] = "Agent commission percentage cannot be negative";
                            } else if (commissionPercent > 100) {
                                errors["forSale.agentCommissionPercentage"] = "Agent commission percentage cannot exceed 100%";
                            }
                        }
                        // Validate agent commission fixed price is not negative
                        if (values.forSale.agentCommissionFixedPrice !== null) {
                            const commissionFixed = getNumericValue(values.forSale.agentCommissionFixedPrice);
                            if (commissionFixed < 0) {
                                errors["forSale.agentCommissionFixedPrice"] = "Agent commission fixed price cannot be negative";
                            }
                        }
                    }
                }
                if (values.forSale.hasMonthlyMaintenance) {
                    if (values.forSale.monthlyMaintenanceAmount === null || getNumericValue(values.forSale.monthlyMaintenanceAmount) <= 0) {
                        errors["forSale.monthlyMaintenanceAmount"] = "Monthly maintenance amount is required and must be positive";
                        console.log("Validation Error: forSale.monthlyMaintenanceAmount is invalid", values.forSale.monthlyMaintenanceAmount);
                    }
                }
                if (values.forSale.availableFromToggle) {
                    if (!values.forSale.availableFrom && (values.forSale.availableMonthsFromNow === null || getNumericValue(values.forSale.availableMonthsFromNow) <= 0)) {
                        errors["forSale.availableFrom"] = "Must provide either available date or months from now";
                        errors["forSale.availableMonthsFromNow"] = "Must provide either available date or months from now";
                        console.log("Validation Error: forSale.availableFrom or forSale.availableMonthsFromNow is invalid", {
                            availableFrom: values.forSale.availableFrom,
                            availableMonthsFromNow: values.forSale.availableMonthsFromNow,
                        });
                    }
                    // Validate possession date is today or future
                    if (values.forSale.availableFrom) {
                        try {
                            const availableDate = new Date(values.forSale.availableFrom);
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            availableDate.setHours(0, 0, 0, 0);
                            if (availableDate < today) {
                                errors["forSale.availableFrom"] = "Possession date must be today or in the future";
                            }
                        } catch (e) {
                            // Invalid date format will be caught by other validation
                        }
                    }
                }
                if (values.forSale.hasMortgage) {
                    if (values.forSale.mortgageAmount === null || getNumericValue(values.forSale.mortgageAmount) <= 0) {
                        errors["forSale.mortgageAmount"] = "Mortgage amount is required and must be positive";
                        console.log("Validation Error: forSale.mortgageAmount is invalid", values.forSale.mortgageAmount);
                    }
                }
                if (values.forSale.hasDebtsRestrictions) {
                    if (values.forSale.debtsRestrictionsAmount === null || getNumericValue(values.forSale.debtsRestrictionsAmount) <= 0) {
                        errors["forSale.debtsRestrictionsAmount"] = "Debts/restrictions amount is required and must be positive";
                        console.log("Validation Error: forSale.debtsRestrictionsAmount is invalid", values.forSale.debtsRestrictionsAmount);
                    }
                }
                if (values.forSale.includePrivateParking) {
                    const parkingSlots = getNumericValue(values.forSale.parkingSlots);
                    if (values.forSale.parkingSlots === null || parkingSlots <= 0) {
                        errors["forSale.parkingSlots"] = "Number of parking slots is required and must be positive";
                        console.log("Validation Error: forSale.parkingSlots is invalid", values.forSale.parkingSlots);
                    } else if (parkingSlots < 1 || parkingSlots > 20) {
                        errors["forSale.parkingSlots"] = "Parking slots must be between 1 and 20";
                        console.log("Validation Error: forSale.parkingSlots is out of range", values.forSale.parkingSlots);
                    }
                }
                if (values.forSale.includeStorageUnit) {
                    const storageSize = getNumericValue(values.forSale.storageSize);
                    if (values.forSale.storageSize === null || storageSize <= 0) {
                        errors["forSale.storageSize"] = "Storage size is required and must be positive";
                        console.log("Validation Error: forSale.storageSize is invalid", values.forSale.storageSize);
                    } else if (storageSize < 1 || storageSize > 500) {
                        errors["forSale.storageSize"] = "Storage size must be between 1 and 500 sqm/sqft";
                        console.log("Validation Error: forSale.storageSize is out of range", values.forSale.storageSize);
                    }
                }
                if (values.forSale.includeFurnitureAppliances) {
                    if (!values.forSale.furnitureDescription) {
                        errors["forSale.furnitureDescription"] = "Furniture description is required";
                        console.log("Validation Error: forSale.furnitureDescription is invalid", values.forSale.furnitureDescription);
                    }
                }
                if (values.forSale.hasSpecialRights) {
                    if (!values.forSale.specialRightsDescription) {
                        errors["forSale.specialRightsDescription"] = "Special rights description is required";
                        console.log("Validation Error: forSale.specialRightsDescription is invalid", values.forSale.specialRightsDescription);
                    }
                }

            }

            if (values.forRent.enabled) {
                const rentPrice = getNumericValue(values.forRent.askingPrice);
                if (values.forRent.askingPrice === null || rentPrice <= 0) {
                    errors["forRent.askingPrice"] = "Rent price is required and must be positive";
                    console.log("Validation Error: forRent.askingPrice is invalid", values.forRent.askingPrice);
                } else if (rentPrice > 100000000) {
                    errors["forRent.askingPrice"] = "Asking price cannot exceed 100,000,000";
                    console.log("Validation Error: forRent.askingPrice exceeds maximum", values.forRent.askingPrice);
                }
                if (values.forRent.requiresSecurityDeposit) {
                    // Check if deposits array exists and has at least one deposit
                    const deposits = values.forRent.deposits || [];
                    if (!Array.isArray(deposits) || deposits.length === 0) {
                        errors["forRent.deposits"] = "At least one deposit must be added when security deposit is required";
                        console.log("Validation Error: forRent.deposits is invalid - no deposits added", deposits);
                    }
                }
                if (values.forRent.requiresAdvancedPayment) {
                    if (
                        (values.forRent.advancedPaymentAmount === null || getNumericValue(values.forRent.advancedPaymentAmount) <= 0) &&
                        (values.forRent.advancedPaymentMonths === null || getNumericValue(values.forRent.advancedPaymentMonths) <= 0)
                    ) {
                        errors["forRent.advancedPaymentAmount"] = "Must provide either positive advanced payment amount or months";
                        errors["forRent.advancedPaymentMonths"] = "Must provide either positive advanced payment amount or months";
                        console.log("Validation Error: forRent.advancedPaymentAmount or forRent.advancedPaymentMonths is invalid", {
                            advancedPaymentAmount: values.forRent.advancedPaymentAmount,
                            advancedPaymentMonths: values.forRent.advancedPaymentMonths,
                        });
                    }
                }
                if (values.forRent.hasRealEstateAgent) {
                    if (
                        (values.forRent.agentCommissionPercentage === null || getNumericValue(values.forRent.agentCommissionPercentage) <= 0) &&
                        (values.forRent.agentCommissionFixedPrice === null || getNumericValue(values.forRent.agentCommissionFixedPrice) <= 0)
                    ) {
                        errors["forRent.agentCommissionPercentage"] = "Must provide either positive agent commission percentage or fixed price";
                        errors["forRent.agentCommissionFixedPrice"] = "Must provide either positive agent commission percentage or fixed price";
                        console.log("Validation Error: forRent.agentCommissionPercentage or forRent.agentCommissionFixedPrice is invalid", {
                            agentCommissionPercentage: values.forRent.agentCommissionPercentage,
                            agentCommissionFixedPrice: values.forRent.agentCommissionFixedPrice,
                        });
                    } else {
                        // Validate agent commission percentage is not negative or >100%
                        if (values.forRent.agentCommissionPercentage !== null) {
                            const commissionPercent = getNumericValue(values.forRent.agentCommissionPercentage);
                            if (commissionPercent < 0) {
                                errors["forRent.agentCommissionPercentage"] = "Agent commission percentage cannot be negative";
                            } else if (commissionPercent > 100) {
                                errors["forRent.agentCommissionPercentage"] = "Agent commission percentage cannot exceed 100%";
                            }
                        }
                        // Validate agent commission fixed price is not negative
                        if (values.forRent.agentCommissionFixedPrice !== null) {
                            const commissionFixed = getNumericValue(values.forRent.agentCommissionFixedPrice);
                            if (commissionFixed < 0) {
                                errors["forRent.agentCommissionFixedPrice"] = "Agent commission fixed price cannot be negative";
                            }
                        }
                    }
                }
                if (values.forRent.hasMonthlyMaintenance) {
                    if (values.forRent.monthlyMaintenanceAmount === null || getNumericValue(values.forRent.monthlyMaintenanceAmount) <= 0) {
                        errors["forRent.monthlyMaintenanceAmount"] = "Monthly maintenance amount is required and must be positive";
                        console.log("Validation Error: forRent.monthlyMaintenanceAmount is invalid", values.forRent.monthlyMaintenanceAmount);
                    }
                }
                if (values.forRent.utilitiesIncluded) {
                    if (!values.forRent.includedUtilities || values.forRent.includedUtilities.length === 0) {
                        errors["forRent.includedUtilities"] = "At least one utility must be selected if utilities are included";
                        console.log("Validation Error: forRent.includedUtilities is invalid", values.forRent.includedUtilities);
                    }
                }
                if (values.forRent.petsAllowed === null) {
                    errors["forRent.petsAllowed"] = "Pets allowed status is required";
                    console.log("Validation Error: forRent.petsAllowed is invalid", values.forRent.petsAllowed);
                }
                if (values.forRent.renovationAllowed === null) {
                    errors["forRent.renovationAllowed"] = "Renovation allowed status is required";
                    console.log("Validation Error: forRent.renovationAllowed is invalid", values.forRent.renovationAllowed);
                }
                if (values.forRent.smokingAllowed === null) {
                    errors["forRent.smokingAllowed"] = "Smoking allowed status is required";
                    console.log("Validation Error: forRent.smokingAllowed is invalid", values.forRent.smokingAllowed);
                }
                if (!values.forRent.propertyCommercialType) {
                    errors["forRent.propertyCommercialType"] = "Property commercial type is required";
                    console.log("Validation Error: forRent.propertyCommercialType is invalid", values.forRent.propertyCommercialType);
                }
                if (values.forRent.isUnitShared) {
                    if (!values.forRent.livingType) {
                        errors["forRent.livingType"] = "Living type is required for shared units";
                        console.log("Validation Error: forRent.livingType is invalid", values.forRent.livingType);
                    }
                    // Only validate sharedRoomBeds if livingType is not "Private room"
                    if (values.forRent.livingType !== "Private room" && 
                        (values.forRent.sharedRoomBeds === null || getNumericValue(values.forRent.sharedRoomBeds) <= 0)) {
                        errors["forRent.sharedRoomBeds"] = "Number of shared room beds is required and must be positive";
                        console.log("Validation Error: forRent.sharedRoomBeds is invalid", values.forRent.sharedRoomBeds);
                    }
                    if (!values.forRent.roommateGender) {
                        errors["forRent.roommateGender"] = "Roommate gender is required";
                        console.log("Validation Error: forRent.roommateGender is invalid", values.forRent.roommateGender);
                    }
                    if (values.forRent.numberOfRoommates === null || getNumericValue(values.forRent.numberOfRoommates) <= 0) {
                        errors["forRent.numberOfRoommates"] = "Number of roommates is required and must be positive";
                        console.log("Validation Error: forRent.numberOfRoommates is invalid", values.forRent.numberOfRoommates);
                    }
                }
            }

            if (values.shortTerm.enabled) {
                const shortTermPrice = getNumericValue(values.shortTerm.askingPrice);
                if (values.shortTerm.askingPrice === null || shortTermPrice <= 0) {
                    errors["shortTerm.askingPrice"] = "Short-term price is required and must be positive";
                    console.log("Validation Error: shortTerm.askingPrice is invalid", values.shortTerm.askingPrice);
                } else if (shortTermPrice > 100000000) {
                    errors["shortTerm.askingPrice"] = "Asking price cannot exceed 100,000,000";
                    console.log("Validation Error: shortTerm.askingPrice exceeds maximum", values.shortTerm.askingPrice);
                }
                if (values.shortTerm.requiresSecurityDeposit) {
                    // Check if deposits array exists and has at least one deposit
                    const deposits = values.shortTerm.deposits || [];
                    if (!Array.isArray(deposits) || deposits.length === 0) {
                        errors["shortTerm.deposits"] = "At least one deposit must be added when security deposit is required";
                        console.log("Validation Error: shortTerm.deposits is invalid - no deposits added", deposits);
                    }
                }
                if (values.shortTerm.requiresAdvancedPayment) {
                    if (
                        (values.shortTerm.advancedPaymentAmount === null || getNumericValue(values.shortTerm.advancedPaymentAmount) <= 0) &&
                        (values.shortTerm.advancedPaymentMonths === null || getNumericValue(values.shortTerm.advancedPaymentMonths) <= 0)
                    ) {
                        errors["shortTerm.advancedPaymentAmount"] = "Must provide either positive advanced payment amount or months";
                        errors["shortTerm.advancedPaymentMonths"] = "Must provide either positive advanced payment amount or months";
                        console.log("Validation Error: shortTerm.advancedPaymentAmount or shortTerm.advancedPaymentMonths is invalid", {
                            advancedPaymentAmount: values.shortTerm.advancedPaymentAmount,
                            advancedPaymentMonths: values.shortTerm.advancedPaymentMonths,
                        });
                    }
                }
                if (values.shortTerm.hasRealEstateAgent) {
                    if (
                        (values.shortTerm.agentCommissionPercentage === null || getNumericValue(values.shortTerm.agentCommissionPercentage) <= 0) &&
                        (values.shortTerm.agentCommissionFixedPrice === null || getNumericValue(values.shortTerm.agentCommissionFixedPrice) <= 0)
                    ) {
                        errors["shortTerm.agentCommissionPercentage"] = "Must provide either positive agent commission percentage or fixed price";
                        errors["shortTerm.agentCommissionFixedPrice"] = "Must provide either positive agent commission percentage or fixed price";
                        console.log("Validation Error: shortTerm.agentCommissionPercentage or shortTerm.agentCommissionFixedPrice is invalid", {
                            agentCommissionPercentage: values.shortTerm.agentCommissionPercentage,
                            agentCommissionFixedPrice: values.shortTerm.agentCommissionFixedPrice,
                        });
                    } else {
                        // Validate agent commission percentage is not negative or >100%
                        if (values.shortTerm.agentCommissionPercentage !== null) {
                            const commissionPercent = getNumericValue(values.shortTerm.agentCommissionPercentage);
                            if (commissionPercent < 0) {
                                errors["shortTerm.agentCommissionPercentage"] = "Agent commission percentage cannot be negative";
                            } else if (commissionPercent > 100) {
                                errors["shortTerm.agentCommissionPercentage"] = "Agent commission percentage cannot exceed 100%";
                            }
                        }
                        // Validate agent commission fixed price is not negative
                        if (values.shortTerm.agentCommissionFixedPrice !== null) {
                            const commissionFixed = getNumericValue(values.shortTerm.agentCommissionFixedPrice);
                            if (commissionFixed < 0) {
                                errors["shortTerm.agentCommissionFixedPrice"] = "Agent commission fixed price cannot be negative";
                            }
                        }
                    }
                }
                if (values.shortTerm.hasMonthlyMaintenance) {
                    if (values.shortTerm.monthlyMaintenanceAmount === null || getNumericValue(values.shortTerm.monthlyMaintenanceAmount) <= 0) {
                        errors["shortTerm.monthlyMaintenanceAmount"] = "Monthly maintenance amount is required and must be positive";
                        console.log("Validation Error: shortTerm.monthlyMaintenanceAmount is invalid", values.shortTerm.monthlyMaintenanceAmount);
                    }
                }
                if (values.shortTerm.utilitiesIncluded) {
                    if (!values.shortTerm.includedUtilities || values.shortTerm.includedUtilities.length === 0) {
                        errors["shortTerm.includedUtilities"] = "At least one utility must be selected if utilities are included";
                        console.log("Validation Error: shortTerm.includedUtilities is invalid", values.shortTerm.includedUtilities);
                    }
                }
                if (!values.shortTerm.minimumStay) {
                    errors["shortTerm.minimumStay"] = "Minimum stay is required";
                    console.log("Validation Error: shortTerm.minimumStay is invalid", values.shortTerm.minimumStay);
                } else {
                    // Validate minimum stay range: 1 night to 12 months
                    const minDays = convertStayToDays(values.shortTerm.minimumStay);
                    if (minDays === null) {
                        errors["shortTerm.minimumStay"] = "Invalid minimum stay format";
                    } else if (minDays < 1) {
                        errors["shortTerm.minimumStay"] = "Minimum stay must be at least 1 night";
                    } else if (minDays > 365) { // 12 months = ~365 days
                        errors["shortTerm.minimumStay"] = "Minimum stay cannot exceed 12 months";
                    }
                }
                if (!values.shortTerm.maximumStay) {
                    errors["shortTerm.maximumStay"] = "Maximum stay is required";
                    console.log("Validation Error: shortTerm.maximumStay is invalid", values.shortTerm.maximumStay);
                } else {
                    // Validate maximum stay >= minimum stay
                    if (values.shortTerm.minimumStay) {
                        const minDays = convertStayToDays(values.shortTerm.minimumStay);
                        const maxDays = convertStayToDays(values.shortTerm.maximumStay);
                        
                        if (minDays !== null && maxDays !== null) {
                            // If max is "No limit", it's always valid
                            if (maxDays === Infinity) {
                                // Valid - no limit is always >= min
                            } else if (maxDays < minDays) {
                                errors["shortTerm.maximumStay"] = "Max stay must be greater than or equal to min stay.";
                            }
                        }
                    }
                }
                if (values.shortTerm.petsAllowed === null) {
                    errors["shortTerm.petsAllowed"] = "Pets allowed status is required";
                    console.log("Validation Error: shortTerm.petsAllowed is invalid", values.shortTerm.petsAllowed);
                }
                if (values.shortTerm.renovationAllowed === null) {
                    errors["shortTerm.renovationAllowed"] = "Renovation allowed status is required";
                    console.log("Validation Error: shortTerm.renovationAllowed is invalid", values.shortTerm.renovationAllowed);
                }
                if (values.shortTerm.smokingAllowed === null) {
                    errors["shortTerm.smokingAllowed"] = "Smoking allowed status is required";
                    console.log("Validation Error: shortTerm.smokingAllowed is invalid", values.shortTerm.smokingAllowed);
                }
                if (!values.shortTerm.propertyCommercialType) {
                    errors["shortTerm.propertyCommercialType"] = "Property commercial type is required";
                    console.log("Validation Error: shortTerm.propertyCommercialType is invalid", values.shortTerm.propertyCommercialType);
                }
                if (values.shortTerm.isUnitShared) {
                    if (!values.shortTerm.livingType) {
                        errors["shortTerm.livingType"] = "Living type is required for shared units";
                        console.log("Validation Error: shortTerm.livingType is invalid", values.shortTerm.livingType);
                    }
                    // Only validate sharedRoomBeds if livingType is not "Private room"
                    if (values.shortTerm.livingType !== "Private room" && 
                        (values.shortTerm.sharedRoomBeds === null || getNumericValue(values.shortTerm.sharedRoomBeds) <= 0)) {
                        errors["shortTerm.sharedRoomBeds"] = "Number of shared room beds is required and must be positive";
                        console.log("Validation Error: shortTerm.sharedRoomBeds is invalid", values.shortTerm.sharedRoomBeds);
                    }
                    if (!values.shortTerm.roommateGender) {
                        errors["shortTerm.roommateGender"] = "Roommate gender is required";
                        console.log("Validation Error: shortTerm.roommateGender is invalid", values.shortTerm.roommateGender);
                    }
                    if (values.shortTerm.numberOfRoommates === null || getNumericValue(values.shortTerm.numberOfRoommates) <= 0) {
                        errors["shortTerm.numberOfRoommates"] = "Number of roommates is required and must be positive";
                        console.log("Validation Error: shortTerm.numberOfRoommates is invalid", values.shortTerm.numberOfRoommates);
                    }
                }
            }

            if (Object.keys(errors).length > 0) {
                console.log("All Validation Errors:", errors);
            }

            return errors;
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
                
                // Check if there's meaningful stay types data in Zustand store
                const hasStayTypesData = 
                    (state.stayTypes_forSale && typeof state.stayTypes_forSale === 'object' && state.stayTypes_forSale.enabled) ||
                    (state.stayTypes_forRent && typeof state.stayTypes_forRent === 'object' && state.stayTypes_forRent.enabled) ||
                    (state.stayTypes_shortTerm && typeof state.stayTypes_shortTerm === 'object' && state.stayTypes_shortTerm.enabled);

                if (hasStayTypesData) {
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

        // Get stay types data from Zustand
        const stayTypesData = getStayTypesData();
        
        // Check if Zustand has stay types data
        const hasData = 
            (stayTypesData.forSale && typeof stayTypesData.forSale === 'object' && stayTypesData.forSale.enabled) ||
            (stayTypesData.forRent && typeof stayTypesData.forRent === 'object' && stayTypesData.forRent.enabled) ||
            (stayTypesData.shortTerm && typeof stayTypesData.shortTerm === 'object' && stayTypesData.shortTerm.enabled);
        
        if (hasData) {
            const restoredValues = {
                forSale: stayTypesData.forSale || defaultInitialValues.forSale,
                forRent: stayTypesData.forRent || defaultInitialValues.forRent,
                shortTerm: stayTypesData.shortTerm || defaultInitialValues.shortTerm,
            };

            isRestoringRef.current = true;
            
            setTimeout(() => {
                form.setValues(restoredValues);
                initialValuesRef.current = JSON.parse(JSON.stringify(restoredValues));

                // Set active tab based on enabled stay types
                if (restoredValues.forSale?.enabled) setActiveTab("sale");
                else if (restoredValues.forRent?.enabled) setActiveTab("rent");
                else if (restoredValues.shortTerm?.enabled) setActiveTab("short");

                // Show notification only once
                if (!notificationShownRef.current) {
                    notifications.show({
                        title: 'Data Restored',
                        message: 'Your stay types data has been restored from saved cache.',
                        color: 'blue',
                        autoClose: 3000,
                    });
                    notificationShownRef.current = true;
                }

                hasHydrated.current = true;
                isRestoringRef.current = false;
            }, 0);
        } else {
            // If Zustand is empty, also check localStorage directly as fallback
            const zustandStoreKey = "user-listings-store";
            const zustandStoreData = localStorage.getItem(zustandStoreKey);
            
            if (zustandStoreData) {
                try {
                    const parsed = JSON.parse(zustandStoreData);
                    const state = parsed.state || parsed || {};
                    
                    const hasStateData = 
                        (state.stayTypes_forSale && typeof state.stayTypes_forSale === 'object' && state.stayTypes_forSale.enabled) ||
                        (state.stayTypes_forRent && typeof state.stayTypes_forRent === 'object' && state.stayTypes_forRent.enabled) ||
                        (state.stayTypes_shortTerm && typeof state.stayTypes_shortTerm === 'object' && state.stayTypes_shortTerm.enabled);
                    
                    if (hasStateData) {
                        const restoredValues = {
                            forSale: state.stayTypes_forSale || defaultInitialValues.forSale,
                            forRent: state.stayTypes_forRent || defaultInitialValues.forRent,
                            shortTerm: state.stayTypes_shortTerm || defaultInitialValues.shortTerm,
                        };

                        isRestoringRef.current = true;
                        
                        setTimeout(() => {
                            form.setValues(restoredValues);
                            initialValuesRef.current = JSON.parse(JSON.stringify(restoredValues));

                            // Set active tab based on enabled stay types
                            if (restoredValues.forSale?.enabled) setActiveTab("sale");
                            else if (restoredValues.forRent?.enabled) setActiveTab("rent");
                            else if (restoredValues.shortTerm?.enabled) setActiveTab("short");

                            // Sync back to Zustand store
                            setStayTypesData(restoredValues);

                            // Show notification only once
                            if (!notificationShownRef.current) {
                                notifications.show({
                                    title: 'Data Restored',
                                    message: 'Your stay types data has been restored from saved cache.',
                                    color: 'blue',
                                    autoClose: 3000,
                                });
                                notificationShownRef.current = true;
                            }

                            hasHydrated.current = true;
                            isRestoringRef.current = false;
                        }, 0);
                    }
                } catch (error) {
                    console.error("Error parsing Zustand store data for restore:", error);
                }
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Empty deps to run only once on mount

    /* ================= HYDRATE FROM EXISTING STAY TYPES ================= */
    useEffect(() => {
        // Priority: 1. Existing stay types from API, 2. Zustand (already handled above), 3. LocalStorage
        if (hasHydrated.current || isRestoringRef.current) return;

        if (existingStayTypes && existingStayTypes.length > 0) {
            // Helper to parse string values to numbers (for form inputs)
            const parseStringToNumber = (val) => {
                if (val === null || val === undefined || val === '') return null;
                if (typeof val === "number") return val;
                if (typeof val === "string") {
                    // Remove currency codes and extract number
                    const num = parseFloat(val.replace(/[^0-9.-]/g, ""));
                    return isNaN(num) ? null : num;
                }
                return null;
            };

            // Parse askingPrice from string like "3500USD" to number
            const parseAskingPrice = (price) => {
                if (!price) return null;
                return parseStringToNumber(price);
            };

            const formData = {
                forSale: { ...form.values.forSale, enabled: false, id: null },
                forRent: { ...form.values.forRent, enabled: false, id: null },
                shortTerm: { ...form.values.shortTerm, enabled: false, id: null },
            };

            existingStayTypes.forEach((stayType) => {

                // Handle availableFrom conversion
                let availableFromFormatted = "";
                if (stayType.availableFrom) {
                    if (typeof stayType.availableFrom === "string") {
                        // If it's a string, assume it's in YYYY-MM-DD format or similar
                        availableFromFormatted = stayType.availableFrom;
                    } else if (stayType.availableFrom instanceof Date && !isNaN(stayType.availableFrom)) {
                        // If it's a valid Date object, convert to YYYY-MM-DD
                        availableFromFormatted = stayType.availableFrom.toISOString().split('T')[0];
                    }
                }

                // Handle deposits array - if deposits exist, clear single deposit fields
                let depositType = null;
                let depositFixedPrice = null;
                let depositsArray = null;
                
                if (stayType.deposits && Array.isArray(stayType.deposits) && stayType.deposits.length > 0) {
                    // If deposits array exists, parse depositFixedPrice to numbers for form
                    depositsArray = stayType.deposits.map(deposit => ({
                        depositType: deposit.depositType,
                        depositFixedPrice: parseStringToNumber(deposit.depositFixedPrice), // Parse to number for form
                        currency: deposit.currency || stayType.currency || "USD"
                    }));
                    // Clear single deposit fields so they don't appear in input fields
                    depositType = null;
                    depositFixedPrice = null;
                } else {
                    // If no deposits array, use single deposit fields for backward compatibility
                    depositType = stayType.depositType || null;
                    depositFixedPrice = parseStringToNumber(stayType.depositFixedPrice); // Parse to number for form
                    depositsArray = null;
                }

                const formattedStayType = {
                    askingPrice: parseAskingPrice(stayType.askingPrice), // Parse from "3500USD" to 3500
                    currency: stayType.currency || "USD",
                    requiresSecurityDeposit: stayType.requiresSecurityDeposit || false,
                    depositPercentage: stayType.depositPercentage ?? null, // Already INTEGER
                    depositFixedPrice: depositFixedPrice, // Parsed to number for form
                    depositType: depositType,
                    deposits: depositsArray, // Array with parsed numbers
                    requiresAdvancedPayment: stayType.requiresAdvancedPayment || false,
                    advancedPaymentAmount: stayType.advancedPaymentAmount ?? null, // Already FLOAT
                    advancedPaymentMonths: stayType.advancedPaymentMonths ?? null, // Already INTEGER
                    hasRealEstateAgent: stayType.hasRealEstateAgent || false,
                    agentCommissionPercentage: stayType.agentCommissionPercentage ?? null, // Already FLOAT
                    agentCommissionFixedPrice: parseStringToNumber(stayType.agentCommissionFixedPrice), // Parse STRING to number
                    hasMonthlyMaintenance: stayType.hasMonthlyMaintenance || false,
                    monthlyMaintenanceAmount: parseStringToNumber(stayType.monthlyMaintenanceAmount), // Parse STRING to number
                    utilitiesIncluded: stayType.utilitiesIncluded || false,
                    includedUtilities: Array.isArray(stayType.includedUtilities) ? stayType.includedUtilities : [],
                    petsAllowed: stayType.petsAllowed ?? false,
                    renovationAllowed: stayType.renovationAllowed ?? false,
                    smokingAllowed: stayType.smokingAllowed ?? false,
                    propertyCommercialType: stayType.propertyCommercialType || "",
                    isUnitShared: stayType.isUnitShared || false,
                    livingType: stayType.livingType || "",
                    sharedRoomBeds: (() => {
                        const beds = stayType.sharedRoomBeds;
                        if (beds === null || beds === undefined) return null;
                        return typeof beds === 'number' ? beds : parseInt(beds) || null;
                    })(),
                    roommateGender: stayType.roommateGender || "",
                    numberOfRoommates: stayType.numberOfRoommates ?? null,
                };

                if (stayType.stayType === "sale") {
                    formData.forSale = {
                        ...formData.forSale,
                        id: stayType.id,
                        enabled: true,
                        ...formattedStayType,
                        availableFromToggle: stayType.availableFromToggle || false,
                        availableFrom: availableFromFormatted,
                        availableMonthsFromNow: (() => {
                            // If availableMonthsFromNow is already set, use it
                            if (stayType.availableMonthsFromNow !== null && stayType.availableMonthsFromNow !== undefined) {
                                return stayType.availableMonthsFromNow;
                            }
                            // If availableFrom is set but availableMonthsFromNow is not, calculate it
                            if (availableFromFormatted) {
                                try {
                                    const today = new Date();
                                    today.setHours(0, 0, 0, 0);
                                    const availableDate = new Date(availableFromFormatted);
                                    availableDate.setHours(0, 0, 0, 0);
                                    
                                    // Calculate months difference
                                    const monthsDiff = (availableDate.getFullYear() - today.getFullYear()) * 12 + 
                                                      (availableDate.getMonth() - today.getMonth());
                                    
                                    // Return the calculated months (ensure it's not negative)
                                    return Math.max(0, monthsDiff);
                                } catch (e) {
                                    console.error('Error calculating months from date:', e);
                                    return null;
                                }
                            }
                            return null;
                        })(),
                        hasMortgage: stayType.hasMortgage || false,
                        mortgageAmount: parseStringToNumber(stayType.mortgageAmount), // Parse STRING to number
                        mortgagePercentage: (() => {
                            // Helper to extract numeric value from string like "60000USD"
                            const getNumericValue = (val) => {
                                if (val === null || val === undefined || val === '') return 0;
                                if (typeof val === "number") return val;
                                if (typeof val === "string") return parseFloat(val.replace(/[^0-9.-]/g, "")) || 0;
                                return 0;
                            };
                            
                            // If mortgagePercentage is already set, use it
                            if (stayType.mortgagePercentage !== null && stayType.mortgagePercentage !== undefined) {
                                return stayType.mortgagePercentage;
                            }
                            
                            // If mortgageAmount and askingPrice exist, calculate percentage
                            if (stayType.mortgageAmount && stayType.askingPrice) {
                                const numAmount = getNumericValue(stayType.mortgageAmount);
                                const numAskingPrice = getNumericValue(stayType.askingPrice);
                                
                                if (numAmount > 0 && numAskingPrice > 0) {
                                    const calculatedPercentage = (numAmount / numAskingPrice) * 100;
                                    // Cap at 20% (as per business logic)
                                    return Math.min(calculatedPercentage, 20);
                                }
                            }
                            
                            return null;
                        })(),
                        hasDebtsRestrictions: stayType.hasDebtsRestrictions || false,
                        debtsRestrictionsAmount: parseStringToNumber(stayType.debtsRestrictionsAmount), // Parse STRING to number
                        includePrivateParking: stayType.includePrivateParking || false,
                        parkingSlots: stayType.parkingSlots ?? null,
                        includeStorageUnit: stayType.includeStorageUnit || false,
                        storageSize: stayType.storageSize ?? null,
                        storageSizeUnit: stayType.storageSizeUnit || "sqm", 
                        includeFurnitureAppliances: stayType.includeFurnitureAppliances || false,
                        // Handle furnitureDescription - keep as array (form component expects array)
                        furnitureDescription: Array.isArray(stayType.furnitureDescription) 
                            ? stayType.furnitureDescription 
                            : (stayType.furnitureDescription ? [stayType.furnitureDescription] : []),
                        hasSpecialRights: stayType.hasSpecialRights || false,
                        // Handle specialRightsDescription - keep as array (form component expects array)
                        specialRightsDescription: Array.isArray(stayType.specialRightsDescription) 
                            ? stayType.specialRightsDescription 
                            : (stayType.specialRightsDescription ? [stayType.specialRightsDescription] : []),
                        legalDocuments: stayType.legalDocuments || [],
                    };
                } else if (stayType.stayType === "rent") {
                    formData.forRent = {
                        ...formData.forRent,
                        id: stayType.id,
                        enabled: true,
                        ...formattedStayType,
                    };
                } else if (stayType.stayType === "short-term") {
                    formData.shortTerm = {
                        ...formData.shortTerm,
                        id: stayType.id,
                        enabled: true,
                        ...formattedStayType,
                        minimumStay: stayType.minimumStay || "",
                        maximumStay: stayType.maximumStay || "",
                    };
                }
            });

            console.log("Form data initialized from existingStayTypes:", formData);
            
            isRestoringRef.current = true;
            
            setTimeout(() => {
                form.setValues(formData);
                initialValuesRef.current = JSON.parse(JSON.stringify(formData));

                if (formData.forSale.enabled) setActiveTab("sale");
                else if (formData.forRent.enabled) setActiveTab("rent");
                else if (formData.shortTerm.enabled) setActiveTab("short");
                
                // Sync to Zustand
                setStayTypesData(formData);
                
                hasHydrated.current = true;
                isRestoringRef.current = false;
            }, 0);
        } else {
            // Check localStorage as fallback
            const savedData = localStorage.getItem(LOCALSTORAGE_KEY);
            if (savedData) {
                try {
                    const parsed = JSON.parse(savedData);
                    if (parsed.values) {
                        isRestoringRef.current = true;
                        
                        setTimeout(() => {
                            form.setValues(parsed.values);
                            initialValuesRef.current = JSON.parse(JSON.stringify(parsed.values));
                            
                            // Set active tab
                            if (parsed.values.forSale?.enabled) setActiveTab("sale");
                            else if (parsed.values.forRent?.enabled) setActiveTab("rent");
                            else if (parsed.values.shortTerm?.enabled) setActiveTab("short");
                            
                            // Sync to Zustand
                            setStayTypesData(parsed.values);
                            
                            hasHydrated.current = true;
                            isRestoringRef.current = false;
                        }, 0);
                    }
                } catch (error) {
                    console.error("Error parsing localStorage data:", error);
                    // For new properties, set initialValuesRef to the initial empty form state
                    initialValuesRef.current = JSON.parse(JSON.stringify(defaultInitialValues));
                    hasHydrated.current = true;
                }
            } else {
                // For new properties, set initialValuesRef to the initial empty form state
                // This ensures change detection works correctly for new stay types
                initialValuesRef.current = JSON.parse(JSON.stringify(defaultInitialValues));
                hasHydrated.current = true;
            }
        }
    }, [existingStayTypes, setStayTypesData]);

    /* ================= SYNC FORM → ZUSTAND + LOCALSTORAGE ================= */
    useEffect(() => {
        // Only sync if form has been hydrated to prevent overwriting Zustand data on initial load
        // Also skip if we're currently restoring data
        if (!hasHydrated.current || isRestoringRef.current) return;

        // Only sync if there's actual data to prevent overwriting with empty values
        const formValues = form.getValues();
        const hasFormData = 
            (formValues.forSale?.enabled) ||
            (formValues.forRent?.enabled) ||
            (formValues.shortTerm?.enabled);
        
        if (!hasFormData) return;

        // Sync to Zustand store
        setStayTypesData({
            forSale: formValues.forSale || defaultInitialValues.forSale,
            forRent: formValues.forRent || defaultInitialValues.forRent,
            shortTerm: formValues.shortTerm || defaultInitialValues.shortTerm,
        });

        // Save to localStorage as backup
        localStorage.setItem(
            LOCALSTORAGE_KEY,
            JSON.stringify({ values: formValues })
        );

        // Track unsaved changes
        setHasUnsavedChanges(true);
    }, [form.values, setStayTypesData]);

    // Validate form on value changes and update error state
    useEffect(() => {
        if (hasFormErrors) {
            const validation = form.validate();
            if (!validation.hasErrors) {
                setHasFormErrors(false);
            }
        }
    }, [form.values]);

    const deepEqual = (obj1, obj2) => {
        if (obj1 === obj2) return true;
        if (typeof obj1 !== "object" || typeof obj2 !== "object" || obj1 == null || obj2 == null) return false;

        const keys1 = Object.keys(obj1);
        const keys2 = Object.keys(obj2);

        if (keys1.length !== keys2.length) return false;

        for (const key of keys1) {
            if (!keys2.includes(key) || !deepEqual(obj1[key], obj2[key])) return false;
        }

        return true;
    };

    const hasChanges = () => {
        if (!initialValuesRef.current) return true;
        return JSON.stringify(form.values) !== JSON.stringify(initialValuesRef.current);
    };

    // Helper to normalize numeric values for comparison
    const normalizeValue = (val) => {
        if (val === null || val === undefined) return null;
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
            const num = parseFloat(val);
            return isNaN(num) ? val : num;
        }
        return val;
    };

    // Helper to normalize an object's numeric fields
    const normalizeStayTypeData = (data) => {
        if (!data || typeof data !== 'object') return data;
        const normalized = { ...data };
        // Normalize numeric fields that might be strings or numbers
        const numericFields = ['askingPrice', 'depositPercentage', 'depositFixedPrice', 
                              'advancedPaymentAmount', 'advancedPaymentMonths',
                              'agentCommissionPercentage', 'agentCommissionFixedPrice',
                              'monthlyMaintenanceAmount', 'mortgageAmount', 
                              'debtsRestrictionsAmount', 'parkingSlots', 'storageSize',
                              'sharedRoomBeds', 'numberOfRoommates', 'availableMonthsFromNow'];
        
        numericFields.forEach(field => {
            if (normalized[field] !== undefined && normalized[field] !== null) {
                normalized[field] = normalizeValue(normalized[field]);
            }
        });
        
        return normalized;
    };

    const hasStayTypeChanged = (stayTypeKey) => {
        if (!initialValuesRef.current) return true;
        // Use getValues() to ensure we get the latest form state
        const current = normalizeStayTypeData(form.getValues()[stayTypeKey]);
        const initial = normalizeStayTypeData(initialValuesRef.current[stayTypeKey]);
        // Deep comparison - if no initial data exists for this stay type, consider it changed
        if (!initial || (initial.enabled === false && current.enabled === true)) return true;
        return JSON.stringify(current) !== JSON.stringify(initial);
    };

    const prepareStayTypeData = (type, data) => {
        // Helper to parse numeric value
        const parseNumeric = (val) => {
            if (val === null || val === undefined || val === '') return null;
            if (typeof val === "number") return val;
            if (typeof val === "string") return parseFloat(val.replace(/[^0-9.-]/g, "")) || null;
            return null;
        };

        // Helper to ensure value is always a float (for FLOAT fields in DB)
        const toFloat = (val) => {
            if (val === null || val === undefined || val === '') return null;
            let num;
            if (typeof val === "number") {
                num = val;
            } else if (typeof val === "string") {
                // Remove any non-numeric characters except decimal point and minus sign
                const cleaned = val.replace(/[^0-9.-]/g, "");
                num = parseFloat(cleaned);
                if (isNaN(num)) return null;
            } else {
                return null;
            }
            // Ensure it's always a float type (JavaScript numbers are always floats)
            // Return the number as-is - JSON will serialize it correctly
            return num;
        };

        // Helper to convert to string (for STRING fields in DB)
        const toStringValue = (val) => {
            if (val === null || val === undefined || val === '') return null;
            if (typeof val === "string") {
                // Remove currency codes and extract number
                const num = parseFloat(val.replace(/[^0-9.-]/g, ""));
                return isNaN(num) ? null : num.toString();
            }
            if (typeof val === "number") return val.toString();
            return null;
        };

        // Helper to convert to integer (for INTEGER fields in DB)
        const toInteger = (val) => {
            if (val === null || val === undefined || val === '') return null;
            if (typeof val === "number") return Math.round(val);
            if (typeof val === "string") {
                const num = parseFloat(val.replace(/[^0-9.-]/g, ""));
                return isNaN(num) ? null : Math.round(num);
            }
            return null;
        };

        // Format askingPrice as string with currency (e.g., "3500USD")
        const formatAskingPrice = (price, currency) => {
            if (price === null || price === undefined) return null;
            const numPrice = parseNumeric(price);
            if (numPrice === null) return null;
            const currencyCode = currency || "USD";
            return `${Math.round(numPrice)}${currencyCode}`;
        };

        // Handle deposits array - send entire array if it exists
        let depositType = data.depositType || null;
        let depositFixedPrice = toStringValue(data.depositFixedPrice); // Convert to string
        let depositsArray = null;

        if (data.deposits && Array.isArray(data.deposits) && data.deposits.length > 0) {
            // Send the entire deposits array with proper formatting
            depositsArray = data.deposits.map(deposit => ({
                depositType: deposit.depositType,
                depositFixedPrice: toStringValue(deposit.depositFixedPrice), // Convert to string
                currency: deposit.currency || data.currency || "USD"
            }));
            
            // Also set single values from first deposit for backward compatibility
            const firstDeposit = data.deposits[0];
            depositType = firstDeposit.depositType || depositType;
            depositFixedPrice = toStringValue(firstDeposit.depositFixedPrice) || depositFixedPrice;
        } else if (data.depositFixedPrice) {
            // If no deposits array but depositFixedPrice exists, convert to string
            depositFixedPrice = toStringValue(data.depositFixedPrice);
        }

        const prepared = {
            stayType: type,
            askingPrice: formatAskingPrice(data.askingPrice, data.currency),
            currency: data.currency || "USD",
            requiresSecurityDeposit: data.requiresSecurityDeposit || false,
            depositPercentage: toInteger(data.depositPercentage), // Convert to INTEGER
            depositFixedPrice: depositFixedPrice, // STRING
            depositType: depositType,
            deposits: depositsArray || null, // JSON array or null
            hasRealEstateAgent: data.hasRealEstateAgent || false,
            agentCommissionPercentage: parseNumeric(data.agentCommissionPercentage), // FLOAT
            agentCommissionFixedPrice: toStringValue(data.agentCommissionFixedPrice), // STRING
            hasMonthlyMaintenance: data.hasMonthlyMaintenance || false,
            monthlyMaintenanceAmount: toStringValue(data.monthlyMaintenanceAmount), // STRING
            utilitiesIncluded: data.utilitiesIncluded || false,
            includedUtilities: Array.isArray(data.includedUtilities) ? data.includedUtilities : [],
            petsAllowed: data.petsAllowed || false,
            renovationAllowed: data.renovationAllowed || false,
            smokingAllowed: data.smokingAllowed || false,
            propertyCommercialType: data.propertyCommercialType || null,
            isUnitShared: data.isUnitShared || false,
            livingType: data.livingType || null,
            sharedRoomBeds: toInteger(data.sharedRoomBeds), // INTEGER
            numberOfRoommates: toInteger(data.numberOfRoommates), // INTEGER
            roommateGender: data.roommateGender || null,
        };

        // Advanced payment fields only for rent and short-term
        if (type === "rent" || type === "short-term") {
            prepared.requiresAdvancedPayment = data.requiresAdvancedPayment || false;
            // Always include these fields for rent and short-term (can be null if not required)
            // Use toFloat to ensure it's always a float value (e.g., 56 becomes 56.0)
            prepared.advancedPaymentAmount = toFloat(data.advancedPaymentAmount); // FLOAT (can be null)
            prepared.advancedPaymentMonths = toInteger(data.advancedPaymentMonths); // INTEGER (can be null)
        }

        if (type === "short-term") {
            prepared.minimumStay = data.minimumStay || null; // STRING
            prepared.maximumStay = data.maximumStay || null; // STRING
        }

        if (type === "sale") {
            prepared.availableFromToggle = data.availableFromToggle || false;
            prepared.availableFrom = data.availableFrom || null; // DATE (string format)
            prepared.availableMonthsFromNow = toInteger(data.availableMonthsFromNow); // INTEGER
            prepared.hasMortgage = data.hasMortgage || false;
            prepared.mortgageAmount = toStringValue(data.mortgageAmount); // STRING
            prepared.hasDebtsRestrictions = data.hasDebtsRestrictions || false;
            prepared.debtsRestrictionsAmount = toStringValue(data.debtsRestrictionsAmount); // STRING
            prepared.includePrivateParking = data.includePrivateParking || false;
            prepared.parkingSlots = toInteger(data.parkingSlots); // INTEGER
            prepared.includeStorageUnit = data.includeStorageUnit || false;
            prepared.storageSize = parseNumeric(data.storageSize); // FLOAT
            prepared.storageSizeUnit = data.storageSizeUnit || "sqm";
            prepared.includeFurnitureAppliances = data.includeFurnitureAppliances || false;
            // Ensure furnitureDescription is an array of strings (ARRAY(STRING) in DB)
            prepared.furnitureDescription = Array.isArray(data.furnitureDescription) 
                ? data.furnitureDescription.filter(item => item && item.trim() !== '')
                : (data.furnitureDescription && data.furnitureDescription.trim() !== '' ? [data.furnitureDescription] : null);
            prepared.hasSpecialRights = data.hasSpecialRights || false;
            // Ensure specialRightsDescription is an array of strings (ARRAY(STRING) in DB)
            prepared.specialRightsDescription = Array.isArray(data.specialRightsDescription) 
                ? data.specialRightsDescription.filter(item => item && item.trim() !== '')
                : (data.specialRightsDescription && data.specialRightsDescription.trim() !== '' ? [data.specialRightsDescription] : null);
            prepared.legalDocuments = Array.isArray(data.legalDocuments) ? data.legalDocuments : (data.legalDocuments ? [data.legalDocuments] : []);
        }

        return prepared;
    };

    const handleKeepData = () => {
        // Do nothing, keep Zustand + localStorage
        setShowReloadModal(false);
    };

    const handleDiscardData = () => {
        // Clear Zustand stay types data
        resetStayTypesData();

        // Remove component's localStorage
        localStorage.removeItem(LOCALSTORAGE_KEY);

        // Clear Zustand store's localStorage as well
        const zustandStoreKey = "user-listings-store";
        const zustandStoreData = localStorage.getItem(zustandStoreKey);
        if (zustandStoreData) {
            try {
                const parsed = JSON.parse(zustandStoreData);
                // Reset only stay types fields, keep other data if any
                parsed.state = {
                    ...parsed.state,
                    stayTypes_forSale: null,
                    stayTypes_forRent: null,
                    stayTypes_shortTerm: null,
                };
                localStorage.setItem(zustandStoreKey, JSON.stringify(parsed));
            } catch (error) {
                console.error("Error clearing Zustand store:", error);
                // If parsing fails, just remove the entire store
                localStorage.removeItem(zustandStoreKey);
            }
        }

        // Reset form
        form.setValues(defaultInitialValues);
        initialValuesRef.current = JSON.parse(JSON.stringify(defaultInitialValues));
        setActiveTab(null);

        setShowReloadModal(false);
    };

    const handleSaveAsDraft = async () => {
        // NO VALIDATION for draft
        try {
            const values = form.values;
            const hasExistingData = existingStayTypes && existingStayTypes.length > 0;

            // Check if at least one stay type is enabled
            const hasEnabledStayType = values.forSale.enabled || values.forRent.enabled || values.shortTerm.enabled;

            // If no existing data and no enabled stay types, show message
            if (!hasExistingData && !hasEnabledStayType) {
                notifications.show({
                    title: 'No Changes',
                    message: 'No changes detected to save.',
                    color: 'yellow',
                });
                return;
            }

            const stayTypesToSave = [];
            const stayTypesToUpdate = [];

            // Process enabled stay types (without validation)
            if (values.forSale.enabled) {
                const data = prepareStayTypeData("sale", values.forSale);
                if (values.forSale.id) {
                    stayTypesToUpdate.push({ stayTypeId: values.forSale.id, stayTypeData: data });
                } else {
                    stayTypesToSave.push(data);
                }
            }

            if (values.forRent.enabled) {
                const data = prepareStayTypeData("rent", values.forRent);
                if (values.forRent.id) {
                    stayTypesToUpdate.push({ stayTypeId: values.forRent.id, stayTypeData: data });
                } else {
                    stayTypesToSave.push(data);
                }
            }

            if (values.shortTerm.enabled) {
                const data = prepareStayTypeData("short-term", values.shortTerm);
                if (values.shortTerm.id) {
                    stayTypesToUpdate.push({ stayTypeId: values.shortTerm.id, stayTypeData: data });
                } else {
                    stayTypesToSave.push(data);
                }
            }

            // If existing data but no enabled stay types, show message
            if (hasExistingData && stayTypesToSave.length === 0 && stayTypesToUpdate.length === 0) {
                notifications.show({
                    title: 'No Changes',
                    message: 'No changes detected to save.',
                    color: 'yellow',
                });
                return;
            }

            // Save/update stay types with isDraft flag
            if (stayTypesToSave.length > 0) {
                await createStayTypes.mutateAsync({
                    propertyId: propertyId,
                    stayTypeData: stayTypesToSave,
                    isDraft: true
                });
            }
            for (const { stayTypeId, stayTypeData } of stayTypesToUpdate) {
                await updateStayType.mutateAsync({
                    propertyId: propertyId,
                    stayTypeId,
                    stayTypeData,
                    isDraft: true
                });
            }

            initialValuesRef.current = JSON.parse(JSON.stringify(values));
            setHasUnsavedChanges(false);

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

    const handleSubmit = async () => {
        // In uncontrolled mode, use form.values for reactive updates
        // Validate the form first
        const validation = form.validate();
        setHasFormErrors(validation.hasErrors);

        if (validation.hasErrors) {
            // Collect all error messages without breaking UI
            const errorMessages = [];
            if (validation.errors.general) {
                errorMessages.push(validation.errors.general);
            }

            // Collect errors for active tab only
            const activePrefix = activeTab === "sale" ? "forSale" : activeTab === "rent" ? "forRent" : "shortTerm";
            Object.keys(validation.errors).forEach((key) => {
                if (key.startsWith(activePrefix) && validation.errors[key]) {
                    errorMessages.push(validation.errors[key]);
                }
            });

            // Show notification with first few errors
            const errorSummary = errorMessages.length > 0
                ? errorMessages.slice(0, 3).join(", ") + (errorMessages.length > 3 ? ` and ${errorMessages.length - 3} more...` : "")
                : "Please fix the errors in the form before proceeding";

            notifications.show({
                title: "Validation Error",
                message: errorSummary,
                color: "red",
                autoClose: 5000,
            });
            return;
        }

        try {
            // Use form.getValues() to ensure we get the absolute latest form state
            const values = form.getValues();
            const stayTypesToSave = [];
            const stayTypesToUpdate = [];

            // Only include stay types that are enabled
            const isNewProperty = !existingStayTypes || existingStayTypes.length === 0;

            if (values.forSale.enabled) {
                const data = prepareStayTypeData("sale", values.forSale);
                if (values.forSale.id) {
                    // For existing stay types: only update if changed
                    if (hasStayTypeChanged("forSale")) {
                        stayTypesToUpdate.push({ stayTypeId: values.forSale.id, stayTypeData: data });
                    }
                } else {
                    // For new stay types: always save (no id means it's new)
                    stayTypesToSave.push(data);
                }
            }
            if (values.forRent.enabled) {
                const data = prepareStayTypeData("rent", values.forRent);
                if (values.forRent.id) {
                    // For existing stay types: only update if changed
                    if (hasStayTypeChanged("forRent")) {
                        stayTypesToUpdate.push({ stayTypeId: values.forRent.id, stayTypeData: data });
                    }
                } else {
                    // For new stay types: always save (no id means it's new)
                    stayTypesToSave.push(data);
                }
            }
            if (values.shortTerm.enabled) {
                const data = prepareStayTypeData("short-term", values.shortTerm);
                if (values.shortTerm.id) {
                    // For existing stay types: only update if changed
                    if (hasStayTypeChanged("shortTerm")) {
                        stayTypesToUpdate.push({ stayTypeId: values.shortTerm.id, stayTypeData: data });
                    }
                } else {
                    // For new stay types: always save (no id means it's new)
                    stayTypesToSave.push(data);
                }
            }

            // If no stay types are enabled, show error (this should be caught by validation, but double-check)
            if (!values.forSale.enabled && !values.forRent.enabled && !values.shortTerm.enabled) {
                notifications.show({
                    title: "Validation Error",
                    message: "At least one stay type must be enabled",
                    color: "red",
                });
                return;
            }

            // If no changes and we have existing data, just proceed
            if (stayTypesToSave.length === 0 && stayTypesToUpdate.length === 0 && existingStayTypes?.length > 0) {
                onNext();
                return;
            }

            // Safety check: If we have enabled stay types but nothing to save/update, 
            // ensure new stay types (no id) are always saved
            const hasEnabledStayTypes = values.forSale.enabled || values.forRent.enabled || values.shortTerm.enabled;
            if (hasEnabledStayTypes && stayTypesToSave.length === 0 && stayTypesToUpdate.length === 0) {
                // Check for new stay types that should be saved
                if (values.forSale.enabled && !values.forSale.id) {
                    stayTypesToSave.push(prepareStayTypeData("sale", values.forSale));
                }
                if (values.forRent.enabled && !values.forRent.id) {
                    stayTypesToSave.push(prepareStayTypeData("rent", values.forRent));
                }
                if (values.shortTerm.enabled && !values.shortTerm.id) {
                    stayTypesToSave.push(prepareStayTypeData("short-term", values.shortTerm));
                }

                // If still nothing to save after checking, and we have existing data, just proceed
                if (stayTypesToSave.length === 0 && stayTypesToUpdate.length === 0 && existingStayTypes?.length > 0) {
                    onNext();
                    return;
                }
            }

            // Save or update stay types
            if (stayTypesToSave.length > 0) {
                await createStayTypes.mutateAsync({
                    propertyId: propertyId,
                    stayTypeData: stayTypesToSave,
                });
            }
            for (const { stayTypeId, stayTypeData } of stayTypesToUpdate) {
                await updateStayType.mutateAsync({
                    propertyId: propertyId,
                    stayTypeId,
                    stayTypeData,
                });
            }

            // Update initial values reference after successful save
            initialValuesRef.current = JSON.parse(JSON.stringify(values));

            // Only show success notification if we actually saved/updated something
            if (stayTypesToSave.length > 0 || stayTypesToUpdate.length > 0) {
                notifications.show({
                    title: "Success",
                    message: "Stay types updated successfully",
                    color: "green",
                });
            }

            // Always proceed to next step
            onNext();
        } catch (error) {
            console.error("Failed to submit stay types:", error);
            notifications.show({
                title: "Error",
                message: error.message || "Failed to submit stay types",
                color: "red",
            });
        }
    };

    const handleCheckboxChange = (type, checked) => {
        const prefix = type === "forSale" ? "forSale" : type === "forRent" ? "forRent" : "shortTerm";
        form.setFieldValue(`${prefix}.enabled`, checked);
        if (checked) {
            setActiveTab(type === "forSale" ? "sale" : type === "forRent" ? "rent" : "short");
        } else if (
            !checked &&
            activeTab === (type === "forSale" ? "sale" : type === "forRent" ? "rent" : "short")
        ) {
            const values = form.values;
            // Check enabled state considering the change we just made
            const forSaleEnabled = type === "forSale" ? checked : values.forSale.enabled;
            const forRentEnabled = type === "forRent" ? checked : values.forRent.enabled;
            const shortTermEnabled = type === "shortTerm" ? checked : values.shortTerm.enabled;
            
            if (forSaleEnabled && type !== "forSale") setActiveTab("sale");
            else if (forRentEnabled && type !== "forRent") setActiveTab("rent");
            else if (shortTermEnabled && type !== "shortTerm") setActiveTab("short");
            else setActiveTab(null);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="flex flex-col items-center">
                    <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mb-4"></div>
                    <div className="text-lg text-gray-600">Loading Stay Types...</div>
                </div>
            </div>
        );
    }

    const isSubmitting = createStayTypes.isPending || updateStayType.isPending;

    return (
        <div className="w-full mx-auto mt-3">
            <div>
                <div className="mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Stay Type</h2>
                    <p className="text-[16px] text-[#6B7280] font-normal leading-[24px]">
                        Essential details about the Stay type
                    </p>
                </div>

                {form.errors.general && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                        {form.errors.general}
                    </div>
                )}

                <div className="mb-6">
                    <div className="flex gap-4 border-b border-[#CBD5E1]">
                        <Checkbox
                            checked={form.values.forSale.enabled}
                            onChange={(e) => handleCheckboxChange("forSale", e.currentTarget.checked)}
                            label="For Sale"
                            styles={{
                                root: { marginBottom: 0 },
                                label: { fontWeight: 'bold' }
                            }}
                            classNames={{
                                root:
                                    form.values.forSale.enabled && activeTab === "sale"
                                        ? "bg-[#EBFEFF] font-bold text-white p-2 border-b-2 border-[#10D1FC] mb-0"
                                        : "text-gray-700 font-bold p-2 rounded-lg mb-0",
                            }}
                        />
                        <Checkbox
                            checked={form.values.forRent.enabled}
                            onChange={(e) => handleCheckboxChange("forRent", e.currentTarget.checked)}
                            label="For Rent"
                            styles={{
                                root: { marginBottom: 0 },
                                label: { fontWeight: 'bold' }
                            }}
                            classNames={{
                                root:
                                    form.values.forRent.enabled && activeTab === "rent"
                                        ? "bg-[#EBFEFF] text-white p-2 border-b-2 border-[#10D1FC] mb-0"
                                        : "text-gray-700 p-2 rounded-lg mb-0",
                            }}
                        />
                        <Checkbox
                            checked={form.values.shortTerm.enabled}
                            onChange={(e) => handleCheckboxChange("shortTerm", e.currentTarget.checked)}
                            label="Short Term"
                            styles={{
                                root: { marginBottom: 0 },
                                label: { fontWeight: 'bold' }
                            }}
                            classNames={{
                                root:
                                    form.values.shortTerm.enabled && activeTab === "short"
                                        ? "bg-[#EBFEFF] text-white p-2 border-b-2 border-[#10D1FC] mb-0"
                                        : "text-gray-700 p-2 rounded-lg mb-0",
                            }}
                        />
                    </div>
                </div>

                {activeTab === null && (
                    <div className="mb-8">
                        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-8">
                            <div className="flex flex-col items-center justify-center text-center">
                                <div className="w-16 h-16 bg-[#F0F9FF] rounded-full flex items-center justify-center mb-4">
                                    <svg
                                        className="w-8 h-8 text-[#10D1FC]"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                        />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-[#1E293B] mb-2">
                                    Select at least one stay type to proceed
                                </h3>
                                <p className="text-[16px] text-[#6B7280] font-normal leading-[24px] max-w-md">
                                    Please choose at least one stay type (For Sale, For Rent, or Short Term) to continue with your listing.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "sale" && (
                    <div className="mb-8">
                        <ForSaleTab form={form} />
                    </div>
                )}

                {activeTab === "rent" && (
                    <div className="mb-8">
                        <ForRentTab form={form} />
                    </div>
                )}

                {activeTab === "short" && (
                    <div className="mb-8">
                        <ShortTermTab form={form} />
                    </div>
                )}

                <div className="flex items-center justify-between">
                    <Button
                        styles={{
                            root: { border: "1px solid #CBD5E1", background: "white", color: "#475569" },
                        }}
                        leftSection={<IconArrowLeft size={16} />}
                        onClick={onBack}
                        disabled={isSubmitting}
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
                                root: { border: "1px solid #CBD5E1", background: "white", color: "#475569" },
                            }}
                            leftSection={<IconDeviceFloppy size={16} />}
                            onClick={handleSaveAsDraft}
                            className={classesBtn.buttonBackDraft}
                            disabled={isSubmitting}
                        >
                            Save
                        </Button>

                        <Button
                            styles={{
                                root: { border: "1px solid #10D1FC", background: "#10D1FC", color: "#fff" },
                            }}
                            rightSection={<IconArrowRight size={16} />}
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className={classesBtn.buttonNext}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>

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
                        Stay Types Changes
                    </h3>

                    <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                        You have previous stay types data in the cache.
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

export default StayTypesStep;