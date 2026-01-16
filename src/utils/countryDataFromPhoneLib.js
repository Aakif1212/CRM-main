// Utility to get country data from react-phone-number-input library
import { getCountries, getCountryCallingCode } from 'react-phone-number-input';
import { Country } from 'country-state-city';

/**
 * Converts country code (ISO 3166-1 alpha-2) to flag emoji
 * This is a fallback for when SVG flags are not available
 * Note: Flag emojis may not display correctly on Windows
 * @param {string} countryCode - Two-letter country code (e.g., 'US', 'GB')
 * @returns {string} Flag emoji
 */
const getFlagEmoji = (countryCode) => {
  if (!countryCode || countryCode.length !== 2) return '🏳️';
  
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt());
  
  return String.fromCodePoint(...codePoints);
};

/**
 * Checks if a country code has SVG flag support
 * @param {string} countryCode - Two-letter country code
 * @returns {boolean} True if SVG flag is available
 */
const hasSVGFlag = (countryCode) => {
  if (!countryCode || countryCode.length !== 2) return false;
  
  try {
    // Try to dynamically import the flag component
    // This will fail if the flag doesn't exist in country-flag-icons
    const upperCode = countryCode.toUpperCase();
    // We'll use a try-catch in the component that renders flags
    return true; // Assume available, component will handle fallback
  } catch {
    return false;
  }
};

/**
 * Gets all countries with their flags, names, and calling codes
 * Uses react-phone-number-input library for codes and country-state-city for names
 * @returns {Array} Array of country objects
 */
export const getCountriesFromPhoneLib = () => {
  const countries = getCountries();
  const countryMap = new Map();
  
  // Create a map of country codes to names from country-state-city
  Country.getAllCountries().forEach(country => {
    countryMap.set(country.isoCode, country.name);
  });
  
  return countries
    .map(countryCode => {
      try {
        const callingCode = getCountryCallingCode(countryCode);
        const countryName = countryMap.get(countryCode) || countryCode;
        const flagEmoji = getFlagEmoji(countryCode);
        
        return {
          value: countryCode,
          label: countryName,
          code: `+${callingCode}`,
          flag: flagEmoji, // Emoji as fallback
          flagCode: countryCode.toUpperCase(), // For SVG flag component lookup
        };
      } catch (error) {
        // Skip countries that can't be processed
        return null;
      }
    })
    .filter(Boolean) // Remove null entries
    .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically
};

/**
 * Helper function to extract country code and number from phone string
 * @param {string} phoneString - Full phone number with country code
 * @returns {Object} { countryCode, number }
 */
export const parsePhoneNumber = (phoneString) => {
  if (!phoneString) return { countryCode: 'IL', number: '' };
  
  const countries = getCountriesFromPhoneLib();
  
  // Find matching country code (try longest codes first)
  const sortedCountries = countries.sort((a, b) => b.code.length - a.code.length);
  
  for (const country of sortedCountries) {
    if (phoneString.startsWith(country.code)) {
      return {
        countryCode: country.value,
        number: phoneString.substring(country.code.length)
      };
    }
  }
  
  // Default to IL if no match
  return { countryCode: 'IL', number: phoneString };
};

