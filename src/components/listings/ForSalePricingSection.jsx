import { Switch, NumberInput, Grid, Select } from "@mantine/core";
import { useEffect } from "react";
import classes from "../../styles/Demo.module.css";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import { IoChevronDown } from "react-icons/io5";

const ForSalePricingSection = ({ form, prefix }) => {
  const getDropdownProps = useCloseDropdownOnScroll();

  const currencies = [
    { value: "USD", label: "USD", prefix: "$" },
    { value: "ILS", label: "ILS", prefix: "₪" },
  ];

  // Use reactive form values instead of getValues()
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

  // Handle security deposit percentage change
  const handleDepositPercentageChange = (value) => {
    const numValue = getNumericValue(value);
    const currentAskingPrice = getNumericValue(
      form.values[prefix]?.askingPrice
    );

    if (numValue > 20) {
      form.setFieldValue(`${prefix}.depositPercentage`, 20);
      if (currentAskingPrice > 0) {
        form.setFieldValue(
          `${prefix}.depositFixedPrice`,
          (currentAskingPrice * 20) / 100
        );
      }
      return;
    }
    form.setFieldValue(`${prefix}.depositPercentage`, numValue);
    if (currentAskingPrice > 0 && numValue >= 0) {
      const calculatedPrice = (currentAskingPrice * numValue) / 100;
      form.setFieldValue(`${prefix}.depositFixedPrice`, calculatedPrice);
    } else if (numValue === 0 || numValue === null) {
      form.setFieldValue(`${prefix}.depositFixedPrice`, null);
    }
  };

  // Handle security deposit fixed price change
  const handleDepositFixedPriceChange = (value) => {
    const numValue = getNumericValue(value);
    const currentAskingPrice = getNumericValue(
      form.values[prefix]?.askingPrice
    );

    // Clamp to max 100,000,000
    let clampedValue = numValue;
    if (clampedValue > 100000000) {
      clampedValue = 100000000;
    }

    // Clamp to percentage-based max (20% of asking price)
    if (currentAskingPrice > 0 && clampedValue > 0) {
      const maxDeposit = (currentAskingPrice * 20) / 100;
      if (clampedValue > maxDeposit) {
        clampedValue = maxDeposit;
      }
      const percentage = (clampedValue / currentAskingPrice) * 100;
      form.setFieldValue(`${prefix}.depositPercentage`, percentage);
      form.setFieldValue(`${prefix}.depositFixedPrice`, clampedValue);
    } else if (clampedValue === 0 || clampedValue === null) {
      form.setFieldValue(`${prefix}.depositPercentage`, null);
      form.setFieldValue(`${prefix}.depositFixedPrice`, clampedValue);
    } else {
      form.setFieldValue(`${prefix}.depositFixedPrice`, clampedValue);
    }
  };

  // Handle agent commission percentage change
  const handleAgentPercentageChange = (value) => {
    const numValue = getNumericValue(value);
    const currentAskingPrice = getNumericValue(
      form.values[prefix]?.askingPrice
    );

    if (numValue > 100) {
      form.setFieldValue(`${prefix}.agentCommissionPercentage`, 100);
      if (currentAskingPrice > 0) {
        form.setFieldValue(
          `${prefix}.agentCommissionFixedPrice`,
          (currentAskingPrice * 100) / 100
        );
      }
      return;
    }

    form.setFieldValue(`${prefix}.agentCommissionPercentage`, numValue);
    if (currentAskingPrice > 0 && numValue >= 0) {
      const calculatedPrice = (currentAskingPrice * numValue) / 100;
      form.setFieldValue(
        `${prefix}.agentCommissionFixedPrice`,
        calculatedPrice
      );
    } else if (numValue === 0 || numValue === null) {
      form.setFieldValue(`${prefix}.agentCommissionFixedPrice`, null);
    }
  };

  // Handle agent commission fixed price change
  const handleAgentFixedPriceChange = (value) => {
    const numValue = getNumericValue(value);
    const currentAskingPrice = getNumericValue(
      form.values[prefix]?.askingPrice
    );

    // Clamp to max 100,000,000
    let clampedValue = numValue;
    if (clampedValue > 100000000) {
      clampedValue = 100000000;
    }

    // Clamp to percentage-based max (100% of asking price)
    if (currentAskingPrice > 0 && clampedValue > 0) {
      const maxCommission = currentAskingPrice;
      if (clampedValue > maxCommission) {
        clampedValue = maxCommission;
      }
      const percentage = (clampedValue / currentAskingPrice) * 100;
      form.setFieldValue(`${prefix}.agentCommissionPercentage`, percentage);
      form.setFieldValue(`${prefix}.agentCommissionFixedPrice`, clampedValue);
    } else if (clampedValue === 0 || clampedValue === null) {
      form.setFieldValue(`${prefix}.agentCommissionPercentage`, null);
      form.setFieldValue(`${prefix}.agentCommissionFixedPrice`, clampedValue);
    } else {
      form.setFieldValue(`${prefix}.agentCommissionFixedPrice`, clampedValue);
    }
  };

  // Handle monthly maintenance amount change
  const handleMaintenanceAmountChange = (value) => {
    const numValue = getNumericValue(value);

    // Clamp to max 100,000,000
    let clampedValue = numValue;
    if (clampedValue > 100000000) {
      clampedValue = 100000000;
    }

    // Clamp to percentage-based max (5% of asking price)
    if (askingPrice > 0 && clampedValue > 0) {
      const maxMaintenance = (askingPrice * 5) / 100;
      if (clampedValue > maxMaintenance) {
        clampedValue = maxMaintenance;
      }
    }

    form.setFieldValue(`${prefix}.monthlyMaintenanceAmount`, clampedValue);
  };

  return (
    <div className="bg-white border rounded-xl drop-shadow-md border-[#CBD5E1] p-5 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-[6px] w-[60px] bg-[#10D1FC]"></div>
        <h3 className="text-[20px] font-bold leading-[20px] text-[#111827]">
          Pricing & Financial Details
        </h3>
      </div>

      <Grid>
        <Grid.Col span={12}>
          <label className="block font-bold text-sm mb-2 ">
            What is your asking price for the property?
          </label>
          <div className="flex relative border border-[#CBD5E1] rounded-full overflow-hidden">
            <div className="z-[999] w-[50px] bg-[#F8FAFC] flex items-center justify-center text-gray-700 font-medium border-r border-[#CBD5E1] rounded-l-xl h-[42px]">
              {currencyPrefix}
            </div>
            <NumberInput
              hideControls
              classNames={classes}
              min={0}
              max={100000000}
              maxLength={9}
              styles={{
                label: { fontWeight: 700, marginBottom: 6, color: "#475569" },
                input: {
                  padding: "10px 12px",

                  border: "none",
                  borderRadius: 0,
                  boxShadow: "none",
                },
                wrapper: { border: "none" },
                error: { display: "none" },
              }}
              placeholder="Amount"
              key={form.key(`${prefix}.askingPrice`)}
              {...form.getInputProps(`${prefix}.askingPrice`)}
              className="flex-1"
            />
            <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
              <Select
                rightSection={
                  <IoChevronDown size={16} className="text-gray-400" />
                }
                data={currencies}
                value={currentCurrency}
                onChange={(value) =>
                  form.setFieldValue(`${prefix}.currency`, value)
                }
                styles={{
                  input: {
                    border: "none",
                    boxShadow: "none",
                    padding: "10px 12px",
                    background: "transparent",
                    height: "42px",
                    borderRadius: 0,
                  },
                  wrapper: { border: "none" },
                  root: { height: "42px" },
                }}
                className="h-full"
                {...getDropdownProps(`${prefix}-currency`)}
              />
            </div>
          </div>
          {form.errors[`${prefix}.askingPrice`] && (
            <div className="mt-1 text-xs text-red-600">
              {form.errors[`${prefix}.askingPrice`]}
            </div>
          )}
        </Grid.Col>
      </Grid>

      <div className="mt-6">
        <div className="flex items-center gap-4 mb-2">
          <Switch
            size="sm"
            checked={form.getValues()[prefix].requiresSecurityDeposit}
            onChange={(e) =>
              form.setFieldValue(
                `${prefix}.requiresSecurityDeposit`,
                e.currentTarget.checked
              )
            }
          />
          <label className="text-[16px] font-bold text-[#1E293B]">
            Do you require a security deposit?
          </label>
        </div>
        {form.getValues()[prefix].requiresSecurityDeposit && (
          <div className="mt-4">
            <Grid gutter="md">
              <Grid.Col span={{ base: 12, sm: 5 }}>
                <label className="text-[14px] font-bold text-[#1E293B] mb-2 block">
                  How much is the required?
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
                    placeholder="e.g. 10%"
                    min={0}
                    max={20}
                    value={form.values[prefix]?.depositPercentage || ""}
                    onChange={(value) => handleDepositPercentageChange(value)}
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
                      {...getDropdownProps(
                        `${prefix}-deposit-percentage-currency`
                      )}
                      {...form.getInputProps(`${prefix}.currency`)}
                      className="h-full"
                    />
                  </div>
                </div>
                {form.values[prefix]?.depositPercentage != null &&
                  getNumericValue(form.values[prefix]?.askingPrice) > 0 && (
                    <div className="mt-1 text-xs text-[#64748B]">
                      Amount: {currencyPrefix}
                      {(
                        (getNumericValue(form.values[prefix]?.askingPrice) *
                          getNumericValue(
                            form.values[prefix]?.depositPercentage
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
                      askingPrice > 0
                        ? Math.min((askingPrice * 20) / 100, 100000000)
                        : 100000000
                    }
                    value={form.values[prefix]?.depositFixedPrice || ""}
                    onChange={(value) => handleDepositFixedPriceChange(value)}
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
                      {...getDropdownProps(`${prefix}-deposit-fixed-currency`)}
                      {...form.getInputProps(`${prefix}.currency`)}
                      className="h-full"
                    />
                  </div>
                </div>
                {form.values[prefix]?.depositFixedPrice != null &&
                  getNumericValue(form.values[prefix]?.askingPrice) > 0 &&
                  getNumericValue(form.values[prefix]?.depositFixedPrice) >
                    0 && (
                    <div className="mt-1 text-xs text-[#64748B]">
                      Percentage:{" "}
                      {(
                        (getNumericValue(
                          form.values[prefix]?.depositFixedPrice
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

      <div className="mt-6">
        <div className="flex items-center gap-4 mb-2">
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
          <label className="text-[16px] font-bold text-[#1E293B]">
            Are you working with a real estate agent?
          </label>
        </div>
        {form.getValues()[prefix].hasRealEstateAgent && (
          <Grid gutter="md" className="mt-4">
            <Grid.Col span={{ base: 12, sm: 5 }}>
              <label className="text-[14px] font-bold text-[#1E293B] mb-2 block">
                What is the agent's commission?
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
                  max={20}
                  maxLength={2}
                  value={form.values[prefix]?.agentCommissionPercentage || ""}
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
                    {...getDropdownProps(`${prefix}-agent-percentage-currency`)}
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
                      ? Math.min(
                          getNumericValue(form.values[prefix]?.askingPrice),
                          100000000
                        )
                      : 100000000
                  }
                  value={form.values[prefix]?.agentCommissionFixedPrice || ""}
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
                    {...getDropdownProps(`${prefix}-agent-fixed-currency`)}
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
        )}
      </div>

      <div className="mt-6">
        <div className="flex items-center gap-4 mb-2">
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
          <label className="text-[16px] font-bold text-[#1E293B]">
            Is there a monthly building maintenance?
          </label>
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
                    ? Math.min(
                        (getNumericValue(form.values[prefix]?.askingPrice) *
                          5) /
                          100,
                        100000000
                      )
                    : 100000000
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
                  {...getDropdownProps(`${prefix}-maintenance-currency`)}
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
  );
};

export default ForSalePricingSection;
