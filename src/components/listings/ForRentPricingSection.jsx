import { Switch, NumberInput, Grid, Select, Button } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import "@mantine/dates/styles.css";
import { useCloseDropdownOnScroll } from "../../hooks/useCloseDropdownOnScroll";
import { IconPlus, IconX } from "@tabler/icons-react";
import { Calendar } from "lucide-react";
import classes from "../../styles/Demo.module.css";
import { IoChevronDown } from "react-icons/io5";

const ForRentPricingSection = ({ form, prefix }) => {
  const getDropdownProps = useCloseDropdownOnScroll();

  const currencies = [
    { value: "USD", label: "USD", prefix: "$" },
    { value: "ILS", label: "ILS", prefix: "₪" },
  ];
  const depositTypes = [
    { value: "rentalAgreement", label: "Rental Agreement" },
    { value: "security", label: "Security" },
    { value: "other", label: "Other" },
  ];

  // Use reactive form values instead of getValues()
  const currentCurrency = form.values[prefix]?.currency || "USD";
  const currencyPrefix =
    currencies.find((c) => c.value === currentCurrency)?.prefix || "$";
  const askingPrice = form.values[prefix]?.askingPrice || 0;

  // Initialize deposits array if not exists
  const deposits = form.values[prefix]?.deposits || [];

  // Filter deposit types to exclude already selected ones
  const availableDepositTypes = depositTypes.filter(
    (type) => !deposits.some((deposit) => deposit.depositType === type.value)
  );

  // Helper to get numeric value
  const getNumericValue = (val) => {
    if (val === null || val === undefined || val === "") return 0;
    if (typeof val === "number") return val;
    if (typeof val === "string")
      return parseFloat(val.replace(/[^0-9.-]/g, "")) || 0;
    return 0;
  };

  // Handle security deposit fixed price change
  const handleDepositFixedPriceChange = (value) => {
    const numValue = getNumericValue(value);

    // Clamp to max 100,000,000
    let clampedValue = numValue;
    if (clampedValue > 100000000) {
      clampedValue = 100000000;
    }

    // Clamp to percentage-based max (20% of asking price)
    if (askingPrice > 0 && clampedValue > 0) {
      const maxDeposit = (askingPrice * 20) / 100;
      if (clampedValue > maxDeposit) {
        clampedValue = maxDeposit;
      }
    }

    form.setFieldValue(`${prefix}.depositFixedPrice`, clampedValue);
  };

  // Handle adding a new deposit
  const handleAddDeposit = () => {
    const depositType = form.values[prefix]?.depositType;
    const depositFixedPrice = form.values[prefix]?.depositFixedPrice;
    const depositCurrency = form.values[prefix]?.currency || "USD";

    if (!depositType || !depositFixedPrice || depositFixedPrice <= 0) {
      return; // Don't add if required fields are missing
    }

    const newDeposit = {
      depositType,
      depositFixedPrice: getNumericValue(depositFixedPrice),
      currency: depositCurrency,
    };

    // Add to deposits array
    const currentDeposits = form.values[prefix]?.deposits || [];
    form.setFieldValue(`${prefix}.deposits`, [...currentDeposits, newDeposit]);

    // Clear the form fields
    form.setFieldValue(`${prefix}.depositType`, null);
    form.setFieldValue(`${prefix}.depositFixedPrice`, null);
  };

  // Handle removing a deposit
  const handleRemoveDeposit = (index) => {
    const currentDeposits = form.values[prefix]?.deposits || [];
    const updatedDeposits = currentDeposits.filter((_, i) => i !== index);
    form.setFieldValue(`${prefix}.deposits`, updatedDeposits);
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

      <div className=" grid grid-cols-2">
        <div className=" border-r border-[#CBD5E1] pr-4">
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
                    label: {
                      fontWeight: 700,
                      marginBottom: 6,
                      color: "#475569",
                    },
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
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <label className="text-[14px] font-bold text-[#1E293B] mb-2 block">
                      What is the deposit for?
                    </label>
                    <Select
                      data={availableDepositTypes}
                      radius="xl"
                      styles={{
                        input: { padding: "10px 12px", height: "40px" },
                      }}
                      key={form.key(`${prefix}.depositType`)}
                      {...getDropdownProps(`${prefix}-depositType`)}
                      {...form.getInputProps(`${prefix}.depositType`)}
                    />
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, sm: 6 }}>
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
                        onChange={(value) =>
                          handleDepositFixedPriceChange(value)
                        }
                        className="flex-1"
                      />
                      <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                        <Select
                          rightSection={
                            <IoChevronDown
                              size={16}
                              className="text-gray-400"
                            />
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
                            `${prefix}-deposit-fixed-currency`
                          )}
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
                              getNumericValue(
                                form.values[prefix]?.askingPrice
                              )) *
                            100
                          ).toFixed(2)}
                          %
                        </div>
                      )}
                  </Grid.Col>
                </Grid>
                <Button
                  variant="default"
                  leftSection={<IconPlus size={16} />}
                  className="mt-3"
                  onClick={handleAddDeposit}
                  disabled={
                    !form.values[prefix]?.depositType ||
                    !form.values[prefix]?.depositFixedPrice ||
                    form.values[prefix]?.depositFixedPrice <= 0
                  }
                  styles={{
                    root: {
                      borderRadius: "9999px",
                      padding: "8px 16px",
                      height: "36px",
                      fontSize: "14px",
                      fontWeight: 500,
                      border: "1px solid #CBD5E1",
                      backgroundColor: "#F3F4F6",

                      "&:hover": {
                        backgroundColor: "#9CA3AF",
                      },
                      "&:disabled": {
                        opacity: 0.5,
                        cursor: "not-allowed",
                      },
                    },
                  }}
                >
                  Add Deposit
                </Button>

                {/* Display saved deposits */}
                {deposits.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {deposits.map((deposit, index) => {
                      const depositTypeLabel =
                        depositTypes.find(
                          (t) => t.value === deposit.depositType
                        )?.label || deposit.depositType;
                      const depositCurrencyPrefix =
                        currencies.find((c) => c.value === deposit.currency)
                          ?.prefix || "$";
                      const percentage =
                        askingPrice > 0 && deposit.depositFixedPrice > 0
                          ? (
                              (deposit.depositFixedPrice / askingPrice) *
                              100
                            ).toFixed(2)
                          : null;

                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg"
                        >
                          <div className="flex-1">
                            <div className="text-[14px] font-bold text-[#1E293B]">
                              {depositTypeLabel}
                            </div>
                            <div className="text-[12px] text-[#64748B] mt-1">
                              {depositCurrencyPrefix}
                              {deposit.depositFixedPrice.toLocaleString(
                                "en-US",
                                {
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 2,
                                }
                              )}
                              {percentage && ` (${percentage}%)`}
                            </div>
                          </div>
                          <button
                            onClick={() => handleRemoveDeposit(index)}
                            className="ml-3 p-1 hover:bg-[#E2E8F0] rounded-full transition-colors"
                            type="button"
                          >
                            <IconX size={16} className="text-[#64748B]" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-4 mb-2">
              <Switch
                size="sm"
                checked={form.values[prefix]?.requiresAdvancedPayment || false}
                onChange={(e) =>
                  form.setFieldValue(
                    `${prefix}.requiresAdvancedPayment`,
                    e.currentTarget.checked
                  )
                }
              />
              <label className="text-[16px] font-bold text-[#1E293B]">
                Do you require an advance payment?
              </label>
            </div>
            {form.values[prefix]?.requiresAdvancedPayment && (
              <Grid gutter="md" className="mt-4">
                <Grid.Col>
                  <label className="text-[14px] font-normal text-[#64748B] mb-2 block">
                    Advanced Payment Amount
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
                        error: { display: "none" },
                      }}
                      placeholder="Amount"
                      min={0}
                      max={100000000}
                      maxLength={9}
                      value={form.values[prefix]?.advancedPaymentAmount ?? null}
                      onChange={(value) => {
                        // Ensure the full value is captured
                        const numValue =
                          value === "" || value === null ? null : Number(value);
                        form.setFieldValue(
                          `${prefix}.advancedPaymentAmount`,
                          numValue
                        );
                      }}
                      onBlur={() =>
                        form.validateField(`${prefix}.advancedPaymentAmount`)
                      }
                      error={form.errors[`${prefix}.advancedPaymentAmount`]}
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
                          `${prefix}-advanced-payment-currency`
                        )}
                        {...form.getInputProps(`${prefix}.currency`)}
                        className="h-full"
                      />
                    </div>
                  </div>
                  {form.errors[`${prefix}.advancedPaymentAmount`] && (
                    <div className="mt-1 text-xs text-red-600 px-2 py-1 rounded">
                      {form.errors[`${prefix}.advancedPaymentAmount`]}
                    </div>
                  )}
                </Grid.Col>
                {/* <Grid.Col
                                    span={{ base: 12, sm: 2 }}
                                    className="flex items-center justify-center mt-6"
                                >
                                    <span className="text-gray-500 font-semibold">OR</span>
                                </Grid.Col> */}
                {/* <Grid.Col span={{ base: 12, sm: 5 }}>
                                    <label className="text-[14px] font-normal text-[#64748B] mb-2 block">
                                        In Months
                                    </label>
                                    <NumberInput
                                        classNames={classes}
                                        radius="xl"
                                        styles={{
                                            input: {
                                                padding: "10px 12px",
                                                height: "40px",
                                                fontSize: "15px"
                                            },
                                            error: { display: "none" }
                                        }}
                                        placeholder="e.g. 3"
                                        min={1}
                                        max={12}
                                        key={form.key(`${prefix}.advancedPaymentMonths`)}
                                        {...form.getInputProps(`${prefix}.advancedPaymentMonths`)}
                                    />
                                    {form.errors[`${prefix}.advancedPaymentMonths`] && (
                                        <div className="mt-1 text-xs text-red-600 bg-yellow-50 px-2 py-1 rounded">
                                            {form.errors[`${prefix}.advancedPaymentMonths`]}
                                        </div>
                                    )}
                                </Grid.Col> */}
              </Grid>
            )}
          </div>
        </div>
        <div className=" pl-4">
          <div className="mt-6">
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
                <Grid gutter="md">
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
                        value={
                          form.values[prefix]?.agentCommissionPercentage || ""
                        }
                        onChange={(value) => handleAgentPercentageChange(value)}
                        className="flex-1"
                      />
                      <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                        <Select
                          rightSection={
                            <IoChevronDown
                              size={16}
                              className="text-gray-400"
                            />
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
                            `${prefix}-agent-percentage-currency`
                          )}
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
                                getNumericValue(
                                  form.values[prefix]?.askingPrice
                                ),
                                100000000
                              )
                            : 100000000
                        }
                        value={
                          form.values[prefix]?.agentCommissionFixedPrice || ""
                        }
                        onChange={(value) => handleAgentFixedPriceChange(value)}
                        className="flex-1"
                      />
                      <div className="w-[80px] h-[42px] border-l border-[#CBD5E1] bg-[#F8FAFC] rounded-r-xl">
                        <Select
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
                            `${prefix}-agent-fixed-currency`
                          )}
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
                              getNumericValue(
                                form.values[prefix]?.askingPrice
                              )) *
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
                  getNumericValue(
                    form.values[prefix]?.monthlyMaintenanceAmount
                  ) > 0 && (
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
      {/* Show validation error if deposits array is empty when switch is on */}
      {form.errors[`${prefix}.deposits`] && (
        <div className="mt-2 text-xs text-red-600">
          {form.errors[`${prefix}.deposits`]}
        </div>
      )}
    </div>
  );
};

export default ForRentPricingSection;
