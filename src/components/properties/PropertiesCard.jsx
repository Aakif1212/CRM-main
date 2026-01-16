import { useState } from "react";
import ImageSection from './ImageSection';
import CardContent from './CardContent';
import ActionsSection from './ActionsSection';
import DraftCard from './DraftCard';

export default function PropertiesCard({ listing, onStatusChange, isSelected = false, onSelect, onMoreOptions, showCheckboxes = false, onDiscard, isUnit = false, unit = null, project = null, role = 'superadmin', projectPresentation = 'whole', activeTab = 'all', onRefetch, isProfileProject = false }) {
    const [showMap, setShowMap] = useState(false);

    // Helper function to check if an item is a draft (handles both "true" and "True" case-insensitively)
    const checkIsDraft = (listing) => {
        if (!listing) return false;
        const isDraftValue = listing.isDraft;
        // Check for boolean true
        if (isDraftValue === true) return true;
        // Check for string "true", "True", "TRUE" (case-insensitive)
        if (typeof isDraftValue === 'string' && isDraftValue.toLowerCase() === 'true') return true;
        // Also check isPublished: false means it's a draft
        if (listing.isPublished === false || listing.isPublished === 'false') return true;
        // Check status
        if (listing.status === 'Draft') return true;
        return false;
    };

    // Render Draft Card Layout - If on draft tab, show all items as drafts
    // Otherwise check isDraft, isPublished, and status
    // Support both "True" and "true" (case-insensitive) for isDraft
    const isDraft = activeTab === 'drafts' 
        ? true  // If we're on draft tab, API already filtered, so all items are drafts
        : checkIsDraft(listing);
    if (isDraft && !isUnit) {
        return <DraftCard listing={listing} onDiscard={onDiscard} onRefetch={onRefetch} />;
    }

    // Regular Card Layout (for Published, In Review, etc.)
    return (
        <div className={`rounded-2xl  overflow-hidden  transition-all ${
            isSelected 
                ? 'bg-[#EBFEFF] border-1 border-[#01A3FE]' 
                : 'bg-white border border-gray-200  '
        }`}>
            <div className="flex items-stretch">
                <ImageSection 
                    listing={listing}
                    showMap={showMap}
                    setShowMap={setShowMap}
                    isSelected={isSelected}
                    onSelect={onSelect}
                    showCheckboxes={showCheckboxes}
                    isUnit={isUnit}
                    unit={unit}
                />
                <CardContent listing={listing} isUnit={isUnit} unit={unit} project={project} />
                <ActionsSection 
                    listing={listing}
                    onStatusChange={role === 'superadmin' ? onStatusChange : undefined}
                    onMoreOptions={(action, listingData) => {
                        if (onMoreOptions) {
                            onMoreOptions(action, listingData, isUnit, unit);
                        }
                    }}
                    showStatusDropdown={role === 'superadmin'}
                    role={role}
                    projectPresentation={projectPresentation}
                    isUnit={isUnit}
                    unit={unit}
                    isProfileProject={isProfileProject}
                />
            </div>
        </div>
    );
}

