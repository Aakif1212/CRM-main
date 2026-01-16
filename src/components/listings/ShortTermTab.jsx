import ShortTermPricingSection from "./ShortTermPricingSection";
import UtilitiesSection from "./UtilitiesSection";
import ContractDurationSection from "./ContractDurationSection";
import WhatIsAllowedSection from "./WhatIsAllowedSection";
import LivingTypeSection from "./LivingTypeSection";
import PropertyManagementSection from "./PropertyManagementSection";

const ShortTermTab = ({ form }) => {
    return (
        <div>
            <div className="mb-4">
                <h3 className="text-[20px] leading-[24px] font-bold text-[#1E293B] mb-4">Short Term Details</h3>
                <div className="grid gap-4 grid-cols-2">
                    <ShortTermPricingSection form={form} prefix="shortTerm" />
                    <PropertyManagementSection form={form} prefix="shortTerm" />
                </div>
                <UtilitiesSection form={form} prefix="shortTerm" />
                <ContractDurationSection form={form} prefix="shortTerm" />
                <WhatIsAllowedSection form={form} prefix="shortTerm" />
                <LivingTypeSection form={form} prefix="shortTerm" />
            </div>
        </div>
    );
};

export default ShortTermTab;