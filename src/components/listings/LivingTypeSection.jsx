// LivingTypeSection.jsx (unchanged)
import { useState, useEffect } from "react";
import { Switch, Select, Grid, NumberInput } from "@mantine/core";
import classes from "../../styles/Demo.module.css";
import { IoChevronDown } from "react-icons/io5";

const LivingTypeSection = ({ form, prefix }) => {
    const [livingType, setLivingType] = useState(form.values[prefix]?.livingType || null);

    // Update state when form value changes
    useEffect(() => {
        setLivingType(form.values[prefix]?.livingType || null);
    }, [form.values[prefix]?.livingType, prefix]);

    // Determine if bed field should be disabled
    const isBedDisabled = livingType === "Private room";

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold leading-[20px] text-[#111827]">Living Type & Roommates</h3>
            </div>

            <div>
                <div className="flex items-center justify-between mb-4">
                    <label className="text-[16px] font-bold text-[#1E293B]">
                        Is the unit shared?
                    </label>
                    <Switch
                        size="sm"
                        checked={form.values[prefix]?.isUnitShared || false}
                        onChange={(e) => form.setFieldValue(`${prefix}.isUnitShared`, e.currentTarget.checked)}
                    />
                </div>

                {form.values[prefix]?.isUnitShared && (
                    <Grid gutter="md">
                        <Grid.Col span={{ base: 12, sm: 6 }}>
                            <Select
                                rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px", height: 42 },
                                }}
                                label="Living Type"
                                placeholder="Shared apartment"
                                data={["Shared apartment","Shared room", "Private room"]}
                                value={livingType}
                                onChange={(value) => {
                                    setLivingType(value);
                                    form.setFieldValue(`${prefix}.livingType`, value);
                                    // Clear bed selection when Private room is selected
                                    if (value === "Private room") {
                                        form.setFieldValue(`${prefix}.sharedRoomBeds`, null);
                                    }
                                }}
                                key={form.key(`${prefix}.livingType`)}
                            />
                        </Grid.Col>
                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Select
                                    rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                                    classNames={classes}
                                    radius="xl"
                                disabled={isBedDisabled}
                                    styles={{
                                        label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                        input: { padding: "10px 12px", height: 42 },
                                    }}
                                    label="Bed in shared room"
                                    placeholder="Select"
                                    data={["1 bed", "2 beds", "3 beds", "4+ beds"]}
                                    value={(() => {
                                        const beds = form.values[prefix]?.sharedRoomBeds;
                                        if (beds === null || beds === undefined) return null;
                                        // Convert number to string format
                                        if (typeof beds === 'number') {
                                            if (beds >= 4) return "4+ beds";
                                            return `${beds} bed${beds > 1 ? 's' : ''}`;
                                        }
                                        // If it's already a string, return as is
                                        return beds;
                                    })()}
                                    onChange={(value) => {
                                        if (!value) {
                                            form.setFieldValue(`${prefix}.sharedRoomBeds`, null);
                                            return;
                                        }
                                        // Convert string format back to number
                                        const numValue = parseInt(value);
                                        if (!isNaN(numValue)) {
                                            form.setFieldValue(`${prefix}.sharedRoomBeds`, numValue);
                                        } else if (value === "4+ beds") {
                                            form.setFieldValue(`${prefix}.sharedRoomBeds`, 4);
                                        }
                                    }}
                                    key={form.key(`${prefix}.sharedRoomBeds`)}
                                />
                            </Grid.Col>
                        <Grid.Col span={{ base: 12, sm: 6 }}>
                            <Select
                                rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px", height: 42 },
                                }}
                                label="Gender of roommates"
                                placeholder="Boys"
                                data={["Girls only", "Boys only", "Both"]}
                                key={form.key(`${prefix}.roommateGender`)}
                                {...form.getInputProps(`${prefix}.roommateGender`)}
                            />
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, sm: 6 }}>
                            <NumberInput
                                classNames={classes}
                                radius="xl"
                                styles={{
                                    label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                                    input: { padding: "10px 12px" },
                                }}
                                label="What is the maximum number of roommates?"
                                placeholder="e.g 2"
                                min={0}
                                key={form.key(`${prefix}.numberOfRoommates`)}
                                {...form.getInputProps(`${prefix}.numberOfRoommates`)}
                            />
                        </Grid.Col>
                    </Grid>
                )}
            </div>
        </div>
    );
};

export default LivingTypeSection;