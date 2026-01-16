import React, { useState } from "react";
import { Checkbox } from "@mantine/core";
import { Check } from "lucide-react";
import { IconPencil } from "@tabler/icons-react";

// Helper function to format currency
const formatCurrency = (amount, currency = "USD") => {
    if (amount === null || amount === undefined || amount === '') return 'N/A';
    const numAmount = typeof amount === 'string' ? parseFloat(amount.replace(/[^0-9.-]/g, '')) : amount;
    if (isNaN(numAmount)) return 'N/A';
    const symbol = currency === "ILS" ? "₪" : "$";
    return `${symbol}${numAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

// Helper function to format date
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'N/A';
        return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
        return 'N/A';
    }
};

// Small reusable component
const InfoCard = ({ label, value, colSpan = 1 }) => (
    <div
        className={`p-3 pl-8 col-span-${colSpan} flex flex-col border border-[#CBD5E1] rounded-full`}
    >
        <span className="text-[14px] font-medium text-[#4B5563]">{label}</span>
        <span className="text-[15px] font-semibold text-[#111827] break-words overflow-wrap-anywhere">{value}</span>
    </div>
);

const TabSelector = ({ activeTab, onChange, setActiveStep, stayType }) => {
    const tabs = ["For Sale", "For Rent", "Short Term"];

    // Map tab names to stayType values
    const tabToStayTypeMap = {
        "For Sale": "sale",
        "For Rent": "rent",
        "Short Term": "short-term"
    };

    // Check if a stay type exists in the data
    const isTabEnabled = (tab) => {
        const stayTypeValue = tabToStayTypeMap[tab];
        return stayType.some(item => item.stayType === stayTypeValue);
    };

    return (
        <div className="flex items-center justify-between gap-4 mb-1">
            <div className="flex items-center gap-4 mb-1">
                {tabs.map((tab) => (
                    <Checkbox
                        key={tab}
                        label={tab}
                        checked={activeTab === tab}
                        onChange={() => onChange(tab)}
                        disabled={!isTabEnabled(tab)}
                        classNames={{
                            input: "cursor-pointer",
                            label: "cursor-pointer text-sm font-medium",
                        }}
                        styles={{
                            input: { borderRadius: "8px", borderColor: "#CBD5E1" },
                        }}
                    />
                ))}
            </div>
            <button
                onClick={() => setActiveStep(6)}
                type="button"
                className="flex items-center gap-2 text-[#01A3FE]  transition-colors"
            >
                <IconPencil size={18} />
                <span className="text-sm font-medium">Edit</span>
            </button>
        </div>
    );
};

const ForSaleScreen = ({ stayType }) => {
    const saleData = stayType.find((item) => item.stayType === "sale") || {};

    return (
        <div>
            <div className="flex items-center gap-2 mb-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">
                    Pricing & Financial Details
                </h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
                <InfoCard
                    label="Asking Price"
                    value={formatCurrency(saleData.askingPrice, saleData.currency)}
                />
                <InfoCard
                    label="Security Deposit Required"
                    value={
                        saleData.requiresSecurityDeposit
                            ? `Yes (${saleData.depositPercentage ? `${saleData.depositPercentage}% Deposit` : saleData.depositFixedPrice ? formatCurrency(saleData.depositFixedPrice, saleData.currency) : 'N/A'})`
                            : 'No'
                    }
                />
                <InfoCard
                    label="Advance Payment"
                    value={
                        saleData.requiresAdvancedPayment && saleData.advancedPaymentMonths
                            ? `${formatCurrency(saleData.advancedPaymentAmount || saleData.askingPrice, saleData.currency)} for ${saleData.advancedPaymentMonths} months`
                            : 'No'
                    }
                />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
                <InfoCard
                    label="Working with Real Estate Agent"
                    value={
                        saleData.hasRealEstateAgent
                            ? `Yes (${saleData.agentCommissionPercentage ? `${saleData.agentCommissionPercentage}% commission` : saleData.agentCommissionFixedPrice ? formatCurrency(saleData.agentCommissionFixedPrice, saleData.currency) : 'N/A'})`
                            : 'No'
                    }
                />
                <InfoCard
                    label="Monthly Building Maintenance"
                    value={saleData.hasMonthlyMaintenance ? formatCurrency(saleData.monthlyMaintenanceAmount, saleData.currency) : 'No'}
                />
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">Availability</h3>
            </div>
            <div className="grid grid-cols-2">
                <InfoCard
                    label="Possession available after signing"
                    value={
                        saleData.availableFrom
                            ? `Yes (${formatDate(saleData.availableFrom)})`
                            : saleData.availableMonthsFromNow !== null && saleData.availableMonthsFromNow !== undefined
                                ? `Yes (${saleData.availableMonthsFromNow} months from now)`
                                : 'N/A'
                    }
                />
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">Debt & Mortgage Check</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <InfoCard
                    label="Mortgage Amount"
                    value={saleData.hasMortgage ? `Yes (${formatCurrency(saleData.mortgageAmount, saleData.currency)})` : 'No'}
                />
                <InfoCard
                    label="Liens Amount"
                    value={saleData.hasDebtsRestrictions ? `Yes (${formatCurrency(saleData.debtsRestrictionsAmount, saleData.currency)})` : 'No'}
                />
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">What’s Included</h3>
            </div>
            <div className="grid grid-cols-4 gap-3">
                <InfoCard
                    label="Private Parking"
                    value={saleData.includePrivateParking ? `Yes (${saleData.parkingSlots || 'N/A'} Parking)` : 'No'}
                />
                <InfoCard
                    label="Storage Unit"
                    value={saleData.includeStorageUnit ? `Yes (${saleData.storageSize || 'N/A'} sqm)` : 'No'}
                />
                <InfoCard
                    label="Furniture & Appliances"
                    value={saleData.includeFurnitureAppliances ? `Yes (${saleData.furnitureDescription || 'N/A'})` : 'No'}
                />
                <InfoCard
                    label="Special Rights / Inclusions"
                    value={saleData.hasSpecialRights ? `Yes (${Array.isArray(saleData.specialRightsDescription) ? saleData.specialRightsDescription.join(', ') : (saleData.specialRightsDescription || 'N/A')})` : 'No'}
                />
            </div>
        </div>
    );
};

const ForRentScreen = ({ stayType }) => {
    const rentData = stayType.find((item) => item.stayType === "rent") || {};

    return (
        <div>
            <div className="flex items-center gap-2 mb-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">
                    Pricing & Financial Details
                </h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
                <InfoCard
                    label="Asking Price"
                    value={formatCurrency(rentData.askingPrice, rentData.currency)}
                />
                <InfoCard
                    label="Security Deposit Required"
                    value={
                        rentData.requiresSecurityDeposit
                            ? `Yes (${rentData.depositType ? `${rentData.depositType}: ` : ''}${rentData.depositFixedPrice ? formatCurrency(rentData.depositFixedPrice, rentData.currency) : 'N/A'})`
                            : 'No'
                    }
                />
                <InfoCard
                    label="Advance Payment"
                    value={
                        rentData.requiresAdvancedPayment
                            ? rentData.advancedPaymentAmount
                                ? `${formatCurrency(rentData.advancedPaymentAmount, rentData.currency)}`
                                : rentData.advancedPaymentDate
                                    ? `Date: ${formatDate(rentData.advancedPaymentDate)}`
                                    : 'N/A'
                            : 'No'
                    }
                />
            </div>
            <div className="grid grid-cols-2 gap-3  mt-3">
                <InfoCard
                    label="Working with Real Estate Agent"
                    value={
                        rentData.hasRealEstateAgent
                            ? `Yes (${rentData.agentCommissionPercentage ? `${rentData.agentCommissionPercentage}% commission` : rentData.agentCommissionFixedPrice ? formatCurrency(rentData.agentCommissionFixedPrice, rentData.currency) : 'N/A'})`
                            : 'No'
                    }
                />
                <InfoCard
                    label="Monthly Building Maintenance"
                    value={rentData.hasMonthlyMaintenance ? formatCurrency(rentData.monthlyMaintenanceAmount, rentData.currency) : 'No'}
                />
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">Utilities</h3>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-3">
                {(rentData.includedUtilities || []).map((item) => (
                    <div
                        key={item}
                        className="p-4 flex items-center gap-1 border border-[#34C759] rounded-full"
                    >
                        <div className="bg-[#34C759] rounded-full size-4 flex items-center justify-center">
                            <Check className="text-white" size={12} />
                        </div>
                        <span className="text-[13px] text-[#1E293B] font-semibold leading-[18px]">
                            {item}
                        </span>
                    </div>
                ))}
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">What Is Allowed?</h3>
            </div>
            <div className="grid grid-cols-4 gap-3">
                <InfoCard label="Pets Allowed" value={rentData.petsAllowed ? 'Yes' : 'No'} />
                <InfoCard label="Renovation Allowed" value={rentData.renovationAllowed ? 'Yes' : 'No'} />
                <InfoCard label="Smoking Allowed" value={rentData.smokingAllowed ? 'Yes' : 'No'} />
                <InfoCard
                    label="Purpose Allowed"
                    value={rentData.propertyCommercialType || 'N/A'}
                />
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">Living Type & Roommates</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
                <InfoCard
                    label="Unit Type"
                    value={rentData.isUnitShared
                        ? `${rentData.livingType || 'N/A'}${rentData.livingType && rentData.livingType !== 'Private room' && rentData.sharedRoomBeds ? ` (${rentData.sharedRoomBeds} Beds)` : ''}`
                        : 'Not Shared'}
                />
                <InfoCard
                    label="Gender of Roommates"
                    value={rentData.roommateGender || 'N/A'}
                />
                <InfoCard
                    label="Max Roommates"
                    value={rentData.numberOfRoommates || 'N/A'}
                />
            </div>
        </div>
    );
};

const ShortTermScreen = ({ stayType }) => {
    const shortTermData = stayType.find((item) => item.stayType === "short-term") || {};

    return (
        <div>
            <div className="flex items-center gap-2 mb-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">
                    Pricing & Financial Details
                </h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
                <InfoCard
                    label="Asking Price"
                    value={formatCurrency(shortTermData.askingPrice, shortTermData.currency)}
                />
                <InfoCard
                    label="Security Deposit Required"
                    value={
                        shortTermData.requiresSecurityDeposit
                            ? `Yes (${shortTermData.depositType ? `${shortTermData.depositType}: ` : ''}${shortTermData.depositFixedPrice ? formatCurrency(shortTermData.depositFixedPrice, shortTermData.currency) : 'N/A'})`
                            : 'No'
                    }
                />
                <InfoCard
                    label="Advance Payment"
                    value={
                        shortTermData.requiresAdvancedPayment
                            ? shortTermData.advancedPaymentAmount
                                ? `${formatCurrency(shortTermData.advancedPaymentAmount, shortTermData.currency)}`
                                : shortTermData.advancedPaymentDate
                                    ? `Date: ${formatDate(shortTermData.advancedPaymentDate)}`
                                    : 'N/A'
                            : 'No'
                    }
                />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
                <InfoCard
                    label="Working with Real Estate Agent"
                    value={
                        shortTermData.hasRealEstateAgent
                            ? `Yes (${shortTermData.agentCommissionPercentage ? `${shortTermData.agentCommissionPercentage}% commission` : shortTermData.agentCommissionFixedPrice ? formatCurrency(shortTermData.agentCommissionFixedPrice, shortTermData.currency) : 'N/A'})`
                            : 'No'
                    }
                />
                <InfoCard
                    label="Monthly Building Maintenance"
                    value={shortTermData.hasMonthlyMaintenance ? formatCurrency(shortTermData.monthlyMaintenanceAmount, shortTermData.currency) : 'No'}
                />
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">Utilities</h3>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-3">
                {(shortTermData.includedUtilities || []).map((item) => (
                    <div
                        key={item}
                        className="p-4 flex items-center gap-1 border border-[#34C759] rounded-full"
                    >
                        <div className="bg-[#34C759] rounded-full size-4 flex items-center justify-center">
                            <Check className="text-white" size={12} />
                        </div>
                        <span className="text-[13px] text-[#1E293B] font-semibold leading-[18px]">
                            {item}
                        </span>
                    </div>
                ))}
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">Contract Duration</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <InfoCard
                    label="Minimum Stay"
                    value={shortTermData.minimumStay || 'N/A'}
                />
                <InfoCard
                    label="Maximum Stay"
                    value={shortTermData.maximumStay || 'N/A'}
                />
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">What Is Allowed?</h3>
            </div>
            <div className="grid grid-cols-4 gap-3">
                <InfoCard label="Pets Allowed" value={shortTermData.petsAllowed ? 'Yes' : 'No'} />
                <InfoCard label="Renovation Allowed" value={shortTermData.renovationAllowed ? 'Yes' : 'No'} />
                <InfoCard label="Smoking Allowed" value={shortTermData.smokingAllowed ? 'Yes' : 'No'} />
                <InfoCard
                    label="Purpose Allowed"
                    value={shortTermData.propertyCommercialType || 'N/A'}
                />
            </div>

            <div className="flex items-center gap-2 mb-3 mt-3">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B]">Living Type & Roommates</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
                <InfoCard
                    label="Unit Type"
                    value={shortTermData.isUnitShared
                        ? `${shortTermData.livingType || 'N/A'}${shortTermData.livingType && shortTermData.livingType !== 'Private room' && shortTermData.sharedRoomBeds ? ` (${shortTermData.sharedRoomBeds} Beds)` : ''}`
                        : 'Not Shared'}
                />
                <InfoCard
                    label="Gender of Roommates"
                    value={shortTermData.roommateGender || 'N/A'}
                />
                <InfoCard
                    label="Max Roommates"
                    value={shortTermData.numberOfRoommates || 'N/A'}
                />
            </div>
        </div>
    );
};

const StayTypesSection = ({ stayType = [], setActiveStep }) => {
    // Ensure stayType is always an array
    const stayTypesArray = Array.isArray(stayType) ? stayType : (stayType ? [stayType] : []);

    const [activeTab, setActiveTab] = useState(() => {
        if (stayTypesArray.find((item) => item.stayType === "sale")) return "For Sale";
        if (stayTypesArray.find((item) => item.stayType === "rent")) return "For Rent";
        if (stayTypesArray.find((item) => item.stayType === "short-term")) return "Short Term";
        return "For Sale"; // Default
    });

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-4">
            <TabSelector
                activeTab={activeTab}
                onChange={setActiveTab}
                setActiveStep={setActiveStep}
                stayType={stayTypesArray}
            />
            <div>
                {activeTab === "For Sale" && <ForSaleScreen stayType={stayTypesArray} />}
                {activeTab === "For Rent" && <ForRentScreen stayType={stayTypesArray} />}
                {activeTab === "Short Term" && <ShortTermScreen stayType={stayTypesArray} />}
            </div>
        </div>
    );
};

export default StayTypesSection;