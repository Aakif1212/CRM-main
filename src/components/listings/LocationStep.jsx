import React, { useEffect, useRef, forwardRef, useMemo, useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { TextInput, Button, Paper, Grid, Select, Popover, ScrollArea, NumberInput, Modal } from '@mantine/core';
import { IconMapPin, IconArrowLeft, IconArrowRight, IconDeviceFloppy } from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { useCreateProperty, useUpdateProperty } from '../../hooks/useProperties';
import classes from '../../styles/Demo.module.css';
import classesBtn from '../../styles/Button.module.css';
import { notifications } from "@mantine/notifications";
import { useAuth } from '../../providers/AuthProvider';
import { getCountriesFromPhoneLib } from '../../utils/countryDataFromPhoneLib';
import { City } from 'country-state-city';
import LocationStepMap from './Locationstepmap';
import { fetchStreets, fetchStreetNumbers, getStreetCoordinates } from '../../utils/mapboxGeocoding';
import appConfig from '../../../appConfig';
import { API } from '../../API';
import { useListingsStore } from '../../stores/useListingsStore';

const CountrySelectItem = forwardRef(({ label, flag, countryCode, code, ...others }, ref) => {
    return (
        <div ref={ref} {...others}>
            <div style={{ display: 'flex', alignItems: 'center', padding: '8px 12px' }}>
                {flag && <span style={{ marginRight: '10px', fontSize: '20px' }}>{flag}</span>}
                <span style={{ flex: 1 }}>{label || 'Unknown'}</span>
                {code && <span style={{ color: '#64748B', fontSize: '14px', marginRight: '8px' }}>{code}</span>}
                {countryCode && <span style={{ color: '#64748B', fontSize: '14px' }}>{countryCode}</span>}
            </div>
        </div>
    );
});

const LocationStep = ({ propertyId, setPropertyId, onNext, onBack, listing, mode, userId, activeStep = 0 }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const { user } = useAuth();
    /* ================= ZUSTAND ================= */
    const {
        location_country,
        location_city,
        location_streetAddress,
        location_street_number,
        location_postalCode,
        location_neighborhood,
        location_latitude,
        location_longitude,
        setLocation_country,
        setLocation_city,
        setLocation_streetAddress,
        setLocation_street_number,
        setLocation_postalCode,
        setLocation_neighborhood,
        setLocation_latitude,
        setLocation_longitude,
        resetLocationData,
        setCurrent_propertyId,
    } = useListingsStore();
    const hasHydrated = useRef(false);
    const hasCheckedForSavedData = useRef(false);
    const hasShownRestoreAlert = useRef(false);
    const isRestoringRef = useRef(false);
    
    // Reset hydration flag on mount to allow re-hydration when navigating back
    useEffect(() => {
        // Reset on mount to allow re-hydration
        hasHydrated.current = false;
        hasShownRestoreAlert.current = false;
        isRestoringRef.current = false;
    }, []);

    /* ================= CHECK FOR SAVED DATA ON PAGE LOAD ================= */
    useEffect(() => {
        if (hasCheckedForSavedData.current) return;

        // Check if Zustand store has data in localStorage
        const zustandStoreKey = "user-listings-store";
        const zustandStoreData = localStorage.getItem(zustandStoreKey);

        if (zustandStoreData) {
            try {
                const parsed = JSON.parse(zustandStoreData);
                // Zustand persist stores data as { state: {...}, version: 0 }
                const state = parsed.state || parsed || {};
                
                // Check if there's meaningful location data in Zustand store
                const hasLocationData = 
                    (state.location_country && String(state.location_country).trim() !== "") ||
                    (state.location_city && String(state.location_city).trim() !== "") ||
                    (state.location_streetAddress && String(state.location_streetAddress).trim() !== "");

                if (hasLocationData) {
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

        // Always check Zustand store when component mounts or when navigating back
        // Reset hydration flag to allow re-hydration when navigating back
        if (hasHydrated.current && !location_country && !location_city) {
            // If we've hydrated but Zustand is empty, allow re-hydration
            hasHydrated.current = false;
        }

        // Check if Zustand has location data
        if (location_country || location_city || location_streetAddress) {
            const restoredValues = {
                country: location_country || "",
                city: location_city || "",
                streetAddress: location_streetAddress || "",
                streetNumber: location_street_number || "",
                postalCode: location_postalCode || "",
                neighborhood: location_neighborhood || "",
            };

            // Only restore if there's actual data
            const hasData = Object.values(restoredValues).some(val => val && String(val).trim() !== "");
            
            if (hasData) {
                isRestoringRef.current = true;
                
                // Use setTimeout to ensure form is ready
                setTimeout(() => {
                    form.setValues(restoredValues);

                    if (location_latitude && location_longitude) {
                        setCoordinates({
                            latitude: location_latitude,
                            longitude: location_longitude,
                        });
                    }

                    // Show alert that data was restored
                    if (!hasShownRestoreAlert.current) {
                        notifications.show({
                            title: 'Data Restored',
                            message: 'Your location data has been restored from saved cache.',
                            color: 'blue',
                            autoClose: 3000,
                        });
                        hasShownRestoreAlert.current = true;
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
                    
                    if (state.location_country || state.location_city || state.location_streetAddress) {
                        const restoredValues = {
                            country: state.location_country || "",
                            city: state.location_city || "",
                            streetAddress: state.location_streetAddress || "",
                            streetNumber: state.location_street_number || "",
                            postalCode: state.location_postalCode || "",
                            neighborhood: state.location_neighborhood || "",
                        };

                        const hasData = Object.values(restoredValues).some(val => val && String(val).trim() !== "");
                        
                        if (hasData) {
                            isRestoringRef.current = true;
                            
                            setTimeout(() => {
                                form.setValues(restoredValues);

                                if (state.location_latitude && state.location_longitude) {
                                    setCoordinates({
                                        latitude: state.location_latitude,
                                        longitude: state.location_longitude,
                                    });
                                }

                                // Sync back to Zustand store
                                setLocation_country(state.location_country || "");
                                setLocation_city(state.location_city || "");
                                setLocation_streetAddress(state.location_streetAddress || "");
                                setLocation_street_number(state.location_street_number || "");
                                setLocation_postalCode(state.location_postalCode || "");
                                setLocation_neighborhood(state.location_neighborhood || "");
                                if (state.location_latitude && state.location_longitude) {
                                    setLocation_latitude(state.location_latitude);
                                    setLocation_longitude(state.location_longitude);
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
        location_country,
        location_city,
        location_streetAddress,
        location_street_number,
        location_postalCode,
        location_neighborhood,
        location_latitude,
        location_longitude,
        setLocation_country,
        setLocation_city,
        setLocation_streetAddress,
        setLocation_street_number,
        setLocation_postalCode,
        setLocation_neighborhood,
        setLocation_latitude,
        setLocation_longitude,
    ]);
    /* ================= LOCALSTORAGE KEYS ================= */
    const LOCALSTORAGE_KEY = propertyId ? `property-${propertyId}-location` : 'property-temp-location';



    const createProperty = useCreateProperty(userId);
    const updateProperty = useUpdateProperty();
    const initialValuesRef = useRef(null);

    // State for country and city popovers
    const [countryModalOpened, setCountryModalOpened] = useState(false);
    const [cityModalOpened, setCityModalOpened] = useState(false);
    const [availableStreets, setAvailableStreets] = useState([]);
    const [availableStreetNumbers, setAvailableStreetNumbers] = useState([]);
    const [isLoadingStreets, setIsLoadingStreets] = useState(false);
    const [isLoadingStreetNumbers, setIsLoadingStreetNumbers] = useState(false);
    const [isLoadingNeighborhoods, setIsLoadingNeighborhoods] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [showReloadModal, setShowReloadModal] = useState(false);

    // Debounce refs
    const streetSearchTimerRef = useRef(null);
    const streetNumberSearchTimerRef = useRef(null);

    // State for coordinates
    const [coordinates, setCoordinates] = useState({
        latitude: null,
        longitude: null
    });

    // Get dashboard path based on user role
    const getDashboardPath = () => {
        if (user?.role === 'superadmin') {
            return '/superadmin/listings-projects';
        } else if (user?.role === 'private-owner') {
            return '/private-owner/dashboard';
        } else if (user?.role === 'developer') {
            return '/developer/dashboard';
        }
        return '/agent/dashboard';
    };

    // Get countries from utility function with flags and codes
    const countries = useMemo(() => getCountriesFromPhoneLib(), []);

    const form = useForm({
        initialValues: {
            country: '',
            city: '',
            streetAddress: '',
            streetNumber: '',
            postalCode: '',
            neighborhood: '',
        },
        validate: {
            country: (val) =>
                !val.trim()
                    ? 'Country is required'
                    : val.length > 100
                        ? 'Country name cannot exceed 100 characters'
                        : null,
            city: (val) =>
                !val.trim()
                    ? 'City is required'
                    : val.length > 100
                        ? 'City name cannot exceed 100 characters'
                        : null,
            streetAddress: (val) =>
                !val.trim()
                    ? 'Street address is required'
                    : val.length > 200
                        ? 'Street address cannot exceed 200 characters'
                        : null,
            streetNumber: (val) =>
                val && val.length > 20 ? 'Street number cannot exceed 20 characters' : null,
            postalCode: (val) =>
                val && val.length > 20 ? 'Postal code cannot exceed 20 characters' : null,
            neighborhood: (val) =>
                !val.trim()
                    ? 'Neighborhood is required'
                    : val.length > 100
                        ? 'Neighborhood name cannot exceed 100 characters'
                        : null,
        },
    });

    /* ================= HYDRATE LOCALSTORAGE ================= */
    useEffect(() => {
        // Priority: 1. Listing data, 2. LocalStorage, 3. Zustand (already handled above)
        if (hasHydrated.current || isRestoringRef.current) return;

        if (listing) {
            const values = {
                country: listing.country || '',
                city: listing.city || '',
                streetAddress: listing.streetAddress || '',
                streetNumber: listing.streetNumber || '',
                postalCode: listing.postalCode || '',
                neighborhood: listing.neighborhood || '',
            };
            
            // Check if listing has actual data
            const hasListingData = Object.values(values).some(val => val && String(val).trim() !== "");
            
            if (hasListingData) {
                isRestoringRef.current = true;
                
                setTimeout(() => {
                    form.setValues(values);
                    initialValuesRef.current = values;

                    if (listing.latitude && listing.longitude) {
                        setCoordinates({
                            latitude: listing.latitude,
                            longitude: listing.longitude
                        });
                    }
                    
                    // Sync to Zustand
                    setLocation_country(values.country);
                    setLocation_city(values.city);
                    setLocation_streetAddress(values.streetAddress);
                    setLocation_street_number(values.streetNumber);
                    setLocation_postalCode(values.postalCode);
                    setLocation_neighborhood(values.neighborhood);
                    if (listing.latitude && listing.longitude) {
                        setLocation_latitude(listing.latitude);
                        setLocation_longitude(listing.longitude);
                    }
                    
                    hasHydrated.current = true;
                    isRestoringRef.current = false;
                }, 0);
            }
        } else {
            // Check localStorage as fallback (only if Zustand restore didn't work)
            const savedData = localStorage.getItem(LOCALSTORAGE_KEY);
            if (savedData) {
                try {
                    const parsed = JSON.parse(savedData);
                    if (parsed.values) {
                        const hasData = Object.values(parsed.values || {}).some(val => val && String(val).trim() !== "");
                        
                        if (hasData) {
                            isRestoringRef.current = true;
                            
                            setTimeout(() => {
                                form.setValues(parsed.values || {});
                                setCoordinates(parsed.coordinates || { latitude: null, longitude: null });
                                
                                // Sync to Zustand
                                const values = parsed.values || {};
                                setLocation_country(values.country || "");
                                setLocation_city(values.city || "");
                                setLocation_streetAddress(values.streetAddress || "");
                                setLocation_street_number(values.streetNumber || "");
                                setLocation_postalCode(values.postalCode || "");
                                setLocation_neighborhood(values.neighborhood || "");
                                if (parsed.coordinates?.latitude && parsed.coordinates?.longitude) {
                                    setLocation_latitude(parsed.coordinates.latitude);
                                    setLocation_longitude(parsed.coordinates.longitude);
                                }
                                
                                hasHydrated.current = true;
                                isRestoringRef.current = false;
                            }, 0);
                        }
                    }
                } catch (error) {
                    console.error("Error parsing localStorage data:", error);
                }
            }
        }
    }, [listing, setLocation_country, setLocation_city, setLocation_streetAddress, setLocation_street_number, setLocation_postalCode, setLocation_neighborhood, setLocation_latitude, setLocation_longitude]);


    /* ================= SYNC FORM → ZUSTAND + LOCALSTORAGE ================= */
    useEffect(() => {
        // Only sync if form has been hydrated to prevent overwriting Zustand data on initial load
        // Also skip if we're currently restoring data
        if (!hasHydrated.current || isRestoringRef.current) return;

        // Only sync if there's actual data to prevent overwriting with empty values
        const hasFormData = form.values.country || form.values.city || form.values.streetAddress;
        if (!hasFormData) return;

        setLocation_country(form.values.country);
        setLocation_city(form.values.city);
        setLocation_streetAddress(form.values.streetAddress);
        setLocation_street_number(form.values.streetNumber);
        setLocation_postalCode(form.values.postalCode);
        setLocation_neighborhood(form.values.neighborhood);

        // Save to localStorage
        localStorage.setItem(
            LOCALSTORAGE_KEY,
            JSON.stringify({ values: form.values, coordinates })
        );

        // Track unsaved changes
        setHasUnsavedChanges(true);
    }, [form.values, coordinates, setLocation_country, setLocation_city, setLocation_streetAddress, setLocation_street_number, setLocation_postalCode, setLocation_neighborhood]);

    /* ================= SYNC COORDS → ZUSTAND + LOCALSTORAGE ================= */
    useEffect(() => {
        // Only sync if form has been hydrated to prevent overwriting Zustand data on initial load
        // Also skip if we're currently restoring data
        if (!hasHydrated.current || isRestoringRef.current) return;

        if (coordinates.latitude && coordinates.longitude) {
            setLocation_latitude(coordinates.latitude);
            setLocation_longitude(coordinates.longitude);

            localStorage.setItem(
                LOCALSTORAGE_KEY,
                JSON.stringify({ values: form.values, coordinates })
            );

            // Track unsaved changes
            setHasUnsavedChanges(true);
        }
    }, [coordinates, form.values, setLocation_latitude, setLocation_longitude]);

    /* ================= PAGE RELOAD ALERT ================= */
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = ''; // Chrome requires returnValue to be set

                // Modern browsers show their own message, but we set this for compatibility
                return '';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [hasUnsavedChanges]);

    /* ================= RESTORE COORDS ================= */
    useEffect(() => {
        // Only restore if form has been hydrated and coordinates are not already set
        if (!hasHydrated.current) return;
        
        if (location_latitude && location_longitude && 
            (!coordinates.latitude || !coordinates.longitude ||
             coordinates.latitude !== location_latitude || 
             coordinates.longitude !== location_longitude)) {
            setCoordinates({
                latitude: location_latitude,
                longitude: location_longitude,
            });
        }
    }, [location_latitude, location_longitude]);

    // Get selected country for display
    const selectedCountryData = useMemo(() => {
        if (!form.values.country || !countries.length) return null;
        return countries.find(c => c.label === form.values.country);
    }, [form.values.country, countries]);

    // Filter countries based on input value
    const filteredCountries = useMemo(() => {
        const searchQuery = form.values.country?.toLowerCase() || '';
        if (!searchQuery.trim()) return countries;
        return countries.filter(country =>
            country.label.toLowerCase().includes(searchQuery) ||
            country.code.toLowerCase().includes(searchQuery) ||
            country.value.toLowerCase().includes(searchQuery)
        );
    }, [countries, form.values.country]);

    // Get cities for selected country
    const getCitiesForCountry = (countryName) => {
        if (!countryName || !countries.length) return [];

        const countryData = countries.find(c => c.label === countryName);
        if (!countryData) return [];

        const countryCode = countryData.value || countryData.code;
        if (!countryCode) return [];

        try {
            const cities = City.getCitiesOfCountry(countryCode);
            const uniqueCities = Array.from(new Set(cities.map(c => c.name)))
                .map(name => ({
                    value: name,
                    label: name
                }))
                .sort((a, b) => a.label.localeCompare(b.label));
            return uniqueCities;
        } catch (error) {
            console.error('Error fetching cities:', error);
            return [];
        }
    };

    // Get cities for the selected country
    const availableCities = useMemo(() => {
        if (!form.values.country) return [];
        return getCitiesForCountry(form.values.country);
    }, [form.values.country, countries]);

    // Filter cities based on input value
    const filteredCities = useMemo(() => {
        const searchQuery = form.values.city?.toLowerCase() || '';
        if (!searchQuery.trim()) return availableCities;
        return availableCities.filter(city =>
            city.label.toLowerCase().includes(searchQuery) ||
            city.value.toLowerCase().includes(searchQuery)
        );
    }, [availableCities, form.values.city]);

    // Fetch streets when street input changes
    useEffect(() => {
        if (streetSearchTimerRef.current) {
            clearTimeout(streetSearchTimerRef.current);
        }

        if (!form.values.country || !form.values.city) {
            setAvailableStreets([]);
            return;
        }

        const query = form.values.streetAddress?.trim() || '';

        // If query is too short, clear results but don't search
        if (query.length < 1) {
            setAvailableStreets([]);
            return;
        }

        setIsLoadingStreets(true);
        streetSearchTimerRef.current = setTimeout(async () => {
            const streets = await fetchStreets(
                query,
                form.values.city,
                form.values.country
            );
            setAvailableStreets(streets);
            setIsLoadingStreets(false);
        }, 300); // Reduced debounce for faster response

        return () => {
            if (streetSearchTimerRef.current) {
                clearTimeout(streetSearchTimerRef.current);
            }
        };
    }, [form.values.streetAddress, form.values.city, form.values.country]);

    // Fetch all available street numbers when street is selected
    useEffect(() => {
        if (!form.values.country || !form.values.city || !form.values.streetAddress) {
            setAvailableStreetNumbers([]);
            return;
        }

        // Fetch all available street numbers for the selected street
        setIsLoadingStreetNumbers(true);
        fetchStreetNumbers(
            form.values.streetAddress,
            form.values.city,
            form.values.country
        )
            .then(numbers => {
                setAvailableStreetNumbers(numbers);
                setIsLoadingStreetNumbers(false);
            })
            .catch(error => {
                console.error('Error fetching street numbers:', error);
                setAvailableStreetNumbers([]);
                setIsLoadingStreetNumbers(false);
            });
    }, [form.values.streetAddress, form.values.city, form.values.country]);

    // Fetch neighborhood from API when country, city, and street are available - Auto-fill neighborhood
    useEffect(() => {
        if (!form.values.country || !form.values.city || !form.values.streetAddress) {
            return;
        }

        // Debounce the API call
        const timer = setTimeout(async () => {
            setIsLoadingNeighborhoods(true);
            try {
                // First, get coordinates from street address
                const streetCoords = await getStreetCoordinates(
                    form.values.streetAddress,
                    form.values.city,
                    form.values.country
                );

                if (!streetCoords || !streetCoords.latitude || !streetCoords.longitude) {
                    setIsLoadingNeighborhoods(false);
                    return;
                }

                // Update coordinates state
                setCoordinates({
                    latitude: streetCoords.latitude,
                    longitude: streetCoords.longitude
                });

                // Call the API with the coordinates
                const response = await API.get('/neighborhoods', {
                    params: {
                        country: form.values.country,
                        latitude: streetCoords.latitude,
                        longitude: streetCoords.longitude
                    }
                });

                // Auto-populate neighborhood field with API response
                // Handle the API response structure: response.data.data.currentArea
                if (response.data && response.data.data) {
                    let neighborhoodValue = null;
                    const data = response.data.data;

                    // Check for currentArea with fname_ltn (Latin/English name) - preferred
                    if (data.currentArea && data.currentArea.fname_ltn) {
                        neighborhoodValue = data.currentArea.fname_ltn;
                    }
                    // Fallback to Hebrew name if Latin name not available
                    else if (data.currentArea && data.currentArea.fname) {
                        neighborhoodValue = data.currentArea.fname;
                    }
                    // Check if response.data is an object with neighborhood property (legacy format)
                    else if (data.neighborhood) {
                        neighborhoodValue = data.neighborhood;
                    }
                    // Check if response.data is an object with name property (legacy format)
                    else if (data.name) {
                        neighborhoodValue = data.name;
                    }
                    // Check if response.data is a string (legacy format)
                    else if (typeof data === 'string') {
                        neighborhoodValue = data;
                    }
                    // Check if response.data is an array with first item (legacy format)
                    else if (Array.isArray(data) && data.length > 0) {
                        const firstItem = data[0];
                        neighborhoodValue = typeof firstItem === 'string'
                            ? firstItem
                            : (firstItem.neighborhood || firstItem.name || firstItem);
                    }

                    // Auto-fill the neighborhood field
                    if (neighborhoodValue) {
                        form.setFieldValue('neighborhood', neighborhoodValue);
                    }
                }
            } catch (error) {
                console.error('Error fetching neighborhood from API:', error);

                // Show toast notification for API errors
                if (error.response?.data?.message) {
                    notifications.show({
                        title: "Neighborhood Error",
                        message: error.response.data.message,
                        color: "orange",
                        autoClose: 5000,
                    });
                } else if (error.response?.status === 400) {
                    notifications.show({
                        title: "Invalid Country",
                        message: "The selected country is not supported for neighborhood detection. Supported countries are: US, Europe, Israel.",
                        color: "orange",
                        autoClose: 5000,
                    });
                } else {
                    notifications.show({
                        title: "Error",
                        message: "Failed to fetch neighborhood information. Please try again.",
                        color: "red",
                        autoClose: 5000,
                    });
                }
                // Don't clear the neighborhood field if API fails - keep existing value
            } finally {
                setIsLoadingNeighborhoods(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [form.values.country, form.values.city, form.values.streetAddress]);

    // Also fetch neighborhood when coordinates are directly available (from map) but street is not set
    useEffect(() => {
        // Only use this if we have coordinates but no street address (map-based selection)
        if (!form.values.country || !coordinates.latitude || !coordinates.longitude || form.values.streetAddress) {
            return;
        }

        // Debounce the API call
        const timer = setTimeout(async () => {
            setIsLoadingNeighborhoods(true);
            try {
                const response = await API.get('/neighborhoods', {
                    params: {
                        country: form.values.country,
                        latitude: coordinates.latitude,
                        longitude: coordinates.longitude
                    }
                });

                // Auto-populate neighborhood field with API response
                // Handle the API response structure: response.data.data.currentArea
                if (response.data && response.data.data) {
                    let neighborhoodValue = null;
                    const data = response.data.data;

                    // Check for currentArea with fname_ltn (Latin/English name) - preferred
                    if (data.currentArea && data.currentArea.fname_ltn) {
                        neighborhoodValue = data.currentArea.fname_ltn;
                    }
                    // Fallback to Hebrew name if Latin name not available
                    else if (data.currentArea && data.currentArea.fname) {
                        neighborhoodValue = data.currentArea.fname;
                    }
                    // Check if response.data is an object with neighborhood property (legacy format)
                    else if (data.neighborhood) {
                        neighborhoodValue = data.neighborhood;
                    }
                    // Check if response.data is an object with name property (legacy format)
                    else if (data.name) {
                        neighborhoodValue = data.name;
                    }
                    // Check if response.data is a string (legacy format)
                    else if (typeof data === 'string') {
                        neighborhoodValue = data;
                    }
                    // Check if response.data is an array with first item (legacy format)
                    else if (Array.isArray(data) && data.length > 0) {
                        const firstItem = data[0];
                        neighborhoodValue = typeof firstItem === 'string'
                            ? firstItem
                            : (firstItem.neighborhood || firstItem.name || firstItem);
                    }

                    // Auto-fill the neighborhood field
                    if (neighborhoodValue) {
                        form.setFieldValue('neighborhood', neighborhoodValue);
                    }
                }
            } catch (error) {
                console.error('Error fetching neighborhood from API:', error);

                // Show toast notification for API errors
                if (error.response?.data?.message) {
                    notifications.show({
                        title: "Neighborhood Error",
                        message: error.response.data.message,
                        color: "orange",
                        autoClose: 5000,
                    });
                } else if (error.response?.status === 400) {
                    notifications.show({
                        title: "Invalid Country",
                        message: "The selected country is not supported for neighborhood detection. Supported countries are: US, Europe, Israel.",
                        color: "orange",
                        autoClose: 5000,
                    });
                } else {
                    notifications.show({
                        title: "Error",
                        message: "Failed to fetch neighborhood information. Please try again.",
                        color: "red",
                        autoClose: 5000,
                    });
                }
            } finally {
                setIsLoadingNeighborhoods(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [form.values.country, coordinates.latitude, coordinates.longitude]);

    useEffect(() => {
        if (listing) {
            const values = {
                country: listing.country || '',
                city: listing.city || '',
                streetAddress: listing.streetAddress || '',
                streetNumber: listing.streetNumber || '',
                postalCode: listing.postalCode || '',
                neighborhood: listing.neighborhood || '',
            };
            form.setValues(values);
            initialValuesRef.current = values;

            // Set coordinates if they exist
            if (listing.latitude && listing.longitude) {
                setCoordinates({
                    latitude: listing.latitude,
                    longitude: listing.longitude
                });
            }
        }
    }, [listing]);

    // Track previous country to clear city when it changes
    const prevCountryRef = useRef(form.values.country);

    useEffect(() => {
        if (prevCountryRef.current && prevCountryRef.current !== form.values.country && form.values.country) {
            form.setFieldValue('city', '');
        }
        prevCountryRef.current = form.values.country;
    }, [form.values.country]);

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
        return JSON.stringify(form.values) !== JSON.stringify(initialValuesRef.current) ||
            JSON.stringify(coordinates) !== JSON.stringify({
                latitude: listing?.latitude || null,
                longitude: listing?.longitude || null
            });
    };

    // Handle coordinate changes from map
    const handleCoordinatesChange = async (newCoordinates) => {
        setCoordinates(newCoordinates);
        // Neighborhood will be auto-filled by the useEffect that calls the API
    };

    // Helper function to check if a name is a city variation
    const isCityNameVariation = (name, city) => {
        if (!name || !city) return false;

        const nameLower = name.toLowerCase().trim();
        const cityLower = city.toLowerCase().trim();

        // Exact match
        if (nameLower === cityLower) return true;

        // Check if name contains city or vice versa (handles "Tel Aviv-Yafo" vs "Tel Aviv")
        const nameWords = nameLower.split(/[\s-]+/);
        const cityWords = cityLower.split(/[\s-]+/);

        // If all city words are in the name, it's likely a variation
        if (cityWords.every(word => nameWords.includes(word))) {
            return true;
        }

        // If name starts with city, it's likely a variation
        if (nameLower.startsWith(cityLower) || cityLower.startsWith(nameLower)) {
            return true;
        }

        return false;
    };
    const handleKeepData = () => {
        // Do nothing, keep Zustand + localStorage
        setShowReloadModal(false);
    };

    const handleDiscardData = () => {
        // Clear Zustand store
        resetLocationData();

        // Remove component's localStorage
        localStorage.removeItem(LOCALSTORAGE_KEY);

        // Clear Zustand store's localStorage as well
        const zustandStoreKey = "user-listings-store";
        const zustandStoreData = localStorage.getItem(zustandStoreKey);
        if (zustandStoreData) {
            try {
                const parsed = JSON.parse(zustandStoreData);
                // Reset only location fields, keep other data if any
                parsed.state = {
                    ...parsed.state,
                    location_country: "",
                    location_city: "",
                    location_streetAddress: "",
                    location_street_number: "",
                    location_postalCode: "",
                    location_neighborhood: "",
                    location_latitude: null,
                    location_longitude: null,
                };
                localStorage.setItem(zustandStoreKey, JSON.stringify(parsed));
            } catch (error) {
                console.error("Error clearing Zustand store:", error);
                // If parsing fails, just remove the entire store
                localStorage.removeItem(zustandStoreKey);
            }
        }

        // Reset form + coordinates
        form.reset();
        setCoordinates({ latitude: null, longitude: null });

        setShowReloadModal(false);
    };






    const handleSaveAsDraft = async () => {
        try {
            const dataWithStep = {
                ...form.values,
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
                propertyCategory: 'listing',
                currentStep: activeStep + 1,
                isDraft: true
            };
            if (propertyId) {
                await updateProperty.mutateAsync({ id: propertyId, data: dataWithStep });
                initialValuesRef.current = { ...form.values };
                setHasUnsavedChanges(false);
                notifications.show({
                    title: 'Saved',
                    message: 'Your changes have been saved successfully.',
                    color: 'green',
                });
            } else {
                const result = await createProperty.mutateAsync(dataWithStep);
                notifications.show({
                    title: 'Saved',
                    message: 'Your changes have been saved successfully.',
                    color: 'green',
                });
                if (result?.data?.id) {
                    setPropertyId(result.data.id);
                    setCurrent_propertyId(result.data.id);
                    initialValuesRef.current = { ...form.values };
                    setHasUnsavedChanges(false);
                }
            }
        } catch (error) {
            console.error('Error saving draft:', error);
            notifications.show({
                title: 'Save Failed',
                message: 'An error occurred while saving the draft. Please try again.',
                color: 'red',
            });
        }
    };

    // Track form validation errors for display
    const [hasFormErrors, setHasFormErrors] = useState(false);

    const handleNext = async () => {
        const validation = form.validate();
        setHasFormErrors(validation.hasErrors);

        // Also validate that we have valid coordinates
        if (!validation.hasErrors && (!coordinates.latitude || !coordinates.longitude)) {
            notifications.show({
                title: 'Invalid Address',
                message: 'Please enter a valid address that can be located on the map',
                color: 'orange',
            });
            return;
        }

        if (!validation.hasErrors) {
            const dataWithStep = {
                ...form.values,
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
                propertyCategory: 'listing',
                currentStep: 2
            };
            if (propertyId) {
                if (hasChanges()) {
                    await updateProperty.mutateAsync({ id: propertyId, data: dataWithStep });
                    initialValuesRef.current = { ...form.values };
                }
                onNext();
            } else {
                const result = await createProperty.mutateAsync(dataWithStep);
                if (result?.data?.id) {
                    const newListingId = result.data.id;
                    setPropertyId(newListingId);
                    setCurrent_propertyId(newListingId);
                    initialValuesRef.current = { ...form.values };
                    const newSearchParams = new URLSearchParams(searchParams);
                    newSearchParams.set("id", newListingId);
                    newSearchParams.set("mode", "create");
                    setSearchParams(newSearchParams, { replace: true });
                    // Update localStorage for next steps
                    localStorage.setItem(
                        LOCALSTORAGE_KEY,
                        JSON.stringify({ values: form.values, coordinates })
                    );

                    onNext();
                }
            }
        }
    };

    return (
        <div className="w-full mx-auto mt-5">
            <div className="">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-[#1E293B] mb-1">Location</h2>
                    <p className="text-[#4B5563] text-[16px] font-normal">
                        {mode === 'edit' ? 'Edit your location details' : 'Enter your location details here'}
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 border rounded-xl drop-shadow-md border-[#CBD5E1] gap-8 bg-white p-5">
                    <div className="space-y-4">
                        <div className="relative">
                            <Popover
                                opened={countryModalOpened}
                                onChange={setCountryModalOpened}
                                position="bottom-start"
                                offset={8}
                                withArrow
                                shadow="md"
                                width="target"
                                withinPortal
                                middlewares={{ flip: true, shift: true }}
                            >
                                <Popover.Target>
                                    <div>
                                        <TextInput
                                            label="Country"
                                            placeholder="e.g. Israel"
                                            value={form.values.country}
                                            autoComplete="new-password"
                                            onChange={(e) => {
                                                form.setFieldValue('country', e.target.value);
                                                setCountryModalOpened(true);
                                            }}
                                            onFocus={() => {
                                                setCountryModalOpened(true);
                                            }}
                                            required
                                            maxLength={50}
                                            classNames={classes}
                                            leftSection={
                                                <div className="size-4">
                                                    <img
                                                        src="/icons/world.svg"
                                                        alt="country"
                                                        className="object-cover w-full h-full"
                                                    />
                                                </div>
                                            }
                                            radius="xl"
                                            styles={{
                                                label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
                                                input: {
                                                    padding: '10px 12px',
                                                    height: 42,
                                                    paddingLeft:36,
                                                    paddingRight:36,
                                                    fontSize: "14px"
                                                },
                                            }}
                                            error={form.errors.country}
                                        />
                                    </div>
                                </Popover.Target>
                                <Popover.Dropdown>
                                    <ScrollArea h={300}>
                                        <div className="space-y-0.5">
                                            {filteredCountries.length > 0 ? (
                                                filteredCountries.map((country) => (
                                                    <button
                                                        key={country.value}
                                                        type="button"
                                                        onClick={() => {
                                                            form.setFieldValue('country', country.label);
                                                            form.setFieldValue('city', '');
                                                            setCountryModalOpened(false);
                                                        }}
                                                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${form.values.country === country.label ? 'bg-blue-50' : ''
                                                            }`}
                                                    >
                                                        <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0 text-lg">
                                                            {country.flag}
                                                        </div>
                                                        <span className="text-xs text-gray-700 flex-1 text-left">{country.label}</span>
                                                        <span className="text-xs font-bold text-gray-900">{country.code}</span>
                                                        <span className="text-xs text-gray-500">{country.value}</span>
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="px-2 py-4 text-center text-xs text-gray-500">
                                                    No countries found
                                                </div>
                                            )}
                                        </div>
                                    </ScrollArea>
                                </Popover.Dropdown>
                            </Popover>
                        </div>

                        <div className="relative">
                            <Popover
                                opened={cityModalOpened && form.values.country}
                                onChange={setCityModalOpened}
                                position="bottom-start"
                                offset={8}
                                withArrow
                                shadow="md"
                                width="target"
                                withinPortal
                                middlewares={{ flip: true, shift: true }}
                            >
                                <Popover.Target>
                                    <div>
                                        <TextInput
                                            label="City"
                                            placeholder={form.values.country ? "Select or type city name" : "Select country first"}
                                            value={form.values.city}
                                            autoComplete="new-password"
                                            onChange={(e) => {
                                                form.setFieldValue('city', e.target.value);
                                                if (form.values.country) {
                                                    setCityModalOpened(true);
                                                }
                                            }}
                                            onFocus={(e) => {
                                                if (form.values.country) {
                                                    e.target.select();
                                                    requestAnimationFrame(() => {
                                                        setCityModalOpened(true);
                                                    });
                                                }
                                            }}
                                            onClick={(e) => {
                                                if (form.values.country) {
                                                    e.target.select();
                                                    requestAnimationFrame(() => {
                                                        setCityModalOpened(true);
                                                    });
                                                }
                                            }}
                                            required
                                            classNames={classes}
                                            radius="xl"
                                            maxLength={50}
                                            disabled={!form.values.country}
                                            leftSection={
                                                <div className="h-[18px] w-[14px]">
                                                    <img src="/icons/location.svg" alt="city" className="object-cover w-full h-full" />
                                                </div>
                                            }
                                            styles={{
                                                label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
                                                    
                                                input: { padding: '10px 12px', paddingLeft: 36,paddingRight:36, fontSize: "14px" },
                                            }}
                                            error={form.errors.city}
                                        />
                                    </div>
                                </Popover.Target>
                                {form.values.country && (
                                    <Popover.Dropdown>
                                        <ScrollArea h={300}>
                                            <div className="space-y-0.5">
                                                {availableCities.length === 0 ? (
                                                    <div className="px-2 py-4 text-center text-xs text-gray-500">
                                                        Loading cities...
                                                    </div>
                                                ) : filteredCities.length > 0 ? (
                                                    filteredCities.map((city) => (
                                                        <button
                                                            key={city.value}
                                                            type="button"
                                                            onClick={() => {
                                                                form.setFieldValue('city', city.label);
                                                                setCityModalOpened(false);
                                                            }}
                                                            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition-colors ${form.values.city === city.label ? 'bg-blue-50' : ''
                                                                }`}
                                                        >
                                                            <span className="text-xs text-gray-700 flex-1 text-left">{city.label}</span>
                                                        </button>
                                                    ))
                                                ) : (
                                                    <div className="px-2 py-4 text-center text-xs text-gray-500">
                                                        {form.values.city ? 'No cities found' : 'No cities available for this country'}
                                                    </div>
                                                )}
                                            </div>
                                        </ScrollArea>
                                    </Popover.Dropdown>
                                )}
                            </Popover>
                        </div>

                        <div className="relative">
                            <TextInput
                                label="Street"
                                placeholder="Enter street name"
                                value={form.values.streetAddress}
                                autoComplete="new-password"
                                onChange={(e) => {
                                    form.setFieldValue('streetAddress', e.target.value);
                                }}
                                required
                                classNames={classes}
                                radius="xl"
                                maxLength={100}
                                minLength={2}
                                disabled={!form.values.country || !form.values.city}
                                leftSection={
                                    <div className="h-[18px] w-[10px]">
                                        <img src="/icons/pin.svg" alt="street" className="object-cover w-full h-full" />
                                    </div>
                                }
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
                                    input: {
                                        padding: '10px 12px',
                                        paddingLeft: 36,
                                        paddingRight:36,
                                        fontSize: "14px",
                                        backgroundColor: (!form.values.country || !form.values.city) ? '#f3f4f6' : 'white',
                                        cursor: (!form.values.country || !form.values.city) ? 'not-allowed' : 'text'
                                    },
                                }}
                                error={form.errors.streetAddress}
                            />
                        </div>

                        <Grid>
                            <Grid.Col span={6}>
                                <NumberInput
                                    label="Street Number (optional)"
                                    placeholder="Enter street number"
                                    value={form.values.streetNumber || ''}
                                    onChange={(value) => {
                                        form.setFieldValue('streetNumber', value || '');
                                    }}
                                    hideControls
                                    classNames={classes}
                                    radius="xl"
                                    maxLength={10}
                                    disabled={!form.values.country || !form.values.city || !form.values.streetAddress}
                                    leftSection={
                                        <div className="h-[18px] w-[10px]">
                                            <img src="/icons/pin.svg" alt="street-number" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    styles={{
                                        label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
                                        input: {
                                            padding: '10px 12px',
                                            paddingLeft: 36,
                                            paddingRight:36,
                                            fontSize: "14px",
                                            backgroundColor: (!form.values.country || !form.values.city || !form.values.streetAddress) ? '#f3f4f6' : 'white',
                                            cursor: (!form.values.country || !form.values.city || !form.values.streetAddress) ? 'not-allowed' : 'text'
                                        },
                                    }}
                                />
                            </Grid.Col>

                            <Grid.Col span={6}>
                                <TextInput
                                    label="Postal Code (optional)"
                                    placeholder="Enter postal code"
                                    {...form.getInputProps('postalCode')}
                                    classNames={classes}
                                    radius="xl"
                                    maxLength={10}
                                    leftSection={
                                        <div className="h-[16px] w-[11px]">
                                            <img src="/icons/postalcode.svg" alt="postal-code" className="object-cover w-full h-full" />
                                        </div>
                                    }
                                    styles={{
                                        label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
                                        input: { padding: '10px 12px', paddingLeft: 36,paddingRight:36, fontSize: "14px" },
                                    }}
                                />
                            </Grid.Col>
                        </Grid>

                        <div className="relative">
                            <TextInput
                                label="Neighbourhood"
                                placeholder={isLoadingNeighborhoods ? "Loading neighborhood..." : "Neighborhood will be auto-filled"}
                                value={form.values.neighborhood || ''}
                                autoComplete="new-password"
                                onChange={(e) => {
                                    form.setFieldValue('neighborhood', e.target.value);
                                }}
                                required
                                classNames={classes}
                                radius="xl"
                                maxLength={50}
                                disabled={!form.values.country || !coordinates.latitude || !coordinates.longitude}
                                leftSection={
                                    <div className="h-[18px] w-[18px]">
                                        <img src="/icons/neighborhood.svg" alt="neighborhood" className="object-cover w-full h-full" />
                                    </div>
                                }
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: '#475569' },
                                    input: {
                                        padding: '10px 12px',
                                        paddingLeft: 36,
                                        paddingRight:36,
                                        fontSize: "14px",
                                        backgroundColor: (!form.values.country || !coordinates.latitude || !coordinates.longitude) ? '#f3f4f6' : 'white',
                                        cursor: (!form.values.country || !coordinates.latitude || !coordinates.longitude) ? 'not-allowed' : 'text'
                                    },
                                }}
                                error={form.errors.neighborhood}
                            />
                        </div>
                    </div>

                    <div className="h-[430px]">
                        <LocationStepMap
                            country={form.values.country}
                            city={form.values.city}
                            streetAddress={form.values.streetAddress}
                            streetNumber={form.values.streetNumber}
                            onCoordinatesChange={handleCoordinatesChange}
                        />
                    </div>
                </div>

                <div className="flex items-center justify-between mt-8 border-gray-200">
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
                        disabled
                        className={classesBtn.buttonBackDraft}
                    >
                        Back
                    </Button>

                    {hasFormErrors && (
                        <div className="flex-1 flex justify-center">
                            <span className="text-red-500 text-sm font-medium">
                                Please fill all the fields with valid input
                            </span>
                        </div>
                    )}

                    <div className="flex gap-3">
                        {activeStep > 0 && (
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
                                disabled={createProperty.isPending || updateProperty.isPending}
                            >
                                Save
                            </Button>
                        )}

                        <Button
                            styles={{
                                root: {
                                    border: "1px solid #10D1FC",
                                    background: "#10D1FC",
                                    color: "#fff"
                                }
                            }}
                            className={classesBtn.buttonNext}
                            rightSection={<IconArrowRight size={16} />}
                            onClick={handleNext}
                            disabled={createProperty.isPending || updateProperty.isPending}
                        >
                            Next
                        </Button>
                    </div>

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
                                Location Changes
                            </h3>

                            <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                                You have previous form data in the cache.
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
            </div>
        </div>
    );
};

export default LocationStep;