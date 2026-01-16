import { Switch } from "@mantine/core";

const WhatIsAllowedSection = ({ form, prefix }) => {
    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
            {/* Section Header */}
            <div className="flex items-center gap-2 mb-4">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold text-[#1E293B] mb-4">
                    What Is Allowed?
                </h3>
            </div>

            {/* Switch Options */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { label: "Pets Allowed", key: "petsAllowed" },
                    { label: "Renovation Allowed", key: "renovationAllowed" },
                    { label: "Smoking Allowed", key: "smokingAllowed" },
                ].map(({ label, key }) => (
                    <div
                        key={key}
                        className="bg-white border border-[#CBD5E1] rounded-full p-3"
                    >
                        <div className="flex items-center justify-between">
                            <label className="text-[14px] font-bold text-[#1E293B]">
                                {label}
                            </label>
                            <Switch
                                size="sm"
                                checked={form.getValues()[prefix][key]}
                                onChange={(e) =>
                                    form.setFieldValue(`${prefix}.${key}`, e.currentTarget.checked)
                                }
                            />
                        </div>
                    </div>
                ))}
            </div>

            {/* Property Type Section */}
            <div className="mt-6">
                <label className="text-[16px] font-bold text-[#1E293B] mb-4 block">
                    Property Type
                </label>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {["Residential", "Commercial", "Both"].map((type) => {
                        const selected =
                            form.getValues()[prefix].propertyCommercialType === type;

                        return (
                            <div
                                key={type}
                                className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${selected
                                    ? "border-[#10D1FC] bg-cyan-50"
                                    : "border-gray-200 hover:border-gray-300"
                                    }`}
                                onClick={() =>
                                    form.setFieldValue(`${prefix}.propertyCommercialType`, type)
                                }
                            >
                                <div className=" flex gap-2">
                                    {/* Icon instead of radio button */}
                                    <img
                                        src="/icons/stay-type-icon.svg"
                                        alt="Building icon"
                                        className={`transition-transform size-6 ${selected ? "scale-110 text-cyan-500" : "opacity-70"
                                            }`}
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium">{type}</span>
                                        <p className="text-xs text-gray-500 mt-1">Complete private</p>
                                    </div>
                                </div>


                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default WhatIsAllowedSection;
