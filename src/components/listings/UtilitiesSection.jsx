// UtilitiesSection.jsx
import { Switch, Checkbox } from "@mantine/core";

const UtilitiesSection = ({ form, prefix }) => {
    const standardUtilities = [
        "Electricity",
        "Water & Sewage",
        "Internet / TV / Phone",
        "Building Fees / Maintenance / Va'ad Bayit",
        "Municipal Tax (Arnona)",
        "Waste Collection",
        "Gas"
    ];

    const optionalUtilities = [
        "Parking",
        "Security",
        "Cleaning"
    ];

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold leading-[20px] text-[#111827]">Utilities</h3>
            </div>

            <div>
                <div className="flex items-center gap-4 mb-4">
                   
                    <Switch
                        size="sm"
                        checked={form.getValues()[prefix].utilitiesIncluded}
                        onChange={(e) => form.setFieldValue(`${prefix}.utilitiesIncluded`, e.currentTarget.checked)}
                    />
                     <label className="text-[16px] font-bold text-[#1E293B]">
                        Do you cover any utilities?
                    </label>
                </div>

                {form.getValues()[prefix].utilitiesIncluded && (
                    <div>
                        {/* Standard Utilities */}
                        <div className="flex flex-wrap gap-4 mb-6">
                            {standardUtilities.map((utility) => (
                                <Checkbox
                                    key={utility}
                                    label={utility}
                                    checked={form.getValues()[prefix].includedUtilities?.includes(utility) || false}
                                    onChange={(e) => {
                                        const current = form.getValues()[prefix].includedUtilities || [];
                                        if (e.currentTarget.checked) {
                                            form.setFieldValue(`${prefix}.includedUtilities`, [...current, utility]);
                                        } else {
                                            form.setFieldValue(`${prefix}.includedUtilities`, current.filter(u => u !== utility));
                                        }
                                    }}
                                    styles={{
                                        root: { marginBottom: 0 }
                                    }}
                                />
                            ))}
                        </div>

                        {/* Optional Utilities Section */}
                        <div>
                            <h4 className="text-[16px] font-bold text-[#1E293B] mb-4">
                                Optional Utilities
                            </h4>
                            <div className="flex flex-wrap gap-4">
                                {optionalUtilities.map((utility) => (
                                    <Checkbox
                                        key={utility}
                                        label={utility}
                                        checked={form.getValues()[prefix].includedUtilities?.includes(utility) || false}
                                        onChange={(e) => {
                                            const current = form.getValues()[prefix].includedUtilities || [];
                                            if (e.currentTarget.checked) {
                                                form.setFieldValue(`${prefix}.includedUtilities`, [...current, utility]);
                                            } else {
                                                form.setFieldValue(`${prefix}.includedUtilities`, current.filter(u => u !== utility));
                                            }
                                        }}
                                        styles={{
                                            root: { marginBottom: 0 }
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UtilitiesSection;