// PricingSection.jsx
import { Switch, NumberInput, Grid, Select } from "@mantine/core";
import { useEffect } from "react";
import classes from "../../styles/Demo.module.css";

const PricingSection = ({ form, prefix, showAdvancePayment = false }) => {
  const currencies = [
    { value: "USD", label: "USD", prefix: "$" },
    { value: "ILS", label: "ILS", prefix: "₪" },
  ];

  const currentCurrency = form.getValues()[prefix].currency || "USD";
  const currencyPrefix =
    currencies.find((c) => c.value === currentCurrency)?.prefix || "$";

  const askingPrice = form.getValues()[prefix].askingPrice || 0;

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
          <div>
            <label className="block font-bold text-sm mb-2 ">
              What is your asking price for the property?
            </label>

            <div
              className={`
                                 flex items-center rounded-full overflow-hidden
                                 transition-none
                                 ${
                                   form.errors[`${prefix}.askingPrice`]
                                     ? "border border-red-500 focus-within:border-red-500 focus-within:ring-4 focus-within:ring-red-200"
                                     : "border border-[#CBD5E1] hover:border-[#94A3B8] focus-within:border-[#10D1FC] focus-within:ring-4 focus-within:ring-[#10D1FC40]"
                                 }
      `}
            >
              {/* Currency Prefix */}
              <div className="px-3 py-2 bg-[#F8FAFC] text-gray-700 font-medium border-r border-[#CBD5E1]">
                {currencyPrefix}
              </div>

              {/* Input */}
              <NumberInput
                hideControls
                classNames={classes}
                error={false}
                styles={{
                  input: {
                    border: "none",
                    boxShadow: "none",
                    padding: "10px",
                    textAlign: "left",
                  },
                }}
                placeholder="Amount"
                key={form.key(`${prefix}.askingPrice`)}
                {...form.getInputProps(`${prefix}.askingPrice`)}
                className="flex-1"
              />

              {/* Currency Dropdown */}
              <Select
                rightSection={
                  <IoChevronDown size={16} className="text-gray-400" />
                }
                data={currencies}
                styles={{
                  input: {
                    border: "none",
                    boxShadow: "none",
                    padding: "18px",
                    background: "#F8FAFC",
                  },
                }}
                key={form.key(`${prefix}.currency`)}
                {...form.getInputProps(`${prefix}.currency`)}
                className="w-[90px] border-l bg-[#F8FAFC] border-[#CBD5E1]"
              />
            </div>
          </div>
        </Grid.Col>
        {/* {form.errors[`${prefix}.askingPrice`] && (
                    <p className="text-red-500 text-sm mt-2">
                        {form.errors[`${prefix}.askingPrice`]}
                    </p>
                )} */}
      </Grid>

      {/* Security Deposit */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[16px] font-bold text-[#1E293B]">
            Do you require a security deposit?
          </label>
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
        </div>

        {form.getValues()[prefix].requiresSecurityDeposit && (
          <div className="mt-4">
            <Grid gutter="md">
              <Grid.Col span={{ base: 12, sm: 5 }}>
                <label className="text-[14px] font-bold text-[#1E293B] mb-2 block">
                  How much is the required?
                </label>
                <NumberInput
                  classNames={classes}
                  radius="xl"
                  styles={{
                    input: { padding: "10px 12px" },
                  }}
                  placeholder="15"
                  suffix="%"
                  min={0}
                  max={100}
                  key={form.key(`${prefix}.depositPercentage`)}
                  {...form.getInputProps(`${prefix}.depositPercentage`)}
                />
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
                <NumberInput
                  classNames={classes}
                  radius="xl"
                  styles={{
                    input: { padding: "10px 12px" },
                  }}
                  placeholder="0"
                  prefix={currencyPrefix}
                  key={form.key(`${prefix}.depositFixedPrice`)}
                  {...form.getInputProps(`${prefix}.depositFixedPrice`)}
                />
              </Grid.Col>
            </Grid>
          </div>
        )}
      </div>

      {/* Advance Payment */}
      {showAdvancePayment && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-[16px] font-bold text-[#1E293B]">
              Do you require an advance payment?
            </label>
            <Switch
              size="sm"
              checked={form.getValues()[prefix].requiresAdvancedPayment}
              onChange={(e) =>
                form.setFieldValue(
                  `${prefix}.requiresAdvancedPayment`,
                  e.currentTarget.checked
                )
              }
            />
          </div>

          {form.getValues()[prefix].requiresAdvancedPayment && (
            <Grid gutter="md" className="mt-4">
              <Grid.Col span={{ base: 12, sm: 5 }}>
                <label className="text-[14px] font-normal text-[#64748B] mb-2 block">
                  In Currency
                </label>
                <NumberInput
                  classNames={classes}
                  radius="xl"
                  styles={{
                    input: { padding: "10px 12px" },
                  }}
                  placeholder="15"
                  suffix="%"
                  min={0}
                  max={100}
                  key={form.key(`${prefix}.advancedPaymentAmount`)}
                  {...form.getInputProps(`${prefix}.advancedPaymentAmount`)}
                />
              </Grid.Col>
              <Grid.Col
                span={{ base: 12, sm: 2 }}
                className="flex items-center justify-center mt-6"
              >
                <span className="text-gray-500 font-semibold">OR</span>
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 5 }}>
                <label className="text-[14px] font-normal text-[#64748B] mb-2 block">
                  Select Month
                </label>
                <NumberInput
                  classNames={classes}
                  radius="xl"
                  styles={{
                    input: { padding: "10px 12px" },
                  }}
                  placeholder="0"
                  min={0}
                  key={form.key(`${prefix}.advancedPaymentMonths`)}
                  {...form.getInputProps(`${prefix}.advancedPaymentMonths`)}
                />
              </Grid.Col>
            </Grid>
          )}
        </div>
      )}

      {/* Real Estate Agent */}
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
              <NumberInput
                classNames={classes}
                radius="xl"
                styles={{
                  input: { padding: "10px 12px" },
                }}
                placeholder="15"
                suffix="%"
                min={0}
                max={20}
                maxLength={2}
                key={form.key(`${prefix}.agentCommissionPercentage`)}
                {...form.getInputProps(`${prefix}.agentCommissionPercentage`)}
              />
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
              <NumberInput
                classNames={classes}
                radius="xl"
                styles={{
                  input: { padding: "10px 12px" },
                }}
                placeholder="0"
                prefix={currencyPrefix}
                key={form.key(`${prefix}.agentCommissionFixedPrice`)}
                {...form.getInputProps(`${prefix}.agentCommissionFixedPrice`)}
              />
            </Grid.Col>
          </Grid>
        )}
      </div>

      {/* Monthly Maintenance */}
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
            <NumberInput
              classNames={classes}
              radius="xl"
              styles={{
                input: { padding: "10px 12px" },
              }}
              maxLength={9}
              placeholder="5000"
              prefix={currencyPrefix}
              min={0}
              key={form.key(`${prefix}.monthlyMaintenanceAmount`)}
              {...form.getInputProps(`${prefix}.monthlyMaintenanceAmount`)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default PricingSection;
