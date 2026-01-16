import React, { useEffect, useRef, useState } from 'react';
import Map, { Marker } from 'react-map-gl/mapbox';
import appConfig from '../../../appConfig';
import { IconMapPin } from '@tabler/icons-react';

const LocationStepMap = ({ country, city, streetAddress, streetNumber, onCoordinatesChange }) => {
    const mapRef = useRef(null);
    const [coordinates, setCoordinates] = useState({
        longitude: 34.7818, // Tel Aviv default
        latitude: 32.0853,
        zoom: 13
    });
    const [markerPosition, setMarkerPosition] = useState(null);
    const [isValidAddress, setIsValidAddress] = useState(true);
    const [isGeocoding, setIsGeocoding] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Debounce timer ref
    const geocodeTimerRef = useRef(null);

    useEffect(() => {
        // Clear any existing timer
        if (geocodeTimerRef.current) {
            clearTimeout(geocodeTimerRef.current);
        }

        // Build address string from available fields
        const addressParts = [
            streetNumber,
            streetAddress,
            city,
            country
        ].filter(Boolean);

        // Only geocode if we have at least country and city
        if (!country || !city) {
            setErrorMessage('');
            setIsValidAddress(true);
            return;
        }

        const addressString = addressParts.join(', ');

        // Debounce geocoding by 800ms
        geocodeTimerRef.current = setTimeout(() => {
            geocodeAddress(addressString);
        }, 800);

        // Cleanup
        return () => {
            if (geocodeTimerRef.current) {
                clearTimeout(geocodeTimerRef.current);
            }
        };
    }, [country, city, streetAddress, streetNumber]);

    const geocodeAddress = async (address) => {
        if (!address.trim()) return;

        setIsGeocoding(true);
        setErrorMessage('');

        try {
            const encodedAddress = encodeURIComponent(address);
            const response = await fetch(
                `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodedAddress}.json?access_token=${appConfig.mapbox.token}&limit=1`
            );

            if (!response.ok) {
                throw new Error('Geocoding request failed');
            }

            const data = await response.json();

            if (data.features && data.features.length > 0) {
                const [longitude, latitude] = data.features[0].center;
                const feature = data.features[0];
                const context = feature.context || [];

                // Get city name first to avoid using it as neighborhood
                const cityFromContext = context.find(c => c.id?.startsWith('place'))?.text || null;
                // Use the city from props if available (from form), otherwise use from context
                const cityToCompare = city || cityFromContext || '';

                // Helper to check if name is a city variation
                const isCityNameVariation = (name, cityName) => {
                    if (!name || !cityName) return false;
                    const nameLower = name.toLowerCase().trim();
                    const cityLower = cityName.toLowerCase().trim();
                    if (nameLower === cityLower) return true;
                    const nameWords = nameLower.split(/[\s-]+/);
                    const cityWords = cityLower.split(/[\s-]+/);
                    if (cityWords.every(word => nameWords.includes(word))) return true;
                    if (nameLower.startsWith(cityLower) || cityLower.startsWith(nameLower)) return true;
                    return false;
                };

                // Helper to check if a string looks like a street address (contains numbers)
                const looksLikeStreetAddress = (text) => {
                    if (!text) return false;
                    if (/\d/.test(text)) return true;
                    return false;
                };

                // Helper to check if a neighborhood name is well-known/general (not too specific)
                const isWellKnownNeighborhood = (text) => {
                    if (!text) return false;
                    const textLower = text.toLowerCase();
                    // Common well-known area terms
                    const wellKnownTerms = [
                        'downtown', 'central', 'center', 'centre', 'old city', 'new city',
                        'north', 'south', 'east', 'west', 'upper', 'lower', 'inner', 'outer',
                        'business district', 'financial district', 'historic', 'old town',
                        'city center', 'city centre', 'מרכז העיר', 'דאונטאון'
                    ];
                    // Check if contains well-known terms
                    if (wellKnownTerms.some(term => textLower.includes(term))) {
                        return true;
                    }
                    // If it's in Hebrew only (non-Latin characters), it might be too specific
                    const hasLatinChars = /[a-zA-Z]/.test(text);
                    const wordCount = text.trim().split(/\s+/).length;
                    if (!hasLatinChars && wordCount <= 2) {
                        return false; // Likely too specific
                    }
                    return true; // Default to accepting it
                };

                // Extract neighborhood from context with priority:
                // 1. Well-known/general neighborhoods (city center, downtown, etc.)
                // 2. neighborhood type (most specific)
                // 3. locality type (only if it's not the city name and not a district)
                // 4. Skip district if it contains "District" (too generic)
                let neighborhood = null;
                const potentialNeighborhoods = [];
                
                // Collect all potential neighborhoods from context
                for (const item of context) {
                    const name = item.text;
                    if (!name || looksLikeStreetAddress(name)) continue;
                    
                    if (item.id?.startsWith('neighborhood')) {
                        potentialNeighborhoods.push({ name, type: 'neighborhood', priority: 2 });
                    } else if (item.id?.startsWith('locality')) {
                        if (cityToCompare && 
                            !isCityNameVariation(name, cityToCompare) &&
                            !name.toLowerCase().includes('district')) {
                            potentialNeighborhoods.push({ name, type: 'locality', priority: 3 });
                        }
                    } else if (item.id?.startsWith('district')) {
                        if (!name.toLowerCase().includes('district') &&
                            (!cityToCompare || !isCityNameVariation(name, cityToCompare))) {
                            potentialNeighborhoods.push({ name, type: 'district', priority: 4 });
                        }
                    }
                }

                // Choose the best neighborhood:
                // 1. Prefer well-known neighborhoods over very specific ones
                // 2. Prefer locality/district over very specific neighborhoods
                // 3. If all are very specific (Hebrew, short), skip them
                const wellKnown = potentialNeighborhoods.find(n => isWellKnownNeighborhood(n.name));
                if (wellKnown) {
                    neighborhood = wellKnown.name;
                } else {
                    // If no well-known neighborhood, prefer locality/district over very specific neighborhoods
                    const localityOrDistrict = potentialNeighborhoods.find(n => 
                        n.type === 'locality' || n.type === 'district'
                    );
                    if (localityOrDistrict) {
                        neighborhood = localityOrDistrict.name;
                    } else if (potentialNeighborhoods.length > 0) {
                        // Check if the first neighborhood is too specific (Hebrew only, very short)
                        const firstNeighborhood = potentialNeighborhoods[0];
                        const hasLatinChars = /[a-zA-Z]/.test(firstNeighborhood.name);
                        const wordCount = firstNeighborhood.name.trim().split(/\s+/).length;
                        
                        // If it's a very specific neighborhood (no Latin chars, 1-2 words), skip it
                        // This prevents using very small/specific areas like "מורשה" when we want more general areas
                        if (!hasLatinChars && wordCount <= 2 && firstNeighborhood.type === 'neighborhood') {
                            // Skip very specific neighborhoods - return null so user can enter manually
                            neighborhood = null;
                        } else {
                            // Use the first one (highest priority)
                            neighborhood = firstNeighborhood.name;
                        }
                    }
                }

                // If no neighborhood found in context, try to extract from place_name
                // But only if it looks like a well-known area
                if (!neighborhood) {
                    const placeNameParts = feature.place_name?.split(',') || [];
                    if (placeNameParts.length > 2) {
                        // Try to find a part that's not the city or country
                        for (let i = placeNameParts.length - 3; i >= 0; i--) {
                            const potentialNeighborhood = placeNameParts[i]?.trim();
                            // Only use it if it's a well-known area or has Latin characters
                            if (potentialNeighborhood && 
                                (!cityToCompare || !isCityNameVariation(potentialNeighborhood, cityToCompare)) &&
                                !potentialNeighborhood.toLowerCase().includes('district') &&
                                !looksLikeStreetAddress(potentialNeighborhood) &&
                                (isWellKnownNeighborhood(potentialNeighborhood) || /[a-zA-Z]/.test(potentialNeighborhood))) {
                                neighborhood = potentialNeighborhood;
                                break;
                            }
                        }
                    }
                }
                
                // Final validation: make sure neighborhood doesn't look like a street address
                if (neighborhood && looksLikeStreetAddress(neighborhood)) {
                    neighborhood = null;
                }

                // Update coordinates and marker
                setCoordinates({
                    longitude,
                    latitude,
                    zoom: 15
                });
                setMarkerPosition({ longitude, latitude });
                setIsValidAddress(true);
                setErrorMessage('');

                // Notify parent component of coordinate changes with neighborhood
                if (onCoordinatesChange) {
                    onCoordinatesChange({ 
                        latitude, 
                        longitude,
                        neighborhood: neighborhood || null
                    });
                }

                // Smoothly fly to new coordinates
                if (mapRef.current) {
                    mapRef.current.flyTo({
                        center: [longitude, latitude],
                        zoom: 15,
                        duration: 2000,
                        essential: true
                    });
                }
            } else {
                // No results found
                setIsValidAddress(false);
                setErrorMessage('Please enter a valid address');
                setMarkerPosition(null);

                // Notify parent that coordinates are invalid
                if (onCoordinatesChange) {
                    onCoordinatesChange({ latitude: null, longitude: null });
                }
            }
        } catch (error) {
            console.error('Geocoding error:', error);
            setIsValidAddress(false);
            setErrorMessage('Unable to locate address. Please check your input.');
            setMarkerPosition(null);

            // Notify parent that coordinates are invalid
            if (onCoordinatesChange) {
                onCoordinatesChange({ latitude: null, longitude: null });
            }
        } finally {
            setIsGeocoding(false);
        }
    };

    return (
        <div className="relative w-full h-full" style={{ height: '100%', minHeight: '100%' }}>
            <Map
                ref={mapRef}
                mapboxAccessToken={appConfig.mapbox.token}
                initialViewState={coordinates}
                mapStyle="mapbox://styles/mapbox/streets-v12"
                style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '0.5rem',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0
                }}
            >
                {markerPosition && (
                    <Marker
                        longitude={markerPosition.longitude}
                        latitude={markerPosition.latitude}
                        anchor="bottom"
                    >
                        <div className="relative flex flex-col items-center">
                            <div className="bg-cyan-500 rounded-full p-3 shadow-lg animate-bounce">
                                <IconMapPin size={28} className="text-white" />
                            </div>
                            <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[12px] border-l-transparent border-r-transparent border-t-cyan-500" />
                        </div>
                    </Marker>
                )}
            </Map>

            {/* Loading overlay */}
            {isGeocoding && (
                <div className="absolute inset-0 bg-white/50 flex items-center justify-center rounded-lg">
                    <div className="bg-white rounded-lg shadow-lg px-4 py-3 flex items-center gap-3">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-500"></div>
                        <span className="text-sm font-medium text-gray-700">Locating address...</span>
                    </div>
                </div>
            )}

            {/* Error message overlay */}
            {!isValidAddress && errorMessage && !isGeocoding && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium">
                    {errorMessage}
                </div>
            )}

            {/* Default state message when no address is entered */}
            {!country && !city && !isGeocoding && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-50/80 rounded-lg">
                    <div className="text-center">
                        <div className="bg-white/90 rounded-full p-4 shadow-lg inline-block mb-3">
                            <IconMapPin size={32} className="text-cyan-500" />
                        </div>
                        <p className="text-gray-600 text-sm font-medium">
                            Enter location details to view on map
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LocationStepMap;