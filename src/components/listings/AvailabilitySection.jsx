// AvailabilitySection.jsx
import { Switch, Grid, NumberInput, Select } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import "@mantine/dates/styles.css";
import classes from "../../styles/Demo.module.css";
import { IconCalendar } from "@tabler/icons-react";
import { Calendar } from "lucide-react";
import { useMemo } from "react";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";

const AvailabilitySection = ({ form, prefix }) => {
    const getDropdownProps = useCloseDropdownOnScroll();
    
    const monthOptions = [
        { value: "0", label: "Immediately (0 months)" },
        { value: "1", label: "1 month from now" },
        { value: "2", label: "2 months from now" },
        { value: "3", label: "3 months from now" },
        { value: "6", label: "6 months from now" },
        { value: "12", label: "12 months from now" },
    ];

    // Calculate the availability date based on months from now
    const calculatedDate = useMemo(() => {
        const months = form.values[prefix]?.availableMonthsFromNow;
        if (months === null || months === undefined || months === '') return null;
        
        const numMonths = Number(months);
        if (isNaN(numMonths) || numMonths < 0) return null;

        const today = new Date();
        const futureDate = new Date(today);
        futureDate.setMonth(today.getMonth() + numMonths);
        
        return futureDate.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }, [form.values[prefix]?.availableMonthsFromNow, prefix]);
    return (
        <div className="bg-white border rounded-xl shadow-sm border-[#CBD5E1] p-6 mb-6">
            {/* Section Header */}
            <div className="flex items-center gap-2 mb-5">
                <div className="h-[6px] w-[60px] bg-[#10D1FC] rounded" />
                <h3 className="text-[20px] font-bold text-[#111827]">Availability</h3>
            </div>

            {/* Toggle */}
            <div className="flex items-center gap-4 mb-3">
               
                <Switch
                    size="sm"
                    checked={form.getValues()[prefix].availableFromToggle}
                    onChange={(e) =>
                        form.setFieldValue(
                            `${prefix}.availableFromToggle`,
                            e.currentTarget.checked
                        )
                    }
                />
                 <label className="text-[16px] font-bold text-[#1E293B] ">
                    Possession available after signing?
                </label>
            </div>

            {/* Inputs shown only when toggled on */}
            {form.getValues()[prefix].availableFromToggle && (
                <div className="mt-4">
                    {/* Month selector first */}
                    <div className="flex items-center gap-4">
                    <div className="mb-4 w-full">
                        <label className="text-[14px] font-normal text-[#64748B] mb-2 block">
                            Select month from now
                        </label>
                        <Select
                            data={monthOptions}
                            radius="xl"
                            styles={{
                                input: {
                                    padding: "14px 16px",
                                    fontSize: "15px",
                                    height: "40px",
                                },
                            }}
                            classNames={classes}
                            placeholder="Select months from now"
                            searchable={false}
                            value={form.values[prefix]?.availableMonthsFromNow?.toString() || null}
                            {...getDropdownProps(`${prefix}-availableMonthsFromNow`)}
                            onChange={(value) => {
                                const numMonths = value ? Number(value) : null;
                                form.setFieldValue(`${prefix}.availableMonthsFromNow`, numMonths);
                                
                                // Auto-set date when month is selected
                                if (numMonths !== null && numMonths !== undefined) {
                                    const today = new Date();
                                    const futureDate = new Date(today);
                                    futureDate.setMonth(today.getMonth() + numMonths);
                                    form.setFieldValue(`${prefix}.availableFrom`, futureDate);
                                } else {
                                    form.setFieldValue(`${prefix}.availableFrom`, null);
                                }
                            }}
                            rightSection={<Calendar className="w-4 h-4" />}
                        />
                      
                    </div>

                    {/* OR divider */}
                    <div className="flex items-center justify-center mt-2">
                        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 border border-gray-200 text-gray-500 font-semibold text-sm">
                            OR
                        </div>
                    </div>
                    </div>
                    {/* Date input */}
                    <div>
                        <label className="text-[14px] font-normal text-[#64748B] mb-2 block">
                            Select date
                        </label>
                        <DateInput
                            radius="xl"
                            styles={{
                                input: {
                                    padding: "14px 16px",
                                    fontSize: "15px",
                                    height: "40px",
                                },
                            }}
                            classNames={classes}
                            valueFormat="YYYY-MM-DD"
                            placeholder="00 / 00 / 0000"
                            minDate={new Date()}
                            value={form.values[prefix]?.availableFrom ? new Date(form.values[prefix].availableFrom) : null}
                            onChange={(date) => {
                                form.setFieldValue(`${prefix}.availableFrom`, date);
                                
                                // Auto-calculate months when date is selected
                                if (date) {
                                    const today = new Date();
                                    const selectedDate = new Date(date);
                                    const monthsDiff = (selectedDate.getFullYear() - today.getFullYear()) * 12 + 
                                                      (selectedDate.getMonth() - today.getMonth());
                                    form.setFieldValue(`${prefix}.availableMonthsFromNow`, Math.max(0, monthsDiff));
                                } else {
                                    form.setFieldValue(`${prefix}.availableMonthsFromNow`, null);
                                }
                            }}
                            rightSection={<Calendar className="w-4 h-4" />}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default AvailabilitySection;
