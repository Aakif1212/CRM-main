import { Switch, NumberInput, Grid, Select } from "@mantine/core";
import classes from "../../styles/Demo.module.css";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import { IoChevronDown } from "react-icons/io5";

const PropertyManagementSection = ({ form, prefix }) => {
  const getDropdownProps = useCloseDropdownOnScroll();

  const currencies = [
    { value: "USD", label: "USD", prefix: "$" },
    { value: "ILS", label: "ILS", prefix: "₪" },
  ];

  const currentCurrency = form.values[prefix]?.currency || "USD";
  const currencyPrefix =
    currencies.find((c) => c.value === currentCurrency)?.prefix || "$";
  const askingPrice = form.values[prefix]?.askingPrice || 0;

  // Helper to get numeric value
  const getNumericValue = (val) => {
    if (val === null || val === undefined || val === "") return 0;
    if (typeof val === "number") return val;
    if (typeof val === "string")
      return parseFloat(val.replace(/[^0-9.-]/g, "")) || 0;
    return 0;
  };

  // Handle agent commission percentage change
  const handleAgentPercentageChange = (value) => {
    const numValue = getNumericValue(value);
    if (numValue > 20) {
      form.setFieldValue(`${prefix}.agentCommissionPercentage`, 20);
      form.setFieldValue(
        `${prefix}.agentCommissionFixedPrice`,
        (askingPrice * 20) / 100
      );
      return;
    }
    form.setFieldValue(`${prefix}.agentCommissionPercentage`, numValue);
    if (askingPrice > 0 && numValue > 0) {
      form.setFieldValue(
        `${prefix}.agentCommissionFixedPrice`,
        (askingPrice * numValue) / 100
      );
    }
  };

  // Handle agent commission fixed price change
  const handleAgentFixedPriceChange = (value) => {
    const numValue = getNumericValue(value);
    form.setFieldValue(`${prefix}.agentCommissionFixedPrice`, numValue);
    if (askingPrice > 0 && numValue > 0) {
      const percentage = (numValue / askingPrice) * 100;
      if (percentage <= 20) {
        form.setFieldValue(`${prefix}.agentCommissionPercentage`, percentage);
      } else {
        form.setFieldValue(`${prefix}.agentCommissionPercentage`, 20);
        form.setFieldValue(
          `${prefix}.agentCommissionFixedPrice`,
          (askingPrice * 20) / 100
        );
      }
    }
  };

  // Handle monthly maintenance amount change
  const handleMaintenanceAmountChange = (value) => {
    const numValue = getNumericValue(value);
    form.setFieldValue(`${prefix}.monthlyMaintenanceAmount`, numValue);
    if (askingPrice > 0 && numValue > 0) {
      const percentage = (numValue / askingPrice) * 100;
      if (percentage > 5) {
        form.setFieldValue(
          `${prefix}.monthlyMaintenanceAmount`,
          (askingPrice * 5) / 100
        );
      }
    }
  };
  return (
    <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
        <h3 className="text-[20px] font-bold leading-[20px] text-[#111827]">
          Property Management
        </h3>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[16px] font-bold text-[#1E293B]">
              Are you working with a real estate agent?
            </label>
            <Switch
              size="sm"
              checked={form.getValues()[prefix].hasRealEstateAgent}
              onChange={(e) =>
                form.setFieldValue(
                  `${prefix}.hasRealEstateAgent`,
                  e.currentTarget.checked
                )
              }
            />
          </div>

          {form.getValues()[prefix].hasRealEstateAgent && (
            <div className="mt-4">
              <label className="text-[14px] font-bold text-[#1E293B] mb-3 block">
                What is the agent's commission?
              </label>

              <Grid gutter="md align-center">
                <Grid.Col span={{ base: 12, sm: 5 }}>
                  <label className="text-[14px] font-normal text-[#64748B] mb-2 block">
                    Percentage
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
                          boxShadow: "none",
                        },
                        wrapper: { border: "none" },
                      }}
                      placeholder="e.g. 5%"
                      min={0}
                      max={100}
                      value={
                        form.values[prefix]?.agentCommissionPercentage || ""
                      }
                      onChange={(value) => handleAgentPercentageChange(value)}
                      className="flex-1"
                    />
                    <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                      <Select
                        rightSection={
                          <IoChevronDown size={16} className="text-gray-400" />
                        }
                        data={currencies}
                        styles={{
                          input: {
                            border: "none",
                            boxShadow: "none",
                            padding: "10px 12px",
                            background: "transparent",
                            height: "40px",
                            borderRadius: 0,
                          },
                          wrapper: { border: "none" },
                          root: { height: "40px" },
                        }}
                        key={form.key(`${prefix}.currency`)}
                        {...form.getInputProps(`${prefix}.currency`)}
                        className="h-full"
                      />
                    </div>
                  </div>
                  {form.values[prefix]?.agentCommissionPercentage != null &&
                    getNumericValue(form.values[prefix]?.askingPrice) > 0 && (
                      <div className="mt-1 text-xs text-[#64748B]">
                        Amount: {currencyPrefix}
                        {(
                          (getNumericValue(form.values[prefix]?.askingPrice) *
                            getNumericValue(
                              form.values[prefix]?.agentCommissionPercentage
                            )) /
                          100
                        ).toLocaleString("en-US", {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2,
                        })}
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
                          boxShadow: "none",
                        },
                        wrapper: { border: "none" },
                      }}
                      placeholder="Amount Text"
                      min={0}
                      max={
                        getNumericValue(form.values[prefix]?.askingPrice) > 0
                          ? getNumericValue(form.values[prefix]?.askingPrice)
                          : undefined
                      }
                      value={
                        form.values[prefix]?.agentCommissionFixedPrice || ""
                      }
                      onChange={(value) => handleAgentFixedPriceChange(value)}
                      className="flex-1"
                    />
                    <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                      <Select
                        rightSection={
                          <IoChevronDown size={16} className="text-gray-400" />
                        }
                        data={currencies}
                        styles={{
                          input: {
                            border: "none",
                            boxShadow: "none",
                            padding: "10px 12px",
                            background: "transparent",
                            height: "40px",
                            borderRadius: 0,
                          },
                          wrapper: { border: "none" },
                          root: { height: "40px" },
                        }}
                        key={form.key(`${prefix}.currency`)}
                        {...form.getInputProps(`${prefix}.currency`)}
                        className="h-full"
                      />
                    </div>
                  </div>
                  {form.values[prefix]?.agentCommissionFixedPrice != null &&
                    getNumericValue(form.values[prefix]?.askingPrice) > 0 &&
                    getNumericValue(
                      form.values[prefix]?.agentCommissionFixedPrice
                    ) > 0 && (
                      <div className="mt-1 text-xs text-[#64748B]">
                        Percentage:{" "}
                        {(
                          (getNumericValue(
                            form.values[prefix]?.agentCommissionFixedPrice
                          ) /
                            getNumericValue(form.values[prefix]?.askingPrice)) *
                          100
                        ).toFixed(2)}
                        %
                      </div>
                    )}
                </Grid.Col>
              </Grid>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[16px] font-bold text-[#1E293B]">
              Is there a monthly building maintenance?
            </label>
            <Switch
              size="sm"
              checked={form.getValues()[prefix].hasMonthlyMaintenance}
              onChange={(e) =>
                form.setFieldValue(
                  `${prefix}.hasMonthlyMaintenance`,
                  e.currentTarget.checked
                )
              }
            />
          </div>

          {form.getValues()[prefix].hasMonthlyMaintenance && (
            <div className="mt-4">
              <label className="text-[14px] font-semibold  mb-2 block">
                What is the amount of that Monthly Building Maintenance?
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
                      boxShadow: "none",
                    },
                    wrapper: { border: "none" },
                  }}
                  placeholder="Amount Text"
                  min={0}
                  max={
                    getNumericValue(form.values[prefix]?.askingPrice) > 0
                      ? (getNumericValue(form.values[prefix]?.askingPrice) *
                          5) /
                        100
                      : undefined
                  }
                  maxLength={9}
                  value={form.values[prefix]?.monthlyMaintenanceAmount || ""}
                  onChange={(value) => handleMaintenanceAmountChange(value)}
                  className="flex-1"
                />
                <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                  <Select
                    rightSection={
                      <IoChevronDown size={16} className="text-gray-400" />
                    }
                    data={currencies}
                    styles={{
                      input: {
                        border: "none",
                        boxShadow: "none",
                        padding: "10px 12px",
                        background: "transparent",
                        height: "40px",
                        borderRadius: 0,
                      },
                      wrapper: { border: "none" },
                      root: { height: "40px" },
                    }}
                    key={form.key(`${prefix}.currency`)}
                    {...form.getInputProps(`${prefix}.currency`)}
                    className="h-full"
                  />
                </div>
              </div>
              {form.values[prefix]?.monthlyMaintenanceAmount != null &&
                getNumericValue(form.values[prefix]?.askingPrice) > 0 &&
                getNumericValue(form.values[prefix]?.monthlyMaintenanceAmount) >
                  0 && (
                  <div className="mt-1 text-xs text-[#64748B]">
                    Percentage:{" "}
                    {(
                      (getNumericValue(
                        form.values[prefix]?.monthlyMaintenanceAmount
                      ) /
                        getNumericValue(form.values[prefix]?.askingPrice)) *
                      100
                    ).toFixed(2)}
                    %
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyManagementSection;
