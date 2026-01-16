import React from "react";
import { Group, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import ButtonGradient from "../shared/ButtonGradient";
import FormField from "./FormField";
import { useAuth } from "../../hooks/useAuth";
import { IconMail, IconLock } from '@tabler/icons-react';
import iconArrow from '/icons/arrowRight.png';
import CustomAnchor from "../shared/CustomAnchor";
import { useModal } from "../../hooks/useModal";

const ForgotPasswordForm = () => {
  const { isLoading, error, handleForgotPassword, handleResendOTP, setError } = useAuth();
  const { openAuthModal } = useModal();
  const form = useForm({
    initialValues: {
      email: "",
    },
    validate: {
      email: (value) => {
        if (!value) return "Email is required";
        return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
          ? null
          : "Enter a valid email address in format abc@email.com";
      }
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('')

    if (!form.validate().hasErrors) {
      try {
        console.log("Submitting email:", form.values.email);
        // await handleForgotPassword(form.values.email);
        handleResendOTP({ email: form.values.email, isPasswordReset: true, otpType: "resetPassword" });
        console.log("Forgot password API call successful");
      } catch (err) {
        console.error("Error in handleSubmit:", err);
      }
    }
  };

  return (
    <div
    >
      <form onSubmit={handleSubmit}>
        <div className=' text-center text-[#475569] font-normal'>Enter your registered email account to recover your password.</div>
        <Stack gap="16px" >
          <div>
            <FormField
              label="Email Address"
              placeholder="Someone@gmail.com"
              icon={<IconMail size={20} />}
              maxLength={100}
              type="email"
              hasError={!!form.errors.email}
              {...form.getInputProps("email")}
            />
            {form.errors.email && (
              <Text size="sm" color="#F43F5E" style={{ marginTop: '4px', fontWeight: '500' }}>{form.errors.email}</Text>
            )}
          </div>
          {error && <Text size="sm" color="#F43F5E" style={{ marginTop: '-8px', fontWeight: '500' }}>{error}</Text>}

          <Group justify="center" className="mt-4">
            <ButtonGradient
              type="submit"
              text="Send Code"
              fullWidth={true}
              rightIcon={iconArrow}
              isLoading={isLoading}
            />
          </Group>
          <Group justify="center" gap={4} mt={4}>
            <CustomAnchor
              text="Back to login screen"
              onClick={() => openAuthModal('login', {}, 'Welcome back!')}
            />
          </Group>
        </Stack>
      </form>
    </div>
  );
};

export default ForgotPasswordForm;