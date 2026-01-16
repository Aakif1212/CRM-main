import React, { useState, useRef, useEffect } from 'react';
import { Button, Select, Group, Checkbox } from '@mantine/core';
import { Search } from 'lucide-react';
import { Country, City } from 'country-state-city';
import { notifications } from '@mantine/notifications';
import { useAuth } from '../../providers/AuthProvider';
import classes from '../../styles/Demo.module.css';
import { IoChevronDown } from "react-icons/io5";

const EditProfileDeveloperAreasOfWork = ({ onDiscard, onNext, userData, updateOnboarding }) => {
    const { user: authUser } = useAuth();
    // Use onboarding data if provided, otherwise fall back to auth user
    const user = userData || authUser;

    // For developers: use geographicFootprint
    const initialGeographicFootprint = user?.geographicFootprint || {
        countryCode: 'IL',
        countryName: 'Israel',
        cities: []
    };

    // State for developers (geographicFootprint)
    const [selectedCountry, setSelectedCountry] = useState(initialGeographicFootprint.countryCode || 'IL');
    const [selectedCountryName, setSelectedCountryName] = useState(initialGeographicFootprint.countryName || 'Israel');
    const [selectedCities, setSelectedCities] = useState(initialGeographicFootprint.cities || []);
    
    // Store initial values to compare changes
    const initialGeographicFootprintRef = useRef(JSON.stringify(initialGeographicFootprint));
    
    // Update initial values when user data changes
    useEffect(() => {
        const footprint = user?.geographicFootprint || { countryCode: 'IL', countryName: 'Israel', cities: [] };
        setSelectedCountry(footprint.countryCode || 'IL');
        setSelectedCountryName(footprint.countryName || 'Israel');
        setSelectedCities(footprint.cities || []);
        initialGeographicFootprintRef.current = JSON.stringify(footprint);
    }, [user?.geographicFootprint]);

    // Get all countries
    const countries = Country.getAllCountries().map(country => ({
        value: country.isoCode,
        label: country.name,
        flag: country.flag
    }));

    // Get cities for selected country (for search)
    const getCitiesForCountry = (countryCode) => {
        if (!countryCode) return [];
        const cities = City.getCitiesOfCountry(countryCode);
        const uniqueCities = Array.from(new Set(cities.map(c => c.name))).map(name => ({
            value: name,
            label: name
        }));
        return uniqueCities;
    };

    // Get major cities for selected country (for grid display)
    const getMajorCitiesForCountry = (countryCode) => {
        if (!countryCode) return [];
        const cities = City.getCitiesOfCountry(countryCode);
        const majorCityNames = cities.slice(0, 15).map(city => city.name);
        // Include already selected cities that might not be in the first 15
        const allCities = Array.from(new Set([...majorCityNames, ...selectedCities]));
        return allCities;
    };

    const handleCountryChange = (value) => {
        const country = countries.find(c => c.value === value);
        setSelectedCountry(value);
        setSelectedCountryName(country?.label || '');
        // Reset cities when country changes
        setSelectedCities([]);
    };

    const handleCitySearchChange = (value) => {
        // Add city when selected from search
        if (value && !selectedCities.includes(value)) {
            setSelectedCities([...selectedCities, value]);
        }
    };

    const toggleCity = (cityName) => {
        setSelectedCities(prev =>
            prev.includes(cityName)
                ? prev.filter(c => c !== cityName)
                : [...prev, cityName]
        );
    };

    // Check if there are changes
    const hasChanges = () => {
        const currentFootprint = JSON.stringify({
            countryCode: selectedCountry,
            countryName: selectedCountryName,
            cities: selectedCities
        });
        return currentFootprint !== initialGeographicFootprintRef.current;
    };

    const handleSave = async () => {
        if (selectedCities.length === 0) {
            notifications.show({
                title: 'No Cities Selected',
                message: 'Please select at least one city.',
                color: 'orange',
            });
            return;
        }

        // Check if there are any changes before proceeding
        if (!hasChanges()) {
            return;
        }

        try {
            const onboardingData = {
                geographicFootprint: {
                    countryCode: selectedCountry,
                    countryName: selectedCountryName,
                    cities: selectedCities,
                }
            };
            
            await updateOnboarding.mutateAsync(onboardingData);
        
            // Update initial values after successful save
            initialGeographicFootprintRef.current = JSON.stringify({
                countryCode: selectedCountry,
                countryName: selectedCountryName,
                cities: selectedCities
            });
            
            notifications.show({
                title: 'Profile Updated',
                message: 'Your geographic footprint has been updated successfully.',
                color: 'green',
            });
        } catch (error) {
            console.error('Update failed:', error);
        }
    };

    const citiesList = getMajorCitiesForCountry(selectedCountry);
    const selectedCountryData = countries.find(c => c.value === selectedCountry);

    return (
        <div>
            {/* Your country section */}
            <div className="mb-6">
                <label className="text-[#1E293B] font-semibold text-[14px] mb-2 block">
                    Your country
                </label>
                <div className="relative">
                    <Select
                    rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                        data={countries}
                        value={selectedCountry}
                        onChange={handleCountryChange}
                        placeholder="Select country"
                        searchable
                        leftSection={
                            <span className="text-xl">
                                {selectedCountryData?.flag || '🏳️'}
                            </span>
                        }
                        radius="xl"
                        classNames={classes}
                        styles={{
                            input: { padding: '10px 12px', paddingLeft: 36, height: 42, paddingRight: '100px' }
                        }}
                    />
                    <span className="absolute right-8 top-1/2 -translate-y-1/2 text-[12px] text-[#64748B] pointer-events-none">
                        (detected)
                    </span>
                </div>
            </div>

            {/* Search and Add Cities section */}
            <div className="mb-6">
                <label className="text-[#1E293B] font-semibold text-[14px] mb-2 block">
                    Search and Add Cities
                </label>
                <Select
                rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                    data={getCitiesForCountry(selectedCountry)}
                    value=""
                    onChange={handleCitySearchChange}
                    placeholder="Search for more cities"
                    searchable
                    leftSection={<Search size={18} color="#64748B" />}
                    radius="xl"
                    classNames={classes}
                    styles={{
                        input: { padding: '10px 12px', paddingLeft: 36, height: 42 }
                    }}
                />
            </div>

            {/* Major Cities section */}
            <div className="mb-6">
                <label className="text-[#1E293B] font-bold text-[14px] mb-3 block">
                    Major Cities in {selectedCountryName}
                </label>
                <div className="flex flex-wrap gap-2">
                    {citiesList.map((cityName, idx) => {
                        const isSelected = selectedCities.includes(cityName);
                        return (
                            <button
                                key={idx}
                                onClick={() => toggleCity(cityName)}
                                className={`px-4 py-2 flex items-center gap-2 rounded-full border-[1.5px] font-semibold text-[14px] transition-all ${
                                    isSelected
                                        ? 'bg-white border-[#10D1FC] text-[#10D1FC]'
                                        : 'bg-white border-[#CBD5E1] text-[#1E293B] hover:border-[#94A3B8]'
                                }`}
                            >
                                <span>{cityName}</span>
                                <Checkbox
                                    checked={isSelected}
                                    size="18px"
                                    readOnly
                                    styles={{
                                        root: { marginBottom: 0 },
                                        input: { cursor: 'pointer', marginBottom: 0 },
                                        label: { marginBottom: 0 }
                                    }}
                                />
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Action Buttons */}
            <Group justify="end" mt={32}>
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
                    disabled={selectedCities.length === 0 || !hasChanges()}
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
                    Save →
                </Button>
            </Group>
        </div>
    );
};

export default EditProfileDeveloperAreasOfWork;

