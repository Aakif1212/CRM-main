// ContractDurationSection.jsx
import { Grid, Select } from "@mantine/core";
import classes from "../../styles/Demo.module.css";
import { IoChevronDown } from "react-icons/io5";

const ContractDurationSection = ({ form, prefix }) => {
    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold leading-[20px] text-[#111827]">Contract Duration</h3>
            </div>

            <Grid gutter="md">
                <Grid.Col span={{ base: 12, sm: 6 }}>
                    <Select
                        rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                        classNames={classes}
                        styles={{
                            label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                            input: { padding: "10px 12px", height: 42 },
                        }}
                        radius="xl"
                        label="What is the minimum stay?"
                        placeholder="e.g 2 month"
                        data={["1 month", "2 months", "3 months", "6 months", "1 year"]}
                        key={form.key(`${prefix}.minimumStay`)}
                        {...form.getInputProps(`${prefix}.minimumStay`)}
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
                        label="What is the maximum stay?"
                        placeholder="e.g 2 month"
                        data={["3 months", "6 months", "1 year", "2 years", "No limit"]}
                        key={form.key(`${prefix}.maximumStay`)}
                        {...form.getInputProps(`${prefix}.maximumStay`)}
                    />
                </Grid.Col>
            </Grid>
        </div>
    );
};

export default ContractDurationSection;