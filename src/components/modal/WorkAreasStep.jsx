import React, { useState } from 'react';
import { Box, Button, Select, Group, Checkbox } from '@mantine/core';
import { Search, MapPin, Info } from 'lucide-react';
import { Country, City } from 'country-state-city';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { useAuth } from '../../providers/AuthProvider';
import OnboardingLogo from '../shared/OnboardingLogo';
import OnboardingStepIndicator from '../shared/OnboardingStepIndicator';
import classesBtn from '../../styles/Button.module.css';
import classes from '../../styles/Demo.module.css';
import { IoIosArrowBack } from 'react-icons/io';
import { CiEdit } from 'react-icons/ci';
import { IconPlus } from '@tabler/icons-react';
import { IoChevronDown } from "react-icons/io5";

const WorkAreasStep = ({ currentStep, totalSteps }) => {
    const { nextStep, prevStep, formData, updateFormData } = useOnboardingStore();
    const { user } = useAuth();
    const isAgent = user?.role === 'agent';

    const [savedCities, setSavedCities] = useState(formData.workAreas || []);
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
        'Tel Aviv': ['Ramat Gan', 'Tel Aviv Yafo', 'Some', 'Ramat Gan', 'Ramat Gan', 'Ramat Gan', 'Ramat Gan'],
        'Jerusalem': ['Old City', 'German Colony', 'Rehavia', 'Talpiot', 'Baka', 'Nachlaot'],
        'Haifa': ['Carmel Center', 'German Colony', 'Hadar', 'Bat Galim'],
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
        if (!currentCityForm.city || currentCityForm.neighborhoods.length === 0) return;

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
    };

    const handleEditCity = (index) => {
        setEditingCity(index);
        setCurrentCityForm(savedCities[index]);
        setShowCityForm(true);
    };

    const handleDeleteCity = (index) => {
        setSavedCities(savedCities.filter((_, i) => i !== index));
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

    const handleContinue = () => {
        // Save to store
        updateFormData({ workAreas: savedCities });

        nextStep();
    };

    return (
        <Box p={20}>
            <OnboardingLogo />
            <h2 className='text-[#1E293B] font-bold text-[26px] leading-[40px] mt-4'>
                Select your Area of Work
            </h2>
            <p className='text-[#1E293B] font-[500] text-[16px] leading-6 mb-4'>
                Choose where you operate and which neighbourhoods you cover.
            </p>

            {/* Country Selection */}
            <div className='mb-4'>
                <label className='text-[#1E293B] font-semibold text-[14px] mb-2 block'>
                    Your country
                </label>
                <Select
                    rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                    data={countries}
                    value={currentCityForm.country}
                    onChange={handleCountryChange}
                    placeholder="Select country"
                    searchable
                    // disabled={!showCityForm}
                    leftSection={
                        <div className="flex items-center h-full bg-gray-100 rounded-l-full ml-1.5 ">
                            <span className="w-6 h-6 m-2 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 flex-shrink-0" style={{ fontSize: '45px', lineHeight: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {countries.find(c => c.value === currentCityForm.country)?.flag || '🏳️'}
                            </span>
                            <div className=" h-full w-px bg-gray-300"></div>
                        </div>
                    }
                    radius="xl"
                    classNames={classes}
                    styles={{
                        label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                        input: { padding: '10px 12px', paddingLeft: 46, height: 42 },
                    }}
                />
            </div>

            {/* Saved Cities List */}
            {savedCities.map((city, index) => (
                <div
                    key={index}
                    className='bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 mb-3 flex items-center justify-between'
                >
                    <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 bg-[#10D1FC] rounded-full flex items-center justify-center'>
                            <MapPin size={20} color='white' />
                        </div>
                        <div>
                            <h3 className='text-[#1E293B] font-semibold text-[16px]'>
                                {city.cityName}
                            </h3>
                            <p className='text-[#475569] font-[500] text-[14px]'>
                                {city.neighborhoods.length} Neighborhoods selected
                            </p>
                        </div>
                    </div>
                    <div className='flex items-center gap-2'>
                        <button
                            onClick={() => handleEditCity(index)}
                            className='flex items-center gap-1 text-sm text-[#10D1FC] text-[14px] font-bold transition-colors'
                        >
                            <CiEdit size={20} />
                            Edit
                        </button>
                        <button
                            onClick={() => handleDeleteCity(index)}
                            className='w-9 h-9 flex items-center justify-center bg-[#FFF1F2] rounded-full'
                        >
                            <img src="/icons/icon-close.svg" alt="" className='w-[18px] h-[14px]' />
                        </button>
                    </div>
                </div>
            ))}

            {/* City Form */}
            {showCityForm && (
                <div className='border-2 border-[#E2E8F0] rounded-2xl p-4 mb-4 bg-white'>
                    {/* City Selection */}
                    <div className='mb-4'>
                        <label className='text-[#1E293B] font-semibold text-[14px] mb-2 block'>
                            City
                        </label>
                        <Select
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            data={getCitiesForCountry(currentCityForm.country)}
                            value={currentCityForm.city}
                            onChange={handleCityChange}
                            placeholder="Search cities"
                            searchable
                            leftSection={<Search size={18} color='#64748B' />}
                            radius="xl"
                            classNames={classes}
                            styles={{
                                label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                                input: { padding: '10px 12px', paddingLeft: 36, height: 42 },
                            }}
                        />
                    </div>

                    {/* Neighborhoods Section - Always Show */}
                    <div className='mb-4'>
                        <label className='text-[#1E293B] font-bold text-[14px] mb-3 block'>
                            Neighbourhoods
                        </label>

                        {/* Show neighborhoods if city is selected and has neighborhoods */}
                        {currentCityForm.city && neighborhoods[currentCityForm.city] ? (
                            <div className='flex flex-wrap gap-2'>
                                {neighborhoods[currentCityForm.city].map((neighborhood, idx) => {
                                    const isSelected = currentCityForm.neighborhoods.includes(neighborhood);
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => toggleNeighborhood(neighborhood)}
                                            className={`px-4 py-2 flex items-center gap-2 rounded-full border-[1.5px] font-semibold text-[14px] transition-all ${isSelected
                                                ? 'bg-white border-[#10D1FC] text-[#10D1FC]'
                                                : 'bg-white border-[#CBD5E1] text-[#1E293B]'
                                                }`}
                                        >
                                            {neighborhood}
                                            <Checkbox checked={isSelected} size='18px'  />
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            /* Show "No Neighborhoods" by default or when no city selected */
                            <div className='text-center py-8'>
                                <div className='w-12 h-12 bg-[#F8FAFC] rounded-full flex items-center justify-center mx-auto mb-3'>
                                    <Info size={24} color='#64748B' />
                                </div>
                                <p className='text-[#475569] text-[14px] font-bold'>No Neighbourhoods</p>
                            </div>
                        )}
                    </div>

                    {/* Save City Button */}
                    <div className='flex items-center justify-end gap-2'>
                        <Button
                            onClick={handleSaveCity}
                            disabled={!currentCityForm.city || currentCityForm.neighborhoods.length === 0}
                            className={classesBtn.buttonNext}
                            styles={{
                                root: {
                                    border: '1px solid #10D1FC',
                                    background: '#10D1FC',
                                    color: '#fff'
                                }
                            }}
                        >
                            Save City
                        </Button>
                        <button
                            onClick={handleCancelEdit}
                            className='w-10 h-10 flex items-center justify-center bg-[#FFF1F2] rounded-full'
                        >
                            <img src="/icons/icon-close.svg" alt="" className='w-[18px] h-[14px]' />
                        </button>
                    </div>
                </div>
            )}

            {/* Add New City Button */}
            {!showCityForm && (
                <button
                    onClick={() => setShowCityForm(true)}
                    className='w-full border-2 border-dashed border-[#CBD5E1] rounded-2xl py-2 text-[#64748B] mt-4 font-semibold text-[14px] hover:border-[#10D1FC] hover:text-[#10D1FC] transition-all flex items-center justify-center gap-2'
                >
                    <IconPlus size={18} />
                    Add New City
                </button>
            )}

            {/* Footer Buttons */}
            <div className="relative flex gap-3 items-center justify-between mt-5">
                <Button
                    variant="subtle"
                    onClick={prevStep}
                    leftSection={<IoIosArrowBack />}
                    styles={{
                        root: {
                            background: 'white',
                            color: '#475569'
                        }
                    }}
                >
                    Back
                </Button>
                
                <OnboardingStepIndicator currentStep={currentStep} totalSteps={totalSteps} />
                
                <div className="flex items-center gap-2">
                  
                        <Button
                            onClick={handleContinue}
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
                        onClick={handleContinue}
                        disabled={savedCities.length === 0}
                        className={classesBtn.buttonNext}
                        styles={{
                            root: {
                                border: '1px solid #10D1FC',
                                background: '#10D1FC',
                                color: '#fff'
                            }
                        }}
                    >
                        Continue
                    </Button>
                </div>
            </div>
        </Box>
    );
};

export default WorkAreasStep;