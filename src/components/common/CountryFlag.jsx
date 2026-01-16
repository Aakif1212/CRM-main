import React, { useState, useEffect } from 'react';

/**
 * CountryFlag component that renders SVG flags on all platforms
 * Uses country-flag-icons for SVG flags which work on Windows
 * Falls back to emoji if SVG flag is not available
 * @param {string} countryCode - Two-letter country code (e.g., 'US', 'GB')
 * @param {string} className - Optional CSS classes
 * @param {object} style - Optional inline styles
 * @param {string} size - Flag size: '1x1', '3x2', or '4x3' (default: '3x2')
 */
const CountryFlag = ({ countryCode, className = '', style = {}, size = '3x2' }) => {
  const [FlagComponent, setFlagComponent] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!countryCode || countryCode.length !== 2) {
      setError(true);
      return;
    }

    const upperCode = countryCode.toUpperCase();
    
    // Dynamically import the flag component
    import(`country-flag-icons/react/${size}/${upperCode}`)
      .then((module) => {
        setFlagComponent(() => module.default);
        setError(false);
      })
      .catch(() => {
        // Flag not available in library, use emoji fallback
        setError(true);
      });
  }, [countryCode, size]);

  if (!countryCode || countryCode.length !== 2) {
    return <span className={className} style={style}>🏳️</span>;
  }

  // If we have the SVG flag component, render it
  if (FlagComponent && !error) {
    return (
      <FlagComponent 
        className={className} 
        style={{ width: '1em', height: '1em', display: 'inline-block', ...style }}
      />
    );
  }

  // Fallback to emoji (may not display correctly on Windows)
  const upperCode = countryCode.toUpperCase();
  const codePoints = upperCode
    .split('')
    .map(char => 127397 + char.charCodeAt());
  
  const emojiFlag = String.fromCodePoint(...codePoints);
  
  return (
    <span className={className} style={{ fontSize: '1em', display: 'inline-block', ...style }}>
      {emojiFlag}
    </span>
  );
};

export default CountryFlag;

