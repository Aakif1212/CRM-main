import { Switch, NumberInput, Select, Grid } from "@mantine/core";
import classes from "../../styles/Demo.module.css";
import { useEffect } from "react";
import { IoChevronDown } from "react-icons/io5";

const DebtMortgageSection = ({ form, prefix }) => {
    const currencies = [
        { value: "USD", label: "USD", prefix: "$" },
        { value: "ILS", label: "ILS", prefix: "₪" },
    ];

    // Use reactive form values instead of getValues()
    const currentCurrency = form.values[prefix]?.currency || "USD";
    const currencyPrefix = currencies.find((c) => c.value === currentCurrency)?.prefix || "$";
    const askingPrice = form.values[prefix]?.askingPrice || 0;
    const mortgageAmount = form.values[prefix]?.mortgageAmount;
    const mortgagePercentage = form.values[prefix]?.mortgagePercentage;

    // Helper to get numeric value
    const getNumericValue = (val) => {
        if (val === null || val === undefined || val === '') return 0;
        if (typeof val === "number") return val;
        if (typeof val === "string") return parseFloat(val.replace(/[^0-9.-]/g, "")) || 0;
        return 0;
    };

    // Calculate percentage when mortgageAmount exists but percentage doesn't (from API or manual entry)
    useEffect(() => {
        const numAmount = getNumericValue(mortgageAmount);
        const numPercentage = getNumericValue(mortgagePercentage);
        
        // If we have amount and asking price, but no percentage (or percentage is 0), calculate it
        if (numAmount > 0 && askingPrice > 0 && (numPercentage === 0 || !mortgagePercentage)) {
            const calculatedPercentage = (numAmount / askingPrice) * 100;
            if (calculatedPercentage <= 20) {
                form.setFieldValue(`${prefix}.mortgagePercentage`, calculatedPercentage);
            } else {
                // Cap at 20% and adjust amount
                form.setFieldValue(`${prefix}.mortgagePercentage`, 20);
                form.setFieldValue(`${prefix}.mortgageAmount`, (askingPrice * 20) / 100);
            }
        }
    }, [mortgageAmount, askingPrice, mortgagePercentage, prefix, form]);

    // Handle mortgage percentage change
    const handleMortgagePercentageChange = (value) => {
        const numValue = getNumericValue(value);
        if (numValue > 20) {
            form.setFieldValue(`${prefix}.mortgagePercentage`, 20);
            form.setFieldValue(`${prefix}.mortgageAmount`, (askingPrice * 20) / 100);
            return;
        }
        form.setFieldValue(`${prefix}.mortgagePercentage`, numValue);
        if (askingPrice > 0 && numValue > 0) {
            form.setFieldValue(`${prefix}.mortgageAmount`, (askingPrice * numValue) / 100);
        }
    };

    // Handle mortgage amount change
    const handleMortgageAmountChange = (value) => {
        const numValue = getNumericValue(value);
        
        // Clamp to max 100,000,000
        let clampedValue = numValue;
        if (clampedValue > 100000000) {
            clampedValue = 100000000;
        }
        
        // Clamp to percentage-based max (20% of asking price)
        if (askingPrice > 0 && clampedValue > 0) {
            const maxMortgage = (askingPrice * 20) / 100;
            if (clampedValue > maxMortgage) {
                clampedValue = maxMortgage;
            }
            const percentage = (clampedValue / askingPrice) * 100;
            form.setFieldValue(`${prefix}.mortgagePercentage`, percentage);
            form.setFieldValue(`${prefix}.mortgageAmount`, clampedValue);
        } else if (clampedValue === 0 || clampedValue === null) {
            // Clear percentage when amount is cleared
            form.setFieldValue(`${prefix}.mortgagePercentage`, null);
            form.setFieldValue(`${prefix}.mortgageAmount`, clampedValue);
        } else {
            form.setFieldValue(`${prefix}.mortgageAmount`, clampedValue);
        }
    };

    return (
        <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
                <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
                <h3 className="text-[20px] font-bold leading-[20px] text-[#111827]">Debt & Mortgage Check</h3>
            </div>

            <div className="space-y-6">
                <div>
                    <div className="flex items-center gap-4 mb-2">
                        
                        <Switch
                            size="sm"
                            checked={form.getValues()[prefix].hasMortgage}
                            onChange={(e) => form.setFieldValue(`${prefix}.hasMortgage`, e.currentTarget.checked)}
                        />
                        <label className="text-[16px] font-bold text-[#1E293B]">
                            Is there a mortgage registered on the property?
                        </label>
                    </div>

                    {form.getValues()[prefix].hasMortgage && (
                        <div className="mt-4">
                            <Grid gutter="md">
                                <Grid.Col span={{ base: 12, sm: 5 }}>
                                    <label className="text-[14px] font-bold text-[#1E293B] mb-2 block">
                                        What is the amount?
                                    </label>
                                    <div className="flex relative border border-[#CBD5E1] rounded-full overflow-hidden">
                                        <div className="z-[999] w-[50px] bg-[#F8FAFC] flex items-center justify-center text-gray-700 font-medium border-r border-[#CBD5E1] rounded-l-xl h-[42px]">
                                            %
                                        </div>
                                        <NumberInput
                                            hideControls
                                            classNames={classes}
                                            styles={{
                                                input: { 
                                                    padding: "10px 12px", 
                                                    border: "none",
                                                    borderRadius: 0,
                                                    boxShadow: "none"
                                                },
                                                wrapper: { border: "none" }
                                            }}
                                            placeholder="e.g. 10%"
                                            min={0}
                                            max={20}
                                            value={form.values[prefix]?.mortgagePercentage || ''}
                                            onChange={(value) => handleMortgagePercentageChange(value)}
                                            className="flex-1"
                                        />
                                        <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                                            <Select
                                                rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                                                data={currencies}
                                                value={currentCurrency}
                                                onChange={(value) => form.setFieldValue(`${prefix}.currency`, value)}
                                                styles={{
                                                    input: {
                                                        border: "none",
                                                        boxShadow: "none",
                                                        padding: "10px 12px",
                                                        background: "transparent",
                                                        height: "40px",
                                                        borderRadius: 0
                                                    },
                                                    wrapper: { border: "none" },
                                                    root: { height: "40px" }
                                                }}
                                                className="h-full"
                                            />
                                        </div>
                                    </div>
                                    {form.values[prefix]?.mortgagePercentage && askingPrice > 0 && (
                                        <div className="mt-1 text-xs text-[#64748B]">
                                            Amount: {currencyPrefix}{((askingPrice * getNumericValue(form.values[prefix]?.mortgagePercentage)) / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                        </div>
                                    )}
                                </Grid.Col>
                                <Grid.Col
                                    span={{ base: 12, sm: 2 }}
                                    className="flex items-center justify-center mt-6"
                                >
                                    <span className="text-gray-500 font-semibold">OR</span>
                                </Grid.Col>
                                <Grid.Col span={{ base: 12, sm: 5 }}>
                                    <label className="text-[14px] font-normal text-[#64748B] mb-2 block">
                                        Fixed Price 
                                    </label>
                                    <div className="flex relative border border-[#CBD5E1] rounded-full overflow-hidden">
                                        <div className="z-[999] w-[50px] bg-[#F8FAFC] flex items-center justify-center text-gray-700 font-medium border-r border-[#CBD5E1] rounded-l-xl h-[42px]">
                                            {currencyPrefix}
                                        </div>
                                        <NumberInput
                                            hideControls
                                            classNames={classes}
                                            styles={{
                                                input: { 
                                                    padding: "10px 12px", 
                                                    border: "none",
                                                    borderRadius: 0,
                                                    boxShadow: "none"
                                                },
                                                wrapper: { border: "none" }
                                            }}
                                            placeholder="Amount Text"
                                            min={0}
                                            max={askingPrice > 0 ? Math.min((askingPrice * 20) / 100, 100000000) : 100000000}
                                            value={form.values[prefix]?.mortgageAmount || ''}
                                            onChange={(value) => handleMortgageAmountChange(value)}
                                            className="flex-1"
                                        />
                                        <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                                            <Select
                                                rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                                                data={currencies}
                                                value={currentCurrency}
                                                onChange={(value) => form.setFieldValue(`${prefix}.currency`, value)}
                                                styles={{
                                                    input: {
                                                        border: "none",
                                                        boxShadow: "none",
                                                        padding: "10px 12px",
                                                        background: "transparent",
                                                        height: "40px",
                                                        borderRadius: 0
                                                    },
                                                    wrapper: { border: "none" },
                                                    root: { height: "40px" }
                                                }}
                                                className="h-full"
                                            />
                                        </div>
                                    </div>
                                    {form.values[prefix]?.mortgageAmount && askingPrice > 0 && (
                                        <div className="mt-1 text-xs text-[#64748B]">
                                            Percentage: {((getNumericValue(form.values[prefix]?.mortgageAmount) / askingPrice) * 100).toFixed(2)}%
                                        </div>
                                    )}
                                </Grid.Col>
                            </Grid>
                        </div>
                    )}
                </div>

                <div>
                    <div className="flex items-center gap-4 mb-2">
                        
                        <Switch
                            size="sm"
                            checked={form.getValues()[prefix].hasDebtsRestrictions}
                            onChange={(e) => form.setFieldValue(`${prefix}.hasDebtsRestrictions`, e.currentTarget.checked)}
                        />
                        <label className="text-[16px] font-bold text-[#1E293B]">
                            Any liens, debts, or restrictions on the property?
                        </label>
                    </div>

                    {form.getValues()[prefix].hasDebtsRestrictions && (
                        <div className="mt-4">
                            <label className="text-[14px] font-semibold text-[#1E293B] mb-2 block">
                                What is the amount of?
                            </label>
                            <div className="flex relative border border-[#CBD5E1] rounded-full overflow-hidden">
                                <div className="z-[999] w-[50px] bg-[#F8FAFC] flex items-center justify-center text-gray-700 font-medium border-r border-[#CBD5E1] rounded-l-xl h-[42px]">
                                    {currencyPrefix}
                                </div>
                                <NumberInput
                                    hideControls
                                    classNames={classes}
                                    styles={{
                                        input: { 
                                            padding: "10px 12px", 
                                            border: "none",
                                            borderRadius: 0,
                                            boxShadow: "none"
                                        },
                                        wrapper: { border: "none" }
                                    }}
                                    placeholder="Amount Text"
                                    min={0}
                                    max={100000000}
                                    key={form.key(`${prefix}.debtsRestrictionsAmount`)}
                                    {...form.getInputProps(`${prefix}.debtsRestrictionsAmount`)}
                                    className="flex-1"
                                />
                                <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                                    <Select
                                        rightSection={<IoChevronDown size={16} className="text-gray-400" />}
                                        data={currencies}
                                        value={currentCurrency}
                                        onChange={(value) => form.setFieldValue(`${prefix}.currency`, value)}
                                        styles={{
                                            input: {
                                                border: "none",
                                                boxShadow: "none",
                                                padding: "10px 12px",
                                                background: "transparent",
                                                height: "40px",
                                                borderRadius: 0
                                            },
                                            wrapper: { border: "none" },
                                            root: { height: "40px" }
                                        }}
                                        className="h-full"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DebtMortgageSection;