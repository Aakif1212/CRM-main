import ForSalePricingSection from "./ForSalePricingSection";
import AvailabilitySection from "./AvailabilitySection";
import DebtMortgageSection from "./DebtMortgageSection";
import WhatsIncludedSection from "./WhatsIncludedSection";

const ForSaleTab = ({ form }) => {
    return (
        <div>
            <div className="mb-4">
                <h3 className="text-[20px] leading-[24px] font-bold text-[#1E293B] mb-4">For Sale Details</h3>
                <div className="grid gap-4 grid-cols-2">
                    <ForSalePricingSection form={form} prefix="forSale" />
                    <div>
                        <AvailabilitySection form={form} prefix="forSale" />
                        <DebtMortgageSection form={form} prefix="forSale" />
                    </div>
                </div>
                <WhatsIncludedSection form={form} prefix="forSale" />
            </div>
        </div>
    );
};

export default ForSaleTab;