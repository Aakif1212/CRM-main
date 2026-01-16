import React from 'react';
import pandaImage from '../../assets/image.png';

/**
 * Universal NotFound component for displaying empty states
 * @param {string} message - The message to display (e.g., "No Projects found", "No Listings found")
 * @param {string} description - Optional description text below the message
 * @param {React.ReactNode} children - Optional additional content (e.g., buttons, actions)
 */
const NotFound = ({ 
    message = "No items found", 
    description = "Try adjusting your search or filter to find what you're looking for.",
    children 
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-xl border border-gray-200 w-full">
            {/* Panda Image */}
            <div className="mb-6">
                <img 
                    src={pandaImage} 
                    alt="Not found" 
                    className="w-48 h-48 object-contain"
                />
            </div>
            
            {/* Message */}
            <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {message}
                </h3>
                
                {/* Optional Description */}
                {description && (
                    <p className="text-sm text-gray-500 max-w-md mx-auto">
                        {description}
                    </p>
                )}
                
                {/* Optional Children (buttons, actions, etc.) */}
                {children && (
                    <div className="mt-6">
                        {children}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotFound;

