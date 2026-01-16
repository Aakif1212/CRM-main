import appConfig from '../../appConfig';

/**
 * Fetch streets matching a query in a given city using Mapbox Geocoding API
 * @param {string} query - Street name query (user input)
 * @param {string} city - City name
 * @param {string} country - Country name
 * @returns {Promise<Array>} Array of street suggestions matching the query
 */
export const fetchStreets = async (query, city, country) => {
  if (!city || !country) return [];
  
  // If no query, return empty (we need at least some input to search)
  if (!query || query.trim().length < 1) return [];

  try {
    // First, get city coordinates for proximity search
    const cityQuery = `${city}, ${country}`;
    const cityResponse = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(cityQuery)}.json?access_token=${appConfig.mapbox.token}&limit=1&types=place&language=en`
    );

    let proximityParam = '';
    if (cityResponse.ok) {
      const cityData = await cityResponse.json();
      if (cityData.features && cityData.features.length > 0) {
        const [lng, lat] = cityData.features[0].center;
        proximityParam = `&proximity=${lng},${lat}`;
      }
    }

    // Search for streets matching the query in the city
    // Use a more specific query to get better results
    const streetQuery = `${query}, ${city}, ${country}`;
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(streetQuery)}.json?access_token=${appConfig.mapbox.token}&types=address${proximityParam}&limit=20&language=en`
    );

    if (!response.ok) return [];

    const data = await response.json();
    
    if (!data.features || data.features.length === 0) return [];

    // Extract unique street names with relevance scoring
    const streets = new Map();
    const queryLower = query.toLowerCase().trim();
    
    data.features.forEach((feature) => {
      const streetName = feature.text || feature.properties?.address || '';
      const context = feature.context || [];
      const featureCity = context.find(c => c.id?.startsWith('place'))?.text || '';
      
      // Verify it's in the correct city and not a duplicate
      if (streetName && 
          streetName.toLowerCase() !== city.toLowerCase() &&
          streetName.toLowerCase() !== country.toLowerCase() &&
          !streets.has(streetName.toLowerCase())) {
        
        // Calculate relevance score for better sorting
        const streetNameLower = streetName.toLowerCase();
        let relevance = 0;
        
        // Exact match gets highest score
        if (streetNameLower === queryLower) {
          relevance = 100;
        }
        // Starts with query gets high score
        else if (streetNameLower.startsWith(queryLower)) {
          relevance = 80;
        }
        // Contains query gets medium score
        else if (streetNameLower.includes(queryLower)) {
          relevance = 60;
        }
        // Verify it's in the correct city
        else if (featureCity.toLowerCase() === city.toLowerCase()) {
          relevance = 40;
        }
        
        // Only include if it has some relevance or matches the city
        if (relevance > 0 || featureCity.toLowerCase() === city.toLowerCase()) {
          streets.set(streetName.toLowerCase(), {
            value: streetName,
            label: streetName,
            fullAddress: feature.place_name,
            coordinates: feature.center,
            relevance: relevance
          });
        }
      }
    });

    // Sort streets by relevance (highest first), then alphabetically
    return Array.from(streets.values())
      .sort((a, b) => {
        // First sort by relevance
        if (b.relevance !== a.relevance) {
          return b.relevance - a.relevance;
        }
        // Then alphabetically
        return a.label.localeCompare(b.label);
      });
  } catch (error) {
    console.error('Error fetching streets:', error);
    return [];
  }
};

/**
 * Get coordinates for a street location
 * @param {string} streetName - Street name
 * @param {string} city - City name
 * @param {string} country - Country name
 * @returns {Promise<Object|null>} Coordinates {latitude, longitude} or null
 */
export const getStreetCoordinates = async (streetName, city, country) => {
  if (!streetName || !city || !country) return null;

  try {
    const streetQuery = `${streetName}, ${city}, ${country}`;
    
    // First try with address type
    let response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(streetQuery)}.json?access_token=${appConfig.mapbox.token}&types=address&limit=1&language=en`
    );

    if (response.ok) {
      const data = await response.json();
      if (data.features && data.features.length > 0) {
        const [longitude, latitude] = data.features[0].center;
        return { latitude, longitude };
      }
    }

    // If address search fails, try without type restriction (to get street center)
    response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(streetQuery)}.json?access_token=${appConfig.mapbox.token}&limit=1&language=en`
    );

    if (!response.ok) return null;

    const data = await response.json();
    if (!data.features || data.features.length === 0) return null;

    const [longitude, latitude] = data.features[0].center;
    return { latitude, longitude };
  } catch (error) {
    console.error('Error getting street coordinates:', error);
    return null;
  }
};

/**
 * Calculate distance between two coordinates in kilometers
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

/**
 * Fetch neighborhoods within 15km radius of a location
 * @param {number} latitude - Latitude of the location
 * @param {number} longitude - Longitude of the location
 * @param {string} currentCity - Current city name to avoid using city variations
 * @returns {Promise<Array>} Array of neighborhoods within 15km
 */
