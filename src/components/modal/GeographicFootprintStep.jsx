import React, { useState } from 'react';
import { Box, Button, Select, Group, Checkbox } from '@mantine/core';
import { Search } from 'lucide-react';
import { Country, City } from 'country-state-city';
import { useOnboardingStore } from '../../stores/onboardingStore';
import OnboardingLogo from '../shared/OnboardingLogo';
import OnboardingStepIndicator from '../shared/OnboardingStepIndicator';
import classesBtn from '../../styles/Button.module.css';
import classes from '../../styles/Demo.module.css';
import { IoIosArrowBack } from 'react-icons/io';
import { IoChevronDown } from "react-icons/io5";

const GeographicFootprintStep = ({ currentStep, totalSteps }) => {
    const { nextStep, prevStep, formData, updateFormData } = useOnboardingStore();

    const [selectedCountry, setSelectedCountry] = useState(
        formData.geographicFootprint?.countryCode || 'IL'
    );
    const [selectedCountryName, setSelectedCountryName] = useState(
        formData.geographicFootprint?.countryName || 'Israel'
    );
    const [selectedCities, setSelectedCities] = useState(
        formData.geographicFootprint?.cities || []
    );

    // Get all countries
    const countries = Country.getAllCountries().map(country => ({
        value: country.isoCode,
        label: country.name,
        flag: country.flag
    }));

    const getCitiesForCountry = (countryCode) => {
        if (!countryCode) return [];
        const cities = City.getCitiesOfCountry(countryCode);
        const uniqueCities = Array.from(new Set(cities.map(c => c.name))).map(name => ({
            value: name,
            label: name
        }));
        return uniqueCities;
    };

    const getMajorCitiesForCountry = (countryCode) => {
        if (!countryCode) return [];
        const cities = City.getCitiesOfCountry(countryCode);
        const majorCityNames = cities.slice(0, 15).map(city => city.name);
        const allCities = Array.from(new Set([...majorCityNames, ...selectedCities]));
        return allCities;
    };

    const handleCountryChange = (value) => {
        const country = countries.find(c => c.value === value);
        setSelectedCountry(value);
        setSelectedCountryName(country?.label || '');
        setSelectedCities([]);
    };

    const handleCityChange = (value) => {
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

    const handleContinue = () => {
        // Save to store
        updateFormData({
            geographicFootprint: {
                countryCode: selectedCountry,
                countryName: selectedCountryName,
                cities: selectedCities,
            }
        });

        nextStep();
    };





    const citiesList = getMajorCitiesForCountry(selectedCountry);

    return (
        <Box p={20}>
            <OnboardingLogo />

            <h2 className='text-[#1E293B] font-bold text-[26px] leading-[40px] mt-4'>
                Your Geographic Footprint
            </h2>
            <p className='text-[#1E293B] font-[500] text-[16px] leading-6 mb-4'>
                Choose where you operate and which cities you have worked in.
            </p>

            <div className='mb-4'>
                <label className='text-[#1E293B] font-semibold text-[14px] mb-2 block'>
                    Your country
                </label>
                <Select
                    rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                    data={countries}
                    value={selectedCountry}
                    onChange={handleCountryChange}
                    placeholder="Select country"
                    searchable
                    leftSection={
                        <span className='text-xl'>
                            {countries.find(c => c.value === selectedCountry)?.flag || '🏳️'}
                        </span>
                    }
                    radius="xl"
                    classNames={classes}
                    styles={{
                        label: { fontWeight: 700, marginBottom: 4, color: '#475569', fontSize: '14px' },
                        input: { padding: '10px 12px', paddingLeft: 36, height: 42 },
                    }}
                />
            </div>

            <div className='mb-4'>
                <label className='text-[#1E293B] font-semibold text-[14px] mb-2 block'>
                    Search and Add Cities
                </label>
                <Select
                    rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                    data={getCitiesForCountry(selectedCountry)}
                    value=""
                    onChange={handleCityChange}
                    placeholder="Search for more cities"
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

            <div className='mb-4'>
                <label className='text-[#1E293B] font-bold text-[14px] mb-3 block'>
                    Major Cities in {selectedCountryName}
                </label>

                <div className='flex flex-wrap gap-2'>
                    {citiesList.map((cityName, idx) => {
                        const isSelected = selectedCities.includes(cityName);
                        return (
                            <button
                                key={idx}
                                onClick={() => toggleCity(cityName)}
                                className={`px-4 flex items-center gap-2 rounded-full border-[1.5px] font-semibold text-[14px] transition-all ${isSelected
                                    ? 'bg-white border-[#10D1FC] text-[#10D1FC]'
                                    : 'bg-white border-[#CBD5E1] text-[#1E293B]'
                                    }`}
                            >
                                {cityName}
                                <Checkbox checked={isSelected} size='18px' />
                            </button>
                        );
                    })}
                </div>
            </div>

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
                <div className='flex gap-2'>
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
                        disabled={selectedCities.length === 0}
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

export default GeographicFootprintStep;