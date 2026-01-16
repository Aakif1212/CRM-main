import React, { useState, useRef, useEffect } from 'react';
import { Button, Select, Group, Checkbox } from '@mantine/core';
import { Search, MapPin, Info } from 'lucide-react';
import { Country, City } from 'country-state-city';
import { CiEdit } from 'react-icons/ci';
import { IconPlus } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useAuth } from '../../providers/AuthProvider';
import classes from '../../styles/Demo.module.css';
import EditProfileDeveloperAreasOfWork from './EditProfileDeveloperAreasOfWork';
import { IoChevronDown } from "react-icons/io5";

const EditProfileAreasOfWork = ({ onDiscard, onNext, userData, updateOnboarding }) => {
    const { user: authUser } = useAuth();
    // Use onboarding data if provided, otherwise fall back to auth user
    const user = userData || authUser;
    const isDeveloper = user?.role === 'developer';

    // If developer, use the developer component
    if (isDeveloper) {
        return (
            <EditProfileDeveloperAreasOfWork
                onDiscard={onDiscard}
                onNext={onNext}
                userData={userData}
                updateOnboarding={updateOnboarding}
            />
        );
    }
    const [savedCities, setSavedCities] = useState(user?.workAreas || []);
    
    // Store initial values to compare changes
    const initialWorkAreasRef = useRef(JSON.stringify(user?.workAreas || []));
    
    // Update initial values when user data changes
    useEffect(() => {
            if (user?.workAreas) {
                setSavedCities(user.workAreas);
                initialWorkAreasRef.current = JSON.stringify(user.workAreas);
            }
    }, [user?.workAreas]);

    const [editingCity, setEditingCity] = useState(null);
    const [currentCityForm, setCurrentCityForm] = useState({
        country: 'IL',
        countryName: 'Israel',
        city: '',
        cityName: '',
        neighborhoods: []
    });
    const [showCityForm, setShowCityForm] = useState(false);

    // Get all countries
    const countries = Country.getAllCountries().map(country => ({
        value: country.isoCode,
        label: country.name,
        flag: country.flag
    }));

    // Get cities for selected country
    const getCitiesForCountry = (countryCode) => {
        if (!countryCode) return [];
        const cities = City.getCitiesOfCountry(countryCode);
        // Remove duplicates by city name
        const uniqueCities = Array.from(new Set(cities.map(c => c.name))).map(name => ({
            value: name,
            label: name
        }));
        return uniqueCities;
    };

    // Mock neighborhoods data - you can replace with actual API
    const neighborhoods = {
        'Tel Aviv': ['Ramat Gan', 'Tel Aviv Yafo', 'Florentine', 'Neve Tzedek', 'Jaffa', 'Old North'],
        'Jerusalem': ['Old City', 'German Colony', 'Rehavia', 'Talpiot', 'Baka', 'Nachlaot'],
        'Haifa': ['Carmel Center', 'German Colony', 'Hadar', 'Bat Galim'],
        'Manhattan': ['Upper East Side', 'Tribeca', 'Chelsea', 'SoHo', 'Financial District', 'Greenwich Village'],
        'Brooklyn': ['Williamsburg', 'Park Slope', 'DUMBO', 'Brooklyn Heights', 'Bushwick'],
        'Queens': ['Astoria', 'Long Island City', 'Forest Hills', 'Flushing']
    };

    const handleCountryChange = (value) => {
        const country = countries.find(c => c.value === value);
        setCurrentCityForm({
            country: value,
            countryName: country?.label || '',
            city: '',
            cityName: '',
            neighborhoods: []
        });
    };

    const handleCityChange = (value) => {
        setCurrentCityForm(prev => ({
            ...prev,
            city: value,
            cityName: value,
            neighborhoods: []
        }));
    };

    const toggleNeighborhood = (neighborhood) => {
        setCurrentCityForm(prev => ({
            ...prev,
            neighborhoods: prev.neighborhoods.includes(neighborhood)
                ? prev.neighborhoods.filter(n => n !== neighborhood)
                : [...prev.neighborhoods, neighborhood]
        }));
    };

    const handleSaveCity = () => {
        if (!currentCityForm.city || currentCityForm.neighborhoods.length === 0) {
            notifications.show({
                title: 'Incomplete Information',
                message: 'Please select a city and at least one neighborhood.',
                color: 'orange',
            });
            return;
        }

        if (editingCity !== null) {
            // Update existing city
            const updated = [...savedCities];
            updated[editingCity] = currentCityForm;
            setSavedCities(updated);
            setEditingCity(null);
        } else {
            // Add new city
            setSavedCities([...savedCities, currentCityForm]);
        }

        // Reset form
        setCurrentCityForm({
            country: 'IL',
            countryName: 'Israel',
            city: '',
            cityName: '',
            neighborhoods: []
        });
        setShowCityForm(false);
        notifications.show({
            title: 'City Saved',
            message: 'Work area has been saved successfully.',
            color: 'green',
        });
    };

    const handleEditCity = (index) => {
        setEditingCity(index);
        setCurrentCityForm(savedCities[index]);
        setShowCityForm(true);
    };

    const handleDeleteCity = (index) => {
        setSavedCities(savedCities.filter((_, i) => i !== index));
        notifications.show({
            title: 'City Removed',
            message: 'Work area has been removed.',
            color: 'red',
        });
    };

    const handleCancelEdit = () => {
        setEditingCity(null);
        setCurrentCityForm({
            country: 'IL',
            countryName: 'Israel',
            city: '',
            cityName: '',
            neighborhoods: []
        });
        setShowCityForm(false);
    };

    // Check if there are changes
    const hasChanges = () => {
            const currentWorkAreas = JSON.stringify(savedCities);
            return currentWorkAreas !== initialWorkAreasRef.current;
    };

    const handleSave = async () => {
        if (savedCities.length === 0) {
                notifications.show({
                title: 'No Work Areas',
                message: 'Please add at least one work area.',
                    color: 'orange',
                });
                return;
            }

            // Check if there are any changes before proceeding
            if (!hasChanges()) {
                return;
            }

            try {
            // Send only workAreas field for PATCH /api/onboarding
                const onboardingData = {
                    workAreas: savedCities,
                };
                
                await updateOnboarding.mutateAsync(onboardingData);
            
            // Update initial values after successful save
                initialWorkAreasRef.current = JSON.stringify(savedCities);
                
            // Show success toast instead of navigating
                notifications.show({
                    title: 'Profile Updated',
                    message: 'Your work areas have been updated successfully.',
                    color: 'green',
                });
            } catch (error) {
                console.error('Update failed:', error);
            // Error notification is already handled by the mutation hook
        }
    };

        return (
            <div>
            <h3 className="text-lg font-bold text-[#1E293B] mb-6">Your country</h3>
            
            {/* Country Selection */}
            <div className="mb-4">
                        <Select
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            data={countries}
                    value={currentCityForm.country}
                            onChange={handleCountryChange}
                            placeholder="Select country"
                            searchable
                    disabled={!showCityForm}
                            leftSection={
                                <span className="text-xl">
                            {countries.find(c => c.value === currentCityForm.country)?.flag || '🏳️'}
                                </span>
                            }
                            radius="xl"
                            classNames={classes}
                            styles={{
                        input: { padding: '10px 12px', paddingLeft: 36 , height: 42, paddingRight:36 }
                    }}
                />
            </div>

            {/* Saved Cities List */}
            {savedCities.map((city, index) => (
                <div
                    key={index}
                    className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 mb-3 flex items-center justify-between"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#10D1FC] rounded-full flex items-center justify-center">
                            <MapPin size={20} color="white" />
                        </div>
                        <div>
                            <h3 className="text-[#1E293B] font-semibold text-[16px]">{city.cityName}</h3>
                            <p className="text-[#475569] font-[500] text-[14px]">
                                {city.neighborhoods.length} Neighborhoods selected
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handleEditCity(index)}
                            className="flex items-center gap-1 text-sm text-[#10D1FC] text-[14px] font-bold transition-colors hover:text-[#0CB8E0]"
                        >
                            <CiEdit size={20} />
                            Edit
                        </button>
                        <button
                            onClick={() => handleDeleteCity(index)}
                            className="w-9 h-9 flex items-center justify-center bg-[#FFF1F2] rounded-full hover:bg-[#FEE2E2] transition-colors"
                        >
                            <svg className="w-4 h-4 text-[#EF4444]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            ))}

            {/* City Form */}
            {showCityForm && (
                <div className="border-2 border-[#E2E8F0] rounded-2xl p-4 mb-4 bg-white">
                    {/* City Selection */}
                    <div className="mb-4">
                    <label className="text-[#1E293B] font-semibold text-[14px] mb-2 block">
                            City
                    </label>
                    <Select
                        rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                                data={getCitiesForCountry(currentCityForm.country)}
                            value={currentCityForm.city}
                            onChange={handleCityChange}
                            placeholder="Search cities"
                        searchable
                        leftSection={<Search size={18} color="#64748B" />}
                        radius="xl"
                        classNames={classes}
                        styles={{
                            input: { padding: '10px 12px', paddingLeft: 36, height: 42 , paddingRight:36  }
                        }}
                    />
                </div>

                    {/* Neighborhoods Section */}
                    <div className="mb-4">
                    <label className="text-[#1E293B] font-bold text-[14px] mb-3 block">
                            Neighbourhoods
                    </label>
                        {currentCityForm.city && neighborhoods[currentCityForm.city] ? (
                    <div className="flex flex-wrap gap-2">
                                {neighborhoods[currentCityForm.city].map((neighborhood, idx) => {
                                    const isSelected = currentCityForm.neighborhoods.includes(neighborhood);
                            return (
                                <button
                                    key={idx}
                                            onClick={() => toggleNeighborhood(neighborhood)}
                                            className={`px-3 py-2 flex items-center gap-2 rounded-full border-[1.5px] font-semibold text-[14px] transition-all ${
                                        isSelected
                                            ? 'bg-white border-[#10D1FC] text-[#10D1FC]'
                                            : 'bg-white border-[#CBD5E1] text-[#1E293B] hover:border-[#94A3B8]'
                                    }`}
                                >
                                            <span>{neighborhood}</span>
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
                        ) : (
                            <div className="text-center py-8">
                                <div className="w-12 h-12 bg-[#F8FAFC] rounded-full flex items-center justify-center mx-auto mb-3">
                                    <Info size={24} color="#64748B" />
                                </div>
                                <p className="text-[#475569] text-[14px] font-bold">
                                    {currentCityForm.city ? 'No Neighbourhoods Available' : 'Select a city first'}
                                </p>
                            </div>
                        )}
                </div>

                    {/* Save City Button */}
                    <div className="flex items-center justify-end gap-2">
                    <Button
                            onClick={handleSaveCity}
                            disabled={!currentCityForm.city || currentCityForm.neighborhoods.length === 0}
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
                                        color: '#94A3B8'
                                    }
                                }
                            }}
                        >
                            Save City
                    </Button>
                                <button
                            onClick={handleCancelEdit}
                            className="w-10 h-10 flex items-center justify-center bg-[#FFF1F2] rounded-full hover:bg-[#FEE2E2] transition-colors"
                        >
                            <svg className="w-4 h-4 text-[#EF4444]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                </button>
                    </div>
                </div>
            )}

            {/* Add New City Button */}
            {!showCityForm && (
                <button
                    onClick={() => setShowCityForm(true)}
                    className="w-full border-2 border-dashed border-[#CBD5E1] rounded-2xl py-3 text-[#64748B] mt-4 font-semibold text-[14px] hover:border-[#10D1FC] hover:text-[#10D1FC] transition-all flex items-center justify-center gap-2"
                >
                    <IconPlus size={18} />
                    Add New City
                </button>
            )}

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
                    disabled={savedCities.length === 0 || !hasChanges()}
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
                    Save
                </Button>
            </Group>
        </div>
    );
};

export default EditProfileAreasOfWork;