export const fetchNeighborhoodsWithinRadius = async (latitude, longitude, currentCity = null) => {
  if (!latitude || !longitude) return [];

  try {
    const neighborhoods = new Map();
    const cityToCompare = currentCity || '';

    // Helper functions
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

    const looksLikeStreetAddress = (text) => {
      if (!text) return false;
      if (/\d/.test(text)) return true;
      return false;
    };

    // Strategy 1: Use reverse geocoding to get nearby places from context
    const reverseGeocodeUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${appConfig.mapbox.token}&types=neighborhood,locality,district,postcode&limit=20&language=en`;
    
    // Strategy 2: Search in multiple directions using proximity search
    const proximityParam = `&proximity=${longitude},${latitude}`;
    
    // Search for neighborhoods and localities near the location
    // Using city name with proximity to get neighborhoods in that area
    const searchQueries = currentCity ? [currentCity] : [];

    const requests = [
      fetch(reverseGeocodeUrl), // Reverse geocode to get context
      // Search for neighborhoods in the city with proximity
      ...searchQueries.map(query => {
        return fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${appConfig.mapbox.token}&types=neighborhood,locality,district${proximityParam}&limit=20&language=en`
        );
      }),
      // Search for common neighborhood terms in the area
      ...(currentCity ? [
        'center', 'central', 'downtown', 'old city', 'new city'
      ].map(term => 
        fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(`${term}, ${currentCity}`)}.json?access_token=${appConfig.mapbox.token}&types=neighborhood,locality,district${proximityParam}&limit=20&language=en`
        )
      ) : [])
    ];

    const responses = await Promise.all(requests);

    for (const response of responses) {
      if (!response.ok) continue;

      const data = await response.json();
      if (!data.features || data.features.length === 0) continue;

      data.features.forEach((feature) => {
        const name = feature.text || feature.properties?.name || '';
        const [featureLng, featureLat] = feature.center || [];
        
        if (!name || !featureLat || !featureLng) return;

        // Calculate distance from the street location
        const distance = calculateDistance(latitude, longitude, featureLat, featureLng);
        
        // Helper to check if a neighborhood name is well-known/general
        const isWellKnownNeighborhood = (text) => {
          if (!text) return false;
          const textLower = text.toLowerCase();
          const wellKnownTerms = [
            'downtown', 'central', 'center', 'centre', 'old city', 'new city',
            'north', 'south', 'east', 'west', 'upper', 'lower', 'inner', 'outer',
            'business district', 'financial district', 'historic', 'old town',
            'city center', 'city centre', 'מרכז העיר', 'דאונטאון'
          ];
          if (wellKnownTerms.some(term => textLower.includes(term))) {
            return true;
          }
          const hasLatinChars = /[a-zA-Z]/.test(text);
          const wordCount = text.trim().split(/\s+/).length;
          if (!hasLatinChars && wordCount <= 2) {
            return false; // Likely too specific
          }
          return true;
        };
        
        // Only include if within 15km and valid
        // Prioritize closer neighborhoods (within 5km) and well-known areas
        const isClose = distance <= 5;
        const isWellKnown = isWellKnownNeighborhood(name);
        
        if (distance <= 15 &&
            !looksLikeStreetAddress(name) &&
            (!cityToCompare || !isCityNameVariation(name, cityToCompare)) &&
            !name.toLowerCase().includes('district') &&
            !neighborhoods.has(name.toLowerCase())) {
          
          // Skip very specific Hebrew-only neighborhoods that are far away
          const hasLatinChars = /[a-zA-Z]/.test(name);
          const wordCount = name.trim().split(/\s+/).length;
          const isVerySpecific = !hasLatinChars && wordCount <= 2;
          
          // Only skip if it's very specific AND far away (not well-known)
          if (!(isVerySpecific && distance > 3 && !isWellKnown)) {
            neighborhoods.set(name.toLowerCase(), {
              value: name,
              label: name,
              type: feature.place_type?.[0] || '',
              coordinates: feature.center,
              distance: Math.round(distance * 100) / 100, // Round to 2 decimal places
              isClose: isClose,
              isWellKnown: isWellKnown
            });
          }
        }
      });
    }

    // Sort by priority: well-known and close first, then by distance, then alphabetically
    return Array.from(neighborhoods.values())
      .sort((a, b) => {
        // First, prioritize well-known neighborhoods
        if (a.isWellKnown && !b.isWellKnown) return -1;
        if (!a.isWellKnown && b.isWellKnown) return 1;
        
        // Then, prioritize close neighborhoods
        if (a.isClose && !b.isClose) return -1;
        if (!a.isClose && b.isClose) return 1;
        
        // Then by distance
        if (a.distance !== b.distance) {
          return a.distance - b.distance;
        }
        
        // Finally alphabetically
        return a.label.localeCompare(b.label);
      });
  } catch (error) {
    console.error('Error fetching neighborhoods within radius:', error);
    return [];
  }
};

/**
 * Fetch all available street numbers for a given street
 * @param {string} streetName - Street name
 * @param {string} city - City name
 * @param {string} country - Country name
 * @returns {Promise<Array>} Array of all available street numbers
 */
export const fetchStreetNumbers = async (streetName, city, country) => {
  if (!streetName || !city || !country) return [];

  try {
    // Get street coordinates first
    const streetCoords = await getStreetCoordinates(streetName, city, country);
    if (!streetCoords) return [];

    // Search for addresses on this street by making multiple queries
    // We'll search with different number patterns to get comprehensive results
    const streetNumbers = new Map();
    const searchPatterns = [
      '', // Just the street name
      '1', '2', '3', '5', '10', '20', '50', '100' // Common numbers to find addresses
    ];

    // Make parallel requests for different number patterns
    const requests = searchPatterns.map(pattern => {
      const query = pattern 
        ? `${pattern} ${streetName}, ${city}, ${country}`
        : `${streetName}, ${city}, ${country}`;
      
      return fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${appConfig.mapbox.token}&types=address&limit=20&language=en&proximity=${streetCoords.longitude},${streetCoords.latitude}`
      );
    });

    const responses = await Promise.all(requests);

    for (const response of responses) {
      if (!response.ok) continue;

      const data = await response.json();
      if (!data.features || data.features.length === 0) continue;

      data.features.forEach((feature) => {
        // Extract street number from address
        const address = feature.properties?.address || '';
        const placeName = feature.place_name || '';
        
        // Try to extract number from address property
        let streetNumber = address;
        
        // If no address property, try to extract from place_name
        if (!streetNumber && placeName) {
          // Look for number at the start of the place name
          const match = placeName.match(/^(\d+[a-zA-Z]?)\s/);
          if (match) {
            streetNumber = match[1];
          }
        }
        
        // Validate it's actually a number
        if (streetNumber && /^\d+[a-zA-Z]?$/.test(streetNumber.trim()) && !streetNumbers.has(streetNumber.trim())) {
          streetNumbers.set(streetNumber.trim(), {
            value: streetNumber.trim(),
            label: streetNumber.trim(),
            fullAddress: placeName,
            coordinates: feature.center
          });
        }
      });
    }

    // Sort street numbers numerically
    return Array.from(streetNumbers.values())
      .sort((a, b) => {
        // Extract numeric part for sorting
        const numA = parseInt(a.value) || 0;
        const numB = parseInt(b.value) || 0;
        if (numA !== numB) return numA - numB;
        return a.value.localeCompare(b.value);
      });
  } catch (error) {
    console.error('Error fetching street numbers:', error);
    return [];
  }
};

