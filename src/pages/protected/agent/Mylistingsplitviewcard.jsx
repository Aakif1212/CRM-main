import { MdOutlineMail, MdOutlinePinDrop } from "react-icons/md";
import { LuBedDouble } from "react-icons/lu";
import { BiBath } from "react-icons/bi";
import { BiArea } from "react-icons/bi";
import { HiOutlineEye } from "react-icons/hi";
import { PiPhoneThin } from "react-icons/pi";
import { BsWhatsapp } from "react-icons/bs";
import { TbRocket } from "react-icons/tb";

export default function MyListingSplitViewCard({ listing }) {
    const getBadgeColors = (badge) => {
        if (badge === "For Sale") return "bg-blue-500 text-white";
        if (badge === "For Rent") return "bg-blue-500 text-white";
        if (badge === "New") return "bg-green-500 text-white";
        if (badge === "Hot") return "bg-red-500 text-white";
        if (badge === "Published") return "bg-[#22C55E] text-white";
        if (badge === "In Review") return "bg-[#F59E0B] text-white";
        return "bg-gray-500 text-white";
    };

    // Helper to format phone number for WhatsApp link (remove spaces, dashes, parentheses)
    const formatPhoneForWhatsApp = (phone) => {
        if (!phone) return '';
        // Remove all non-digit characters except +
        return phone.replace(/[^\d+]/g, '');
    };

    return (
        <div className="bg-white rounded-2xl w-full shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow ">
            {/* Image Section */}
            <div className="relative h-[180px]">
                <img
                    src={listing.image || "/placeholder.svg"}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                />

                {/* Status Badge - Top Left */}
                {listing.status && (
                    <div className={`absolute top-3 left-3 px-3 py-1 rounded-md text-xs font-semibold ${getBadgeColors(listing.status)}`}>
                        {listing.status}
                    </div>
                )}

                {/* Bottom Info Bar */}
                <div className="absolute bottom-3 left-1 right-1 bg-white rounded-md backdrop-blur-sm px-3 py-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-gray-700">
                        <div className="flex items-center gap-1">
                            <LuBedDouble className="w-3.5 h-3.5" />
                            <span className="font-medium">{listing.specs.beds} Beds</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <BiArea className="w-3.5 h-3.5" />
                            <span className="font-medium">{listing.specs.area} sqm</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <BiBath className="w-3.5 h-3.5" />
                            <span className="font-medium">{listing.specs.baths}Bathroom</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            <span className="font-medium">Apartment</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-3">
                {/* Title */}
                <div className=" flex items-center justify-between">
                    <h3 className="text-base font-bold text-gray-900 mb-1 line-clamp-1">
                        {listing.title.substring(0, 14)}
                    </h3>
                    <div>
                        <span className="text-[16px] font-bold text-[#2563EB]">
                            ${listing.price?.toLocaleString()}k
                        </span>
                    </div>
                </div>

                {/* Location */}
                <div className=" flex items-center justify-between">
                    <div className="flex items-center gap-1 mb-2">
                        <MdOutlinePinDrop className="w-3.5 h-3.5 text-[#10D1FC] flex-shrink-0" />
                        <span className="text-xs text-gray-600 line-clamp-1">
                            {listing.location}
                        </span>

                    </div>
                    <div className="flex items-baseline justify-between mb-3">

                        {listing.moreOptions && (
                            <span className="text-xs text-[#3B82F6] font-medium">
                                +{listing.moreOptions} more options
                            </span>
                        )}
                    </div>
                </div>

                {/* Price and Options */}


                {/* Performance Matrix */}
                <div className="mb-3">
                    <h4 className="text-xs font-semibold text-gray-900 mb-2">
                        Performance Matrix
                    </h4>
                    <div className="grid grid-cols-5 gap-1.5">
                        <div className="text-center bg-[#F8FAFC] rounded-sm">
                            <div className="flex items-center justify-center mb-1">
                                <div className="w-6 h-6 rounded-full bg-[#EBFEFF] flex items-center justify-center">
                                    <TbRocket className="w-3.5 h-3.5 text-[#10D1FC]" />
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                ${listing.metrics.boostSpend}
                            </div>
                            <div className="text-[9px] text-gray-500">Boost</div>
                        </div>
                        <div className="text-center bg-[#F8FAFC] rounded-sm">
                            <div className="flex items-center justify-center mb-1">
                                <div className="w-6 h-6 rounded-full bg-[#FFF1F2] flex items-center justify-center">
                                    <svg className="w-3.5 h-3.5 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                {listing.metrics.likes}
                            </div>
                            <div className="text-[9px] text-gray-500">Likes</div>
                        </div>
                        <div className="text-center bg-[#F8FAFC] rounded-sm">
                            <div className="flex items-center justify-center mb-1">
                                <div className="w-6 h-6 rounded-full bg-[#FFFBEB] flex items-center justify-center">
                                    <HiOutlineEye className="w-3.5 h-3.5 text-yellow-500" />
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                {listing.metrics.views}
                            </div>
                            <div className="text-[9px] text-gray-500">Views</div>
                        </div>
                        <div className="text-center bg-[#F8FAFC] rounded-sm">
                            <div className="flex items-center justify-center mb-1">
                                <div className="w-6 h-6 rounded-full bg-[#F1F5F9] flex items-center justify-center">
                                    <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                ${listing.metrics.documents}
                            </div>
                            <div className="text-[9px] text-gray-500">Doc</div>
                        </div>
                        <div className="text-center bg-[#F8FAFC] rounded-sm">
                            <div className="flex items-center justify-center mb-1">
                                <div className="w-6 h-6 rounded-full bg-[#F0FDF4] flex items-center justify-center">
                                    <svg className="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[10px] font-semibold text-gray-900">
                                {listing.metrics.daysListed}
                            </div>
                            <div className="text-[9px] text-gray-500">Days List</div>
                        </div>
                    </div>
                </div>

                {/* Owner Section */}
                <div className="mb-2 bg-white border border-[#E2E8F0] rounded-xl p-1 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <img
                            src={listing.owner.avatar || "/placeholder.svg"}
                            alt={listing.owner.name}
                            className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="flex-1">
                            <div className="font-semibold text-sm text-gray-900">
                                {listing.owner.name}
                            </div>
                            <div className="text-xs text-gray-500">{listing.owner.role}</div>
                        </div>

                        {/* Contact Icons */}
                        <div className="flex items-center gap-1.5">
                            {listing.owner?.phoneNumber && (
                                <a 
                                    href={`tel:${listing.owner.phoneNumber}`}
                                    className="bg-[#E6F8FF] hover:bg-[#D9F3FF] text-[#00AEEB] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                    title={listing.owner.phoneNumber}
                                >
                                    <PiPhoneThin className="w-4 h-4" />
                                </a>
                            )}
                            {listing.owner?.whatsapp && (
                                <a 
                                    href={`https://wa.me/${formatPhoneForWhatsApp(listing.owner.whatsapp)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-[#E9FFE9] hover:bg-[#D9FFD9] text-[#25D366] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                    title={listing.owner.whatsapp}
                                >
                                    <BsWhatsapp className="w-3.5 h-3.5" />
                                </a>
                            )}
                            {listing.owner?.email && (
                                <a 
                                    href={`mailto:${listing.owner.email}`}
                                    className="bg-[#FFF4E5] hover:bg-[#FFEBCD] text-[#FF9500] w-7 h-7 rounded-full flex items-center justify-center transition-all"
                                    title={listing.owner.email}
                                >
                                    <MdOutlineMail className="w-4 h-4" />
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                    <button className="flex-1 bg-[#10D1FC]  text-white font-semibold py-1.5 px-3 rounded-full flex items-center justify-center gap-1.5 transition-all text-sm">
                        <TbRocket className="w-4 h-4" />
                        Boost Listing
                    </button>
                    <button className="w-10 h-10 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </button>
                    <button className="w-10 h-10 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all">
                        <HiOutlineEye className="w-4 h-4" />
                    </button>
                    <button className="w-10 h-10 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}