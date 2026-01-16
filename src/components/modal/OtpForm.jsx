
import { useState, useEffect } from "react"
import { useForm } from "@mantine/form"
import { PinInput, Group, Stack, Text } from "@mantine/core"
import { useAuth } from "../../hooks/useAuth"
import ButtonGradient from "../shared/ButtonGradient"
import CustomAnchor from "../shared/CustomAnchor"
import { notifications } from "@mantine/notifications"
import { FiLock } from "react-icons/fi";
import { useMediaQuery } from "@mantine/hooks"
import { useModal } from "../../hooks/useModal"

const OtpForm = () => {
  const { handleVerifyOTP, handleResendOTP, isLoading, error, setError } = useAuth()
  const [resendTimer, setResendTimer] = useState(0)
  const [email, setEmail] = useState("")
  const [isPasswordReset, setIsPasswordReset] = useState(false)
  const isLargeScreen = useMediaQuery('(min-width: 640px)')
  const { openAuthModal } = useModal();

  useEffect(() => {
    const storedEmail = localStorage.getItem("resetEmail")
    const storedResetFlag = localStorage.getItem("isPasswordReset")

    if (storedEmail) setEmail(storedEmail)
    if (storedResetFlag) setIsPasswordReset(storedResetFlag === "true")
  }, [])

  const form = useForm({
    initialValues: { otp: "" },
    validate: {
      otp: (val) => {
        if (!val) return "OTP is required"
        if (val.length !== 6) return "OTP must be 6 digits"
        if (!/^\d+$/.test(val)) return "OTP must contain only numbers"
        return null
      },
    },
  })

  const handleSubmit = async (values) => {
    if (!email) {
      form.setErrors({ otp: "Email not provided" })
      return
    }

    try {
      if (isPasswordReset) {
        localStorage.setItem("resetOtpCode", values.otp)
        openAuthModal('reset_password', {}, 'Reset Password.');
        notifications.show({
          title: 'OTP Saved',
          message: 'OTP verified locally. Continue to reset your password.',
          color: 'teal',
        })

        form.reset()
      } else {
        await handleVerifyOTP({ email, otpString: values.otp, isPasswordReset: false })
        form.reset()
        notifications.show({
          title: 'Verification Successful',
          message: 'Your email has been successfully verified.',
          color: 'teal',
        })
      }
    } catch (err) {
      form.setErrors({ otp: err?.response?.data?.message || "Invalid OTP" })
    }
  }


  const handleResend = async () => {
    if (resendTimer > 0 || !email) return
    try {
      await handleResendOTP({ email, isPasswordReset })
      form.reset()
      setResendTimer(30)
      setError("")
      const interval = setInterval(() => {
        setResendTimer((prev) => (prev <= 1 ? (clearInterval(interval), 0) : prev - 1))
      }, 1000)
    } catch (err) {
      form.setErrors({ otp: err?.response?.data?.message || "Failed to resend OTP" })
    }
  }

  return (
    <div>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="lg">
          <div className="text-center text-[#475569] font-normal">
            Enter your 6 digit OTP code in order to reset.
          </div>

          <Group justify="center">
            <PinInput
              length={6}
              oneTimeCode
              placeholder="0"
              aria-label="OTP input"
              disabled={isLoading}
              type="number"
              styles={{
                input: {
                  borderRadius: "20px",
                  borderColor: "#CBD5E1",
                  fontSize: "34px",
                  fontWeight: "600",
                },
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              size={isLargeScreen ? "xl" : "lg"}
              {...form.getInputProps("otp")}
            />
          </Group>

          {(form.errors.otp || error) && (
            <Text size="sm" c="red" style={{ paddingLeft: "20px" }}>
              {form.errors.otp || error}
            </Text>
          )}

          <Group justify="center">
            <ButtonGradient
              text={isPasswordReset ? "Verify and Reset" : "Verify Email"}
              type="submit"
              isLoading={isLoading}
              fullWidth={true}
              rightIcon={<FiLock />}
            />
          </Group>

          <Group justify="center" gap={4}>
            <Text size="sm" c="dimmed">
              Didn't receive the code?
            </Text>
            <CustomAnchor
              text={resendTimer > 0 ? `Re-send OTP Code in ${resendTimer}s` : "Resend"}
              onClick={handleResend}
              disabled={resendTimer > 0 || isLoading || !email}
            />
          </Group>

          <Group justify="center" gap={4} mt={"-10px"}>
            <CustomAnchor
              text="Go to Login Screen"
              onClick={() => openAuthModal('login', {}, 'Welcome back!')}
            />
          </Group>
        </Stack>
      </form>
    </div>
  )
}

export default OtpForm
