import React from "react";
import { Popover } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { FaRegTrashCan } from "react-icons/fa6";
import { HiOutlineShare, HiCheckCircle } from "react-icons/hi2";
import { HiCalendar, HiOutlineUserGroup, HiPencil, HiBell } from "react-icons/hi";

const MoreOptionsModal = ({ opened, onClose, onSelect, onShare, onDelete, listing, target, role = 'superadmin', isProject = false, projectPresentation = 'whole', isUnit = false, isProfileProject = false, unit = null }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const handleSelect = () => {
    onSelect();
    onClose();
  };

  const handleShare = async () => {
    try {
      // For units, use unit ID if available, otherwise use listing ID
      let listingId = null;
      if (isUnit && unit) {
        listingId = unit.id || unit.unitId;
      } else if (listing) {
        listingId = listing.id;
      }
      
      if (!listingId) {
        console.error('Cannot share: No valid ID found', listing, unit);
        onClose();
        return;
      }
      
      // Determine if it's a project or listing
      const isProjectType = listing?.developer || listing?.listingType === 'project' || listing?.propertyCategory === 'project';
      const shareUrl = isProjectType 
        ? `${window.location.origin}/project/${listingId}`
        : `${window.location.origin}/listing/${listingId}`;
      
      await navigator.clipboard.writeText(shareUrl);
      console.log('Link copied to clipboard:', shareUrl);
      
      // Show success notification
      notifications.show({
        title: 'Link Copied',
        message: 'Property link has been copied to clipboard',
        color: 'green',
        autoClose: 3000,
      });
      
      // Don't call onShare callback - just copy link and close
      onClose();
    } catch (error) {
      console.error('Failed to copy link to clipboard:', error);
      onClose();
    }
  };

  const handleDelete = () => {
    onDelete();
    // Don't close - let delete modal handle it
  };

  const handleManageUnits = () => {
    if (!listing || !listing.id) {
      console.error('Cannot manage units: No valid listing ID found');
      onClose();
      return;
    }

    const listingId = listing.id;
    const actualRole = user?.role || role;
    
    // Units step is at index 5 (0-indexed) in the steps array
    const unitsStepIndex = 5;

    if (actualRole === 'superadmin') {
      const userId = listing.userId || listing.owner?.id;
      if (userId) {
        navigate(`/superadmin/users/${userId}/upload-project?id=${listingId}&mode=edit&step=${unitsStepIndex}`);
      } else {
        navigate(`/superadmin/edit-project?id=${listingId}&mode=edit&step=${unitsStepIndex}`);
      }
    } else if (actualRole === 'developer' || actualRole === 'marketer') {
      const routePrefix = actualRole === 'developer' ? 'developer' : 'marketer';
      navigate(`/${routePrefix}/upload-project?id=${listingId}&mode=edit&step=${unitsStepIndex}`);
    } else if (actualRole === 'agent') {
      navigate(`/agent/add-project?id=${listingId}&mode=edit&step=${unitsStepIndex}`);
    }
    
    onClose();
  };

  return (
    <Popover
      opened={opened}
      onChange={onClose}
      position="bottom"
      offset={8}
      withArrow
      shadow="md"
      width={280}
      withinPortal
      middlewares={{ flip: true, shift: true }}
    >
      <Popover.Target>
        {target}
      </Popover.Target>
      <Popover.Dropdown>
      <div className="space-y-2.5">
        {/* Top Actions - Show for all roles */}
        <div className="flex gap-2">
          <button
            onClick={handleSelect}
            className="flex-1 flex items-center justify-center gap-1.5 border border-gray-300 rounded-lg py-1.5 px-2 hover:bg-gray-50 transition-colors"
          >
            <HiCheckCircle className="w-4 h-4 text-gray-700" />
            <span className="text-xs font-medium text-gray-700">Select</span>
          </button>
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-1.5 border border-gray-300 rounded-lg py-1.5 px-2 hover:bg-gray-50 transition-colors"
          >
            <HiOutlineShare className="w-4 h-4 text-gray-700" />
            <span className="text-xs font-medium text-gray-700">Share</span>
          </button>
          <button
            onClick={handleDelete}
            className="flex-1 flex items-center justify-center gap-1.5 border border-red-300 text-red-600 rounded-lg py-1.5 px-2 hover:bg-red-50 transition-colors"
          >
            <FaRegTrashCan className="w-4 h-4 text-red-600" />
            <span className="text-xs font-medium text-red-600">Delete</span>
          </button>
        </div>

        {/* Unit Individual Options - For agent, developer, marketer when viewing individual units */}
        {isUnit && (role === 'agent' || role === 'developer' || role === 'marketer' || role === 'superadmin') && (
          <>
            {/* Agent: Client Management with Match Clients, Reminder section, and Media Management */}
            {(role === 'agent' || role === 'superadmin') && (
              <>
                {/* Client Management */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Client Management</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiCalendar className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Schedule Visit</span>
                    </button>
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiOutlineUserGroup className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Match Clients</span>
                    </button>
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      <span className="text-xs text-gray-700">Send Visit Card</span>
                    </button>
                  </div>
                </div>
                {/* Reminder Section */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Reminder</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiBell className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Set Reminder</span>
                    </button>
                  </div>
                </div>
                {/* Media Management */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Media Management</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiPencil className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Manage Media</span>
                    </button>
                  </div>
                </div>
              </>
            )}
            
            {/* Developer/Marketer: Client Management (without Match Clients) and Media Management */}
            {(role === 'developer' || role === 'marketer') && (
              <>
                {/* Client Management - Only Schedule Visit and Send Visit Card */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Client Management</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiCalendar className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Schedule Visit</span>
                    </button>
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      <span className="text-xs text-gray-700">Send Visit Card</span>
                    </button>
                  </div>
                </div>
                {/* Media Management */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Media Management</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiPencil className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Manage Media</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* Developer/Marketer-specific options for "As Whole" view (when not viewing individual unit) */}
        {(role === 'developer' || role === 'marketer') && !isUnit && (
          <>
            {projectPresentation === 'whole' ? (
              // More options for "As Whole" view
              <>
                {/* Unit Management */}
                {isProject && !isProfileProject && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Unit Management</h3>
                    <div className="space-y-0.5">
                      <button 
                        onClick={handleManageUnits}
                        className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left"
                      >
                        <HiPencil className="w-4 h-4 text-gray-600" />
                        <span className="text-xs text-gray-700">Manage Units</span>
                      </button>
                    </div>
                  </div>
                )}
                {/* Client Management */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Client Management</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiCalendar className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Schedule Visit</span>
                    </button>
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiOutlineUserGroup className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Match Clients</span>
                    </button>
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      <span className="text-xs text-gray-700">Send Visit Card</span>
                    </button>
                  </div>
                </div>
                {/* Agreements & Documentation */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Agreements & Documentation</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiPencil className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Sign Owner Agreement</span>
                    </button>
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiPencil className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Sign Client Agreement</span>
                    </button>
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiBell className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Set Reminder</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              // Less options for "Units Individual" view (when projectPresentation is 'individual' but not viewing a specific unit)
              <>
                {/* Client Management - Only Schedule Visit and Send Visit Card */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Client Management</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiCalendar className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Schedule Visit</span>
                    </button>
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      <span className="text-xs text-gray-700">Send Visit Card</span>
                    </button>
                  </div>
                </div>
                {/* Media Management */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Media Management</h3>
                  <div className="space-y-0.5">
                    <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                      <HiPencil className="w-4 h-4 text-gray-600" />
                      <span className="text-xs text-gray-700">Manage Media</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* Unit Management - Only for projects (admin and agent), but not when viewing individual units */}
        {/* Note: Developer/Marketer have Unit Management in their specific section above */}
        {isProject && (role === 'superadmin' || role === 'agent') && !isUnit && !isProfileProject && (
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Unit Management</h3>
            <div className="space-y-0.5">
              <button 
                onClick={handleManageUnits}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left"
              >
                <HiPencil className="w-4 h-4 text-gray-600" />
                <span className="text-xs text-gray-700">Manage Units</span>
              </button>
            </div>
          </div>
        )}

        {/* Client Management Section - Show for admin, agent, and owner (not developer/marketer, and not when viewing individual unit) */}
        {(role === 'superadmin' || role === 'agent' || role === 'owner' || role === 'private-owner') && role !== 'developer' && role !== 'marketer' && !isUnit && (
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Client Management</h3>
            <div className="space-y-0.5">
              <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <HiCalendar className="w-4 h-4 text-gray-600" />
                <span className="text-xs text-gray-700">Schedule Visit</span>
              </button>
              {(role === 'superadmin' || role === 'agent') && (
                <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                  <HiOutlineUserGroup className="w-4 h-4 text-gray-600" />
                  <span className="text-xs text-gray-700">Match Clients</span>
                </button>
              )}
              <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                <span className="text-xs text-gray-700">Send Visit Card</span>
              </button>
              {/* Set Reminder - Show in Client Management for owner */}
              {(role === 'owner' || role === 'private-owner') && (
                <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
                  <HiBell className="w-4 h-4 text-gray-600" />
                  <span className="text-xs text-gray-700">Set Reminder</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Agreements & Documentation Section - Show for admin and agent (not owner, not developer/marketer, not when viewing individual unit) */}
        {(role === 'superadmin' || role === 'agent') && role !== 'developer' && role !== 'marketer' && role !== 'owner' && role !== 'private-owner' && !isUnit && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1.5">Agreements & Documentation</h3>
          <div className="space-y-0.5">
            <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <HiPencil className="w-4 h-4 text-gray-600" />
              <span className="text-xs text-gray-700">Sign Owner Agreement</span>
            </button>
            <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <HiPencil className="w-4 h-4 text-gray-600" />
              <span className="text-xs text-gray-700">Sign Client Agreement</span>
            </button>
            <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <HiBell className="w-4 h-4 text-gray-600" />
              <span className="text-xs text-gray-700">Set Reminder</span>
            </button>
          </div>
        </div>
        )}

        {/* Change Current Activation Status - For admin and owner */}
        {/* {(!isUnit) && (
        <div className="pt-1.5 border-t border-gray-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-gray-700">Change Current Activation Status</span>
            <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
              <input type="checkbox" className="sr-only peer" defaultChecked={listing?.status === 'Published'} />
              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500"></div>
            </label>
          </div>
        </div>
        )} */}
      </div>
      </Popover.Dropdown>
    </Popover>
  );
};

export default MoreOptionsModal;

