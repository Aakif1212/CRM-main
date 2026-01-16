import { Select, Tooltip } from '@mantine/core';
import { RiEdit2Line } from "react-icons/ri";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import { HiOutlineEye } from "react-icons/hi";
import { PiPhoneThin } from "react-icons/pi";
import { BsWhatsapp } from "react-icons/bs";
import { MdOutlineMail } from "react-icons/md";
import { IconUser } from "@tabler/icons-react";
import MoreOptionsModal from "../modal/MoreOptionsModal";
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../providers/AuthProvider";
import { IoChevronDown } from "react-icons/io5";

// Avatar component with fallback
const AvatarWithFallback = ({ src, alt }) => {
    const [imageError, setImageError] = useState(false);
    
    
    
    if (imageError || !src) {
        return (
            <div className="w-10 h-10 rounded-full bg-[#EBFEFF] flex items-center justify-center flex-shrink-0">
                <IconUser size={20} color="#10D1FC" />
            </div>
        );
    }
    
    return (
        <img
        src={src}
        alt={alt}
        className="w-10 h-10 rounded-full object-cover"
        onError={() => setImageError(true)}
        />
    );
};

const ActionsSection = ({ listing, onStatusChange,  onMoreOptions, showStatusDropdown = true, role = 'superadmin', projectPresentation = 'whole', onEdit, isUnit = false, unit = null, isProfileProject = false }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [moreOptionsOpened, setMoreOptionsOpened] = useState(false);
    


  const isIsrael = user?.language === 'il';

    // ✅ Define status labels for languages
    const STATUS_LABELS = {
        en: { Published: 'Published', 'In Review': 'In Review', Draft: 'Draft' },
        il: { Published: 'פורסם', 'In Review': 'בבדיקה', Draft: 'טיוטה' },
    };

    // ✅ Memoize options so they update whenever language changes
    const statusOptions = useMemo(() => {
        return ['Published', 'In Review', 'Draft'].map((status) => ({
            value: status, // backend value
            label: STATUS_LABELS[isIsrael ? 'il' : 'en'][status], // display label
        }));
    }, [isIsrael]);// recompute whenever language changes



    
    // Use actual user role from auth context, fallback to prop
    const actualRole = user?.role || role;
    
    // Helper to format phone number for WhatsApp link (remove spaces, dashes, parentheses)
    const formatPhoneForWhatsApp = (phone) => {
        if (!phone) return '';
        // Remove all non-digit characters except +
        return phone.replace(/[^\d+]/g, '');
    };
    
    const handleSelect = () => {
        if (onMoreOptions) {
            onMoreOptions('select', listing, isUnit, unit);
        }
        setMoreOptionsOpened(false);
    };

    const handleShare = () => {
        if (onMoreOptions) {
            onMoreOptions('share', listing, isUnit, unit);
        }
        setMoreOptionsOpened(false);
    };

    const handleDelete = () => {
        if (onMoreOptions) {
            onMoreOptions('delete', listing);
        }
        setMoreOptionsOpened(false); // Close more options modal so delete modal can show
    };

    const handleBoost = () => {
        // Handle boost listing action
        console.log('Boost listing:', listing.id);
    };

    const handleView = (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Show coming soon tooltip instead of navigating
        // The tooltip will be handled by the Tooltip component wrapper
    };

    // Determine if this is a project
    const isProject = listing.developer || listing.listingType === 'project';

    const handleEdit = () => {
        if (onEdit) {
            onEdit(listing);
        } else {
            // Default navigation logic
            const listingId = listing.id;
            const isProject = listing.developer || listing.listingType === 'project';
            
            if (actualRole === 'superadmin') {
                // For super admin, check if listing has userId (created for a user)
                const userId = listing.userId || listing.owner?.id;
                if (isProject) {
                    if (userId) {
                        // Created for a specific user - use admin route with userId
                        navigate(`/superadmin/users/${userId}/upload-project?id=${listingId}&mode=edit`);
                    } else {
                        // Super admin's own project - use superadmin route
                        navigate(`/superadmin/edit-project?id=${listingId}&mode=edit`);
                    }
                } else {
                    if (userId) {
                        // Created for a specific user - use admin route with userId
                        navigate(`/superadmin/users/${userId}/create-listing?id=${listingId}&mode=edit`);
                    } else {
                        // Super admin's own listing - use superadmin route
                        navigate(`/superadmin/edit-listing?id=${listingId}&mode=edit`);
                    }
                }
            } else {
                // For individual users
                if (isProject) {
                    if (actualRole === 'developer' || actualRole === 'marketer') {
                        const routePrefix = actualRole === 'developer' ? 'developer' : 'marketer';
                        navigate(`/${routePrefix}/upload-project?id=${listingId}&mode=edit`);
                    } else if (actualRole === 'agent') {
                        navigate(`/agent/add-project?id=${listingId}&mode=edit`);
                    }
                } else {
                    if (actualRole === 'agent') {
                        navigate(`/agent/create-listing?id=${listingId}&mode=edit`);
                    } else if (actualRole === 'owner' || actualRole === 'private-owner') {
                        navigate(`/private-owner/create-listing?id=${listingId}&mode=edit`);
                    }
                }
            }
        }


    };

    


   





    return (
        <div className="w-[290px] p-2 pb-0 bg-[#F8FAFC] border-gray-100 flex flex-col">
            <div>
                <div className="text-sm font-[500] text-[#475569] mb-2">Actions</div>
                
                
                {/* Boost Listing/Project Button - Show for owner/agent/developer (on top) */}
                {!showStatusDropdown && (
                    <button 
                        onClick={handleBoost}
                        className="w-full bg-[#10D1FC] py-2 px-4 rounded-full mb-2 flex items-center justify-center gap-2 transition-all hover:bg-[#0EBDE5]"
                    >
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span className="text-white font-bold text-[14px]">
                            {isProject ? "Boost Project" : "Boost Listing"}
                        </span>
                    </button>
                )}

                {/* Status Dropdown - Only show for admin */}
              {showStatusDropdown && (
  <div className="mb-2">
    <Select
      key={user?.language} // forces re-render when language changes
      value={listing.status} // backend status value
      data={statusOptions}
      getOptionLabel={(option) => option.label} // use label from options
      onChange={(value) => onStatusChange(listing.id, value)}
      rightSection={<IoChevronDown size={16} className="text-gray-400" />}
      styles={{
        input: {
          border:
            listing.status === 'Published'
              ? '1px solid #27C840'
              : listing.status === 'In Review'
              ? '1px solid #F59E0B'
              : '1px solid #6B7280',
          borderRadius: '9999px',
          padding: '6px 12px',
          fontSize: '12px',
          backgroundColor:
            listing.status === 'Published'
              ? '#EBFFEE'
              : listing.status === 'In Review'
              ? '#FFF4EB'
              : '#F3F4F6',
          color:
            listing.status === 'Published'
              ? '#27C840'
              : listing.status === 'In Review'
              ? '#F59E0B'
              : '#6B7280',
          fontWeight: 600,
        },
      }}
    />
  </div>
)}




                <div className="flex gap-2 mb-2">
                    <button 
                        onClick={handleEdit}
                        className="flex-1 border border-[#CBD5E1] py-[6px] px-3 rounded-full flex items-center justify-center gap-2 transition-all hover:bg-gray-50"
                    >
                        <RiEdit2Line className="w-4 h-4 text-[#475569] font-bold" />
                        <span className="text-[#475569] font-bold text-[14px]">Edit</span>
                    </button>
                    <Tooltip label="Coming Soon" withArrow>
                        <button 
                            onClick={handleView}
                            className="flex-1 border border-[#CBD5E1] py-[6px] px-3 rounded-full flex items-center justify-center gap-2 transition-all hover:bg-gray-50"
                        >
                            <HiOutlineEye className="w-4 h-4 text-[#475569] font-bold" />
                            <span className="text-[#475569] font-bold text-[14px]">View</span>
                        </button>
                    </Tooltip>
                </div>
                <MoreOptionsModal
                    opened={moreOptionsOpened}
                    onClose={() => setMoreOptionsOpened(false)}
                    onSelect={handleSelect}
                    onShare={handleShare}
                    onDelete={handleDelete}
                    listing={listing}
                    unit={unit}
                    role={role}
                    isProject={isProject}
                    projectPresentation={projectPresentation}
                    isUnit={isUnit}
                    isProfileProject={isProfileProject}
                    target={
                        <button 
                            onClick={() => setMoreOptionsOpened(!moreOptionsOpened)}
                            className="w-full bg-transparent border border-[#CBD5E1] text-[#475569] font-bold py-2 px-4 rounded-full mb-2 flex items-center justify-center gap-2 transition-all hover:bg-gray-50"
                        >
                            <HiOutlineDotsHorizontal className="w-4 h-4 text-[#475569] font-bold" />
                            <span className="text-[#475569] font-bold text-[14px]">More Options</span>
                        </button>
                    }
                />
            </div>

            <div className="h-px bg-gray-200 mb-1" />

            {/* Contact Section */}
            <div>
                <div className="text-sm font-[500] leading-5 text-[#475569] mb-1">Contact</div>

                <div className="flex items-center bg-white border border-[#E2E8F0] rounded-2xl px-2 py-1 gap-3 mb-3">
                    <AvatarWithFallback
                        src={
                            (isUnit && unit?.contactAvatar) 
                                ? unit.contactAvatar 
                                : listing.owner?.avatar || listing.creator?.avatar || listing.owner?.profileImage || listing.creator?.profileImage
                        }
                        alt={
                            (isUnit && unit?.contactName) 
                                ? unit.contactName 
                                : listing.owner?.fullName || listing.creator?.fullName || "Contact"
                        }
                    />
                    <div className="flex-1 flex flex-col min-w-0">
                        <div className="font-medium text-sm text-gray-900 flex items-center gap-1 min-w-0">
                            {(() => {
                                const contactName = (isUnit && unit?.contactName) 
                                    ? unit.contactName 
                                    : listing.owner?.fullName || listing.creator?.fullName || listing.owner?.name || listing.creator?.name || "Contact Person";
                                const contactId = (isUnit && unit) 
                                    ? (listing.owner?.id || listing.creator?.id || listing.userId)
                                    : (listing.owner?.id || listing.creator?.id || listing.userId);
                                const isCurrentUser = user?.id === contactId || user?.email === listing.owner?.email || user?.email === listing.creator?.email;
                                
                                return (
                                    <>
                                        
                                        <span className="truncate" title={contactName}>
                                            {contactName}
                                        </span>
                                        {isCurrentUser && (
                                            <span className="text-[#10D1FC] font-medium text-xs flex-shrink-0">(You)</span>
                                        )}
                                    </>
                                );
                            })()}
                        </div>
                        {(() => {
                            const contactRole = (isUnit && unit?.contactRole) 
                                ? unit.contactRole 
                                : listing.owner?.role || listing.creator?.role;
                            if (contactRole) {
                                const displayRole = contactRole === 'agent' ? 'Agent' : 
                                                  contactRole === 'developer' ? 'Developer' : 
                                                  contactRole === 'owner' || contactRole === 'private-owner' ? 'Owner' : 
                                                  contactRole === 'marketer' ? 'Marketer' : 
                                                  contactRole;
                                const maxLength = 15;
                                const truncatedRole = displayRole.length > maxLength ? `${displayRole.substring(0, maxLength)}...` : displayRole;
                                return (
                                    <div className="text-xs text-gray-500 truncate" title={displayRole}>
                                        {truncatedRole}
                                    </div>
                                );
                            }
                            return null;
                        })()}
                    </div>
                    {/* Contact Icons - In a row next to contact info */}
                    <div className="flex items-center gap-1.5">
                        {(() => {
                            // Get phone number from owner/creator or listing level
                            const phoneNumber = listing.owner?.phoneNumber || listing.creator?.phoneNumber || listing.contactNumber;
                            return phoneNumber ? (
                                <a 
                                    href={`tel:${phoneNumber}`}
                                    className="bg-[#E6F8FF] hover:bg-[#D9F3FF] text-[#00AEEB] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                    title={phoneNumber}
                                >
                                    <PiPhoneThin className="w-4 h-4" />
                                </a>
                            ) : null;
                        })()}
                        {(() => {
                            // Get whatsapp from owner/creator or listing level
                            const whatsappNumber = listing.owner?.whatsapp || listing.creator?.whatsapp || listing.whatsappNumber;
                            return whatsappNumber ? (
                                <a 
                                    href={`https://wa.me/${formatPhoneForWhatsApp(whatsappNumber)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-[#E9FFE9] hover:bg-[#D9FFD9] text-[#25D366] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                    title={whatsappNumber}
                                >
                                    <BsWhatsapp className="w-3.5 h-3.5" />
                                </a>
                            ) : null;
                        })()}
                        {(() => {
                            // Get email from owner/creator or listing level
                            const email = listing.owner?.email || listing.creator?.email || listing.email;
                            return email ? (
                                <a 
                                    href={`mailto:${email}`}
                                    className="bg-[#FFF4E5] hover:bg-[#FFEBCD] text-[#FF9500] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                    title={email}
                                >
                                    <MdOutlineMail className="w-4 h-4" />
                                </a>
                            ) : null;
                        })()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActionsSection;

