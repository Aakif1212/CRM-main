// Utility functions for Properties components

export const getBadgeColors = (badge) => {
    if (badge === "For Sale") return "bg-blue-500 text-white";
    if (badge === "For Rent") return "bg-orange-500 text-white";
    if (badge === "Short Term") return "bg-[#22C55E] text-white";
    if (badge === "Published") return "bg-[#22C55E] text-white";
    if (badge === "In Review") return "bg-[#F59E0B] text-white";
    if (badge === "Draft") return "bg-gray-500 text-white";
    return "bg-gray-500 text-white";
};

export const getPriceBadge = (listing) => {
    if (listing.forSale) return "For Sale";
    if (listing.forRent) return "For Rent";
    if (listing.shortTerm) return "Short Term";
    return "For Sale";
};

export const formatPrice = (price, currency = '$') => {
    // Convert currency code to symbol
    const getCurrencySymbol = (curr) => {
        if (!curr) return '$';
        const upperCurr = curr.toUpperCase();
        if (upperCurr === 'USD') return '$';
        if (upperCurr === 'ILS') return '₪';
        // If it's already a symbol, return as is
        if (curr === '$' || curr === '₪') return curr;
        // Default to $ if unknown
        return '$';
    };
    
    const currencySymbol = getCurrencySymbol(currency);
    
    // Handle undefined/null - return a default value instead of empty string
    if (price === undefined || price === null || isNaN(price)) {
        return `${currencySymbol}0`;
    }
    
    // Convert to number if it's a string
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    
    // Handle invalid numbers
    if (isNaN(numPrice)) {
        return `${currencySymbol}0`;
    }
    
    // Handle 0 price
    if (numPrice === 0) {
        return `${currencySymbol}0`;
    }
    
    
    
    // Format regular prices - currency symbol before number (e.g., $1,234 or ₪1,234)
    return `${currencySymbol}${numPrice.toLocaleString()}`;
};

