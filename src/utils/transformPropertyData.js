/**
 * Transform API property data to match card component structure
 */
export const transformPropertyData = (apiProperty) => {
    // Calculate days since creation
    const calculateDaysListed = (createdAt) => {
        if (!createdAt) return 0;
        const created = new Date(createdAt);
        const now = new Date();
        const diffTime = Math.abs(now - created);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    // Combine address from streetAddress, neighborhood, city, country
    const getAddress = (property) => {
        const parts = [];
        if (property.streetAddress && property.streetAddress.trim()) parts.push(property.streetAddress.trim());
        if (property.neighborhood && property.neighborhood.trim()) parts.push(property.neighborhood.trim());
        if (property.city && property.city.trim()) parts.push(property.city.trim());
        if (property.country && property.country.trim()) parts.push(property.country.trim());
        return parts.length > 0 ? parts.join(', ') : 'Location not specified';
    };
    
    // Get country separately
    const getCountry = (property) => {
        return property.country || '';
    };

    // Get all images (preserve structure with url, isCover, mediaId for listings, projects, and units)
    const getImages = (property) => {
        if (!property.images || property.images.length === 0) {
            return property.projectLogo ? [property.projectLogo] : [];
        }
        // Preserve the full image object structure (with url, isCover, mediaId, etc.)
        // This allows the carousel to work for listings and cover image sorting to work correctly
        return property.images;
    };

    // Get first amenity
    const getFirstAmenity = (amenities) => {
        if (!amenities || amenities.length === 0) return null;
        return amenities[0];
    };

    // Get price from stayTypes or default
    const getPrice = (property) => {
        if (property.stayTypes && property.stayTypes.length > 0) {
            const firstStayType = property.stayTypes[0];
            if (firstStayType.askingPrice) {
                // Extract all numbers (including decimals) from price string like "5USD", "1233USD", "66USD"
                const priceMatch = firstStayType.askingPrice.match(/(\d+(?:\.\d+)?)/);
                if (priceMatch) {
                    return parseFloat(priceMatch[1]);
                }
            }
        }
        return 0;
    };

    // Get currency from stayTypes
    const getCurrency = (property) => {
        if (property.stayTypes && property.stayTypes.length > 0) {
            const firstStayType = property.stayTypes[0];
            if (firstStayType.askingPrice) {
                // Extract currency code (USD, ILS, etc.) or symbol ($, ₪)
                const currencyMatch = firstStayType.askingPrice.match(/(USD|ILS|EUR|GBP|\$|₪)/i);
                if (currencyMatch) {
                    const curr = currencyMatch[1].toUpperCase();
                    if (curr === 'USD' || curr === '$') return '$';
                    if (curr === 'ILS' || curr === '₪') return '₪';
                    return curr;
                }
            }
        }
        return '$';
    };

    // Map status
    const mapStatus = (status, isDraft) => {
        if (isDraft) return 'Draft';
        if (status === 'published') return 'Published';
        if (status === 'in_review') return 'In Review';
        return status || 'Draft';
    };

    const isProject = apiProperty.propertyCategory === 'project';
    // Check isDraft field - handle both boolean and string formats (case-insensitive)
    // Also check isPublished: false means it's a draft
    // Support both "True" and "true" (and "TRUE") for isDraft
    const isDraftValue = apiProperty.isDraft;
    const isDraft = isDraftValue === true || 
                    (typeof isDraftValue === 'string' && isDraftValue.toLowerCase() === 'true') ||
                    apiProperty.isPublished === false ||
                    apiProperty.isPublished === 'false' ||
                    false;
    const daysListed = calculateDaysListed(apiProperty.createdAt);
    const images = getImages(apiProperty);
    const address = getAddress(apiProperty);
    const country = getCountry(apiProperty);
    
    // Collect all directions from multiple sources
    const allDirections = [];
    
    // 1. Get directions from propertyViews
    if (apiProperty.propertyViews?.directions && Array.isArray(apiProperty.propertyViews.directions)) {
        allDirections.push(...apiProperty.propertyViews.directions);
    }
    
    // 2. Get directions from balconyDetails (array of objects, each with directions array)
    if (apiProperty.balconyDetails && Array.isArray(apiProperty.balconyDetails)) {
        apiProperty.balconyDetails.forEach(balcony => {
            if (balcony.directions && Array.isArray(balcony.directions)) {
                allDirections.push(...balcony.directions);
            }
        });
    }
    
    // 3. Get directions from rooms (if they have balconyDetails)
    if (apiProperty.rooms && Array.isArray(apiProperty.rooms)) {
        apiProperty.rooms.forEach(room => {
            if (room.balconyDav && Array.isArray(room.balconyDav)) {
                room.balconyDav.forEach(balcony => {
                    if (balcony.directions && Array.isArray(balcony.directions)) {
                        allDirections.push(...balcony.directions);
                    }
                });
            }
        });
    }
    
    // Remove duplicates and get unique directions
    const uniqueDirections = Array.from(new Set(allDirections.map(dir => {
        const dirStr = typeof dir === 'string' ? dir : dir.label || dir;
        return dirStr;
    })));
    
    // Map directions to NSEW format and mark as active
    const mapDirections = (dirs) => {
        if (!dirs || dirs.length === 0) return [];
        const directionMap = {
            'North': 'N',
            'South': 'S',
            'East': 'E',
            'West': 'W',
            'Northeast': 'NE',
            'Northwest': 'NW',
            'Southeast': 'SE',
            'Southwest': 'SW'
        };
        return dirs.map(dir => {
            const dirStr = typeof dir === 'string' ? dir : dir.label || dir;
            const mapped = directionMap[dirStr] || dirStr;
            return { label: mapped, active: true };
        });
    };
    
    const directions = uniqueDirections;

    return {
        id: apiProperty.id,
        title: isProject ? apiProperty.projectName : apiProperty.propertyName,
        country: country,
        location: address,
        latitude: parseFloat(apiProperty.latitude) || null,
        longitude: parseFloat(apiProperty.longitude) || null,
        image: images[0] ? (typeof images[0] === 'string' ? images[0] : images[0].url || images[0]) : null, // First image URL
        images: images, // All images for listings, projects, and units (preserve structure with url, isCover, etc.)
        listingType: isProject ? 'project' : 'listing',
        type: apiProperty.type || null, // Preserve type field from API (e.g., "unit")
        propertyCategory: apiProperty.propertyCategory || null, // Preserve propertyCategory from API
        projectId: apiProperty.projectId || null, // Preserve projectId for units
        unitId: apiProperty.unitId || null, // Preserve unitId for units
        status: mapStatus(apiProperty.status, isDraft),
        isDraft: isDraft,
        isPublished: apiProperty.isPublished !== undefined ? apiProperty.isPublished : true,
        developer: isProject ? apiProperty.developerName : null,
        projectLogo: apiProperty.projectLogo,
        price: getPrice(apiProperty),
        currency: getCurrency(apiProperty),
        specs: {
            beds: apiProperty.numberOfRooms || 0,
            baths: apiProperty.numberOfBathrooms || 0,
            area: apiProperty.propertySize 
                ? (typeof apiProperty.propertySize === 'string' 
                    ? apiProperty.propertySize.replace(/\s*sqm\s*/i, '').trim() 
                    : String(apiProperty.propertySize))
                : null,
            floor: (apiProperty.floorNumber !== undefined && apiProperty.floorNumber !== null) ? Number(apiProperty.floorNumber) : null,
            parking: apiProperty.hasPrivateParking || apiProperty.hasParking || false,
            units: apiProperty.totalUnits || 0,
            buildings: apiProperty.totalBuildings || 0,
        },
        amenities: apiProperty.amenities || [],
        firstAmenity: getFirstAmenity(apiProperty.amenities),
        airDirections: mapDirections(directions),
        // Preserve parking fields from API
        hasParking: apiProperty.hasParking || false,
        parkingQuantity: apiProperty.parkingQuantity || null,
        hasPrivateParking: apiProperty.hasPrivateParking || false,
        privateParkingQuantity: apiProperty.privateParkingQuantity || null,
        stayTypes: apiProperty.stayTypes || [],
        metrics: {
            views: apiProperty.views || 0,
            likes: apiProperty.likes || 0,
            calls: apiProperty.calls || 0,
            whatsapp: apiProperty.whatsapp || 0,
            leads: apiProperty.leads || 0,
            boostSpend: parseFloat(apiProperty.boostAmountSpend) || 0,
            documents: 0, // Will be calculated if needed
            daysListed: daysListed,
        },
        owner: apiProperty.owner || {},
        creator: apiProperty.creator || {},
        contactNumber: apiProperty.contactNumber,
        email: apiProperty.email,
        whatsappNumber: apiProperty.whatsappNumber,
        completedSteps: apiProperty.completedSteps || [],
        currentStep: apiProperty.currentStep || 0,
        createdAt: apiProperty.createdAt,
        // For projects
        totalUnits: apiProperty.totalUnits || 0,
        // Preserve units array for projects (to calculate lowest unit price)
        units: apiProperty.units || null,
        // For listings
        propertyType: apiProperty.propertyType,
        houseCondition: apiProperty.houseCondition,
        // For units - preserve unit-specific fields from API
        unitNumber: apiProperty.unitNumber || null,
        floorNumber: apiProperty.floorNumber !== undefined && apiProperty.floorNumber !== null ? Number(apiProperty.floorNumber) : null, // Unit-specific field - preserve as number
        bedrooms: apiProperty.bedrooms || null, // Unit-specific field
        bathrooms: apiProperty.bathrooms || null, // Unit-specific field
        unitSize: apiProperty.unitSize || null, // Unit-specific field
        unitPrice: apiProperty.unitPrice || null, // Unit-specific field
        features: apiProperty.features || null, // Unit-specific field (different from amenities)
        airDirection: apiProperty.airDirection || null, // Unit-specific field (array of directions)
        availabilityStatus: apiProperty.availabilityStatus || null,
        unitType: apiProperty.unitType || null,
        buildingId: apiProperty.buildingId || null, // Building ID for unit deletion
        buildingName: apiProperty.buildingName || null, // Building name for reference
        // IMPORTANT: Preserve propertyViews object for units (contains directions, viewTypes, windowViewImages)
        propertyViews: apiProperty.propertyViews || null,
    };
};

