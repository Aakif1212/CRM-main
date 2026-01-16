// WhatsIncludedSection.jsx
import { Switch, NumberInput, TextInput, Select, MultiSelect } from "@mantine/core";
import classes from "../../styles/Demo.module.css";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import { IoChevronDown } from "react-icons/io5";

const WhatsIncludedSection = ({ form, prefix }) => {
    const getDropdownProps = useCloseDropdownOnScroll();
    
    const parkingOptions = [
        { value: "1", label: "1 parking space" },
        { value: "2", label: "2 parking spaces" },
        { value: "3", label: "3 parking spaces" },
        { value: "4", label: "4 parking spaces" },
        { value: "5+", label: "5+ parking spaces" },
    ];

    const furnitureOptions = [
        { value: "bed", label: "Bed" },
        { value: "sofa", label: "Sofa" },
        { value: "dining", label: "Dining Table & Chairs" },
        { value: "closet", label: "Wardrobe / Closet" },
        { value: "desk", label: "Desk & Chair" },
    ];

    const specialRightsOptions = [
        { value: "gardenRights", label: "Garden Rights" },
        { value: "rooftopAccess", label: "Rooftop Access" },
        { value: "buildingOptions", label: "Building Options" },
        { value: "parkingRights", label: "Parking Rights" },
        { value: "storageRights", label: "Storage Rights" },
        { value: "balconyAccess", label: "Balcony Access" },
        { value: "terraceAccess", label: "Terrace Access" },
        { value: "other", label: "Other" },
    ];

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold leading-[20px] text-[#111827]">What's Included</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Switch
                            size="sm"
                            checked={form.getValues()[prefix].includePrivateParking}
                            onChange={(e) => form.setFieldValue(`${prefix}.includePrivateParking`, e.currentTarget.checked)}
                        />
                        <label className="text-[16px] font-bold text-[#1E293B]">Private Parking</label>
                    </div>
                    {form.getValues()[prefix].includePrivateParking && (
                        <Select
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            data={parkingOptions}
                            classNames={classes}
                            radius="xl"
                            styles={{
                                input: { padding: "10px 12px", height: "40px" },
                            }}
                            placeholder="Select number of parking spaces"
                            searchable={false}
                            key={form.key(`${prefix}.parkingSlots`)}
                            {...getDropdownProps(`${prefix}-parkingSlots`)}
                            value={(() => {
                                const val = form.values[prefix]?.parkingSlots;
                                // Convert number to string for Select component
                                if (val === null || val === undefined) return null;
                                if (typeof val === 'number') {
                                    // If value is 5 or more, return "5+"
                                    if (val >= 5) return "5+";
                                    return String(val);
                                }
                                return val;
                            })()}
                            onChange={(value) => {
                                // Convert string back to number when saving
                                if (!value) {
                                    form.setFieldValue(`${prefix}.parkingSlots`, null);
                                    return;
                                }
                                if (value === "5+") {
                                    form.setFieldValue(`${prefix}.parkingSlots`, 5);
                                } else {
                                    const numValue = parseInt(value, 10);
                                    if (!isNaN(numValue)) {
                                        form.setFieldValue(`${prefix}.parkingSlots`, numValue);
                                    }
                                }
                            }}
                        />
                    )}
                </div>

                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Switch
                            size="sm"
                            checked={form.getValues()[prefix].includeStorageUnit}
                            onChange={(e) => form.setFieldValue(`${prefix}.includeStorageUnit`, e.currentTarget.checked)}
                        />
                        <label className="text-[16px] font-bold text-[#1E293B]">Storage Unit</label>
                    </div>
                    {form.getValues()[prefix].includeStorageUnit && (
                        <div className="flex items-end gap-2 relative">
                            <NumberInput
                                hideControls
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    root: { flex: 1 },
                                    input: { 
                                        padding: "10px 12px", 
                                        paddingRight: "100px",
                                        height: "40px",
                                        borderRadius: "20px 20px 20px 20px", // Remove right border radius
                                    },
                                }}
                                placeholder="What size? e.g 10"
                                min={0}
                                max={500}
                                key={form.key(`${prefix}.storageSize`)}
                                {...form.getInputProps(`${prefix}.storageSize`)}
                                className="flex-1"
                            />
                            <div className="absolute top-[0px] right-[0px]">
                                <Select
                                    rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                                    data={["sqm", "sqft"]}
                                    key={form.key(`${prefix}.storageSizeUnit`)}
                                    {...getDropdownProps(`${prefix}-storageSizeUnit`)}
                                    {...form.getInputProps(`${prefix}.storageSizeUnit`)}
                                    className="w-24"
                                    radius="0px"
                                    color="#F8FAFC"
                                    classNames={classes}
                                    styles={{
                                        root: {
                                            height: "42px",
                                        },
                                        input: {
                                            background: "#F8FAFC",
                                            paddingBlock: "10px",
                                            paddingLeft: "8px",
                                            paddingRight: "8px",
                                            borderRadius: "0px 20px 20px 0px",
                                            height: "42px",
                                            lineHeight: "20px",
                                            display: "flex",
                                            alignItems: "center",
                                        }
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Switch
                            size="sm"
                            checked={form.getValues()[prefix].includeFurnitureAppliances}
                            onChange={(e) => form.setFieldValue(`${prefix}.includeFurnitureAppliances`, e.currentTarget.checked)}
                        />
                        <label className="text-[16px] font-bold text-[#1E293B]">Furniture & Appliances</label>
                    </div>
                    {form.getValues()[prefix].includeFurnitureAppliances && (
                        <MultiSelect
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            data={furnitureOptions}
                            classNames={classes}
                            radius="xl"
                            styles={{
                                input: { 
                                    padding: "10px 12px", 
                                    minHeight: "40px",
                                    height: "auto",
                                },
                                values: {
                                    maxHeight: "120px",
                                    overflowY: "auto",
                                },
                                placeholder: {
                                    display: (() => {
                                        const val = form.values[prefix]?.furnitureDescription;
                                        const hasValues = Array.isArray(val) && val.length > 0;
                                        return hasValues ? "none" : "block";
                                    })(),
                                },
                            }}
                            placeholder={(() => {
                                const val = form.values[prefix]?.furnitureDescription;
                                const hasValues = Array.isArray(val) && val.length > 0;
                                return hasValues ? "" : "Select furniture & appliances type";
                            })()}
                            searchable={false}
                            withinPortal
                            comboboxProps={{
                                position: "top-start", // Force to always open on top
                                offset: 4,
                            }}
                            key={form.key(`${prefix}.furnitureDescription`)}
                            {...getDropdownProps(`${prefix}-furnitureDescription`)}
                            value={(() => {
                                const val = form.values[prefix]?.furnitureDescription;
                                if (Array.isArray(val)) return val;
                                if (val === null || val === undefined) return [];
                                return typeof val === 'string' ? [val] : [];
                            })()}
                            onChange={(value) => {
                                form.setFieldValue(`${prefix}.furnitureDescription`, Array.isArray(value) ? value : []);
                            }}
                            error={form.errors[`${prefix}.furnitureDescription`]}
                        />
                    )}
                </div>

                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Switch
                            size="sm"
                            checked={form.getValues()[prefix].hasSpecialRights}
                            onChange={(e) => form.setFieldValue(`${prefix}.hasSpecialRights`, e.currentTarget.checked)}
                        />
                        <label className="text-[16px] font-bold text-[#1E293B]">Special Rights or Inclusions</label>
                    </div>
                    {form.getValues()[prefix].hasSpecialRights && (
                        <MultiSelect
                            rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                            data={specialRightsOptions}
                            classNames={classes}
                            radius="xl"
                            styles={{
                                input: { 
                                    padding: "10px 12px", 
                                    minHeight: "40px",
                                    height: "auto",
                                },
                                values: {
                                    maxHeight: "120px",
                                    overflowY: "auto",
                                },
                                placeholder: {
                                    display: (() => {
                                        const val = form.values[prefix]?.specialRightsDescription;
                                        const hasValues = Array.isArray(val) && val.length > 0;
                                        return hasValues ? "none" : "block";
                                    })(),
                                },
                            }}
                            placeholder={(() => {
                                const val = form.values[prefix]?.specialRightsDescription;
                                const hasValues = Array.isArray(val) && val.length > 0;
                                return hasValues ? "" : "Select special rights or inclusions";
                            })()}
                            searchable={false}
                            withinPortal
                            comboboxProps={{
                                position: "top-start", // Force to always open on top
                                offset: 4,
                            }}
                            key={form.key(`${prefix}.specialRightsDescription`)}
                            {...getDropdownProps(`${prefix}-specialRightsDescription`)}
                            value={(() => {
                                const val = form.values[prefix]?.specialRightsDescription;
                                if (Array.isArray(val)) return val;
                                if (val === null || val === undefined) return [];
                                return typeof val === 'string' ? [val] : [];
                            })()}
                            onChange={(value) => {
                                form.setFieldValue(`${prefix}.specialRightsDescription`, Array.isArray(value) ? value : []);
                            }}
                            error={form.errors[`${prefix}.specialRightsDescription`]}
                        />
                    )}
                </div>


            </div>
        </div>
    );
};

export default WhatsIncludedSection;