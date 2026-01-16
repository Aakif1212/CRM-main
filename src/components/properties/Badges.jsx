import { getBadgeColors } from './utils';
import { Tooltip } from '@mantine/core';

export const PropertyTypeBadge = ({ listingType, propertyCategory, propertyType, unitType, type, unitId }) => {
    let badgeText = null;
    
    // Determine badge text based on type
    // 1. Units - show unitType (check first, even if propertyCategory is 'project')
    if (type === 'unit' || propertyCategory === 'unit' || unitId) {
        badgeText = unitType;
    }
    // 2. Projects (as whole) - show "Project" (only if not a unit)
    else if (propertyCategory === 'project' || listingType === 'project') {
        badgeText = 'Project';
    }
    // 3. Listings - show propertyType
    else if (propertyCategory === 'listing' || listingType === 'listing') {
        badgeText = propertyType;
    }
    
    // Only show badge if we have text to display
    if (!badgeText) return null;
    
    // Capitalize first letter and keep the rest as is
    const formattedType = badgeText.charAt(0).toUpperCase() + badgeText.slice(1);
    
    return (
        <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-full">
            <svg className="w-3 h-3 text-[#475569]" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-xs font-semibold text-[#475569]">{formattedType}</span>
        </div>
    );
};

export const StatusBadge = ({ status }) => (
    status && (
        <div className={`absolute bottom-3 right-3 px-3 py-1.5 rounded-full text-xs font-semibold ${getBadgeColors(status)}`}>
            {status}
        </div>
    )
);

export const DeveloperBadge = ({ developer }) => {
    if (!developer) return null;
    
    const fullText = `Developed by ${developer}`;
    const maxWidth = '120px'; // Set a specific max width
    
    return (
        <Tooltip 
            label={fullText} 
            withArrow 
            position="bottom"
            withinPortal
        >
            <div 
                className="absolute top-3 right-3 bg-red-500 text-white px-2.5 py-1 rounded text-xs font-semibold max-w-[120px] truncate cursor-help"
                style={{ maxWidth }}
            >
                {fullText}
            </div>
        </Tooltip>
    );
};