/**
 * Check if a name is a variation of the city name
 * @param {string} name - Name to check
 * @param {string} city - City name
 * @returns {boolean} True if name is a variation of city
 */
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

/**
 * Reverse geocode coordinates to get address details including neighborhood
 * @param {number} latitude - Latitude
 * @param {number} longitude - Longitude
 * @param {string} currentCity - Current city name to avoid using city variations as neighborhood
 * @returns {Promise<Object>} Address details including neighborhood
 */
export const reverseGeocode = async (latitude, longitude, currentCity = null) => {
  if (!latitude || !longitude) return null;

  try {
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${appConfig.mapbox.token}&limit=1&language=en`
    );

    if (!response.ok) return null;

    const data = await response.json();
    
    if (!data.features || data.features.length === 0) return null;

    const feature = data.features[0];
    const context = feature.context || [];

    // Get city name first to avoid using it as neighborhood
    const city = context.find(c => c.id?.startsWith('place'))?.text || null;
    // Use currentCity if provided (from form), otherwise use city from context
    const cityToCompare = currentCity || city;

    // Helper to check if a string looks like a street address (contains numbers)
    const looksLikeStreetAddress = (text) => {
      if (!text) return false;
      if (/\d/.test(text)) return true;
      return false;
    };

    // Helper to check if a neighborhood name is well-known/general (not too specific)
    // Well-known neighborhoods are typically in English, longer, or contain common area terms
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
      // Prefer neighborhoods that have some Latin characters (more likely to be well-known)
      const hasLatinChars = /[a-zA-Z]/.test(text);
      // If it's very short (1-2 words) and only Hebrew, it might be too specific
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
    // 5. Skip postcode (too specific, often wrong)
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

    return {
      neighborhood: neighborhood || null,
      streetAddress: feature.properties?.address || null,
      streetNumber: feature.properties?.address_number || null,
      city: city,
      country: context.find(c => c.id?.startsWith('country'))?.text || null,
      fullAddress: feature.place_name
    };
  } catch (error) {
    console.error('Error reverse geocoding:', error);
    return null;
  }
};

