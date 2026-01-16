import ForRentPricingSection from "./ForRentPricingSection";
import UtilitiesSection from "./UtilitiesSection";
import WhatIsAllowedSection from "./WhatIsAllowedSection";
import LivingTypeSection from "./LivingTypeSection";

const ForRentTab = ({ form }) => {
    return (
        <div>
            <div className="mb-4">
                <h3 className="text-[20px] leading-[24px] font-bold text-[#1E293B] mb-4">For Rent Details</h3>
                <div className="grid gap-4 grid-cols-1">
                    <ForRentPricingSection form={form} prefix="forRent" />
                </div>
                <UtilitiesSection form={form} prefix="forRent" />
                <WhatIsAllowedSection form={form} prefix="forRent" />
                <LivingTypeSection form={form} prefix="forRent" />
            </div>
        </div>
    );
};

export default ForRentTab;