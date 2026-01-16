
import { useState, useEffect } from "react"
import { useForm } from "@mantine/form"
import { Group, Stack, Text, PasswordInput, Box } from "@mantine/core"
import ButtonGradient from "../shared/ButtonGradient"
import { useAuth } from "../../hooks/useAuth"
import { IconLock, IconCheck, IconX } from "@tabler/icons-react"
import classes from '../../styles/Demo.module.css';
import { notifications } from "@mantine/notifications"
import { useModal } from "../../hooks/useModal"

const getPasswordStrength = (password) => {
  let strength = 0

  if (password.length >= 6) strength += 20
  if (/[A-Z]/.test(password)) strength += 20
  if (/[a-z]/.test(password)) strength += 20
  if (/[0-9]/.test(password)) strength += 20
  if (/[@$!%*?&#]/.test(password)) strength += 20

  return strength
}

const getStrengthBars = (strength) => {
  if (strength <= 20) return 1
  if (strength <= 40) return 2
  if (strength <= 60) return 3
  if (strength <= 80) return 4
  return 5
}

const getStrengthColor = (strength) => {
  if (strength <= 20) return "#FF4D4F"
  if (strength <= 40) return "#FAAD14"
  if (strength <= 60) return "#FADB14"
  if (strength <= 80) return "#52C41A"
  return "#22C55E"
}

const getStrengthLabel = (strength) => {
  if (strength === 0) return ""
  if (strength <= 20) return "Very Weak"
  if (strength <= 40) return "Weak"
  if (strength <= 60) return "Medium"
  if (strength <= 80) return "Strong"
  return "Very Strong"
}

const PasswordRequirement = ({ meets, label }) => {
  return (
    <Text size="xs" color={meets ? "teal" : "red"} className="flex items-center gap-1">
      {meets ? <IconCheck size={14} /> : <IconX size={14} />} {label}
    </Text>
  )
}

const ResetPasswordForm = () => {
  const { isLoading, error, handleResetPassword } = useAuth()
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [email, setEmail] = useState("")
  const { openAuthModal } = useModal();

  useEffect(() => {
    const storedEmail = localStorage.getItem("resetEmail")

    if (storedEmail) setEmail(storedEmail)
  }, [])

  const form = useForm({
    initialValues: { password: "", confirmPassword: "" },
    validate: {
      password: (value) => {
        if (!value) return "Password is required"

        const errors = []
        if (value.length < 6) errors.push("Password must be at least 6 characters")
        if (!/[A-Z]/.test(value)) errors.push("Password must include at least one uppercase letter")
        if (!/[a-z]/.test(value)) errors.push("Password must include at least one lowercase letter")
        if (!/[0-9]/.test(value)) errors.push("Password must include at least one number")
        if (!/[@$!%*?&#]/.test(value)) errors.push("Password must include at least one special character (@$!%*?&#)")

        return errors.length > 0 ? errors[0] : null
      },
      confirmPassword: (val, values) => (val !== values.password ? "Passwords do not match" : null),
    },
    validateInputOnBlur: true,
  })

  const [passwordStrength, setPasswordStrength] = useState(0)
  const [confirmPasswordStrength, setConfirmPasswordStrength] = useState(0)

  useEffect(() => {
    const strength = getPasswordStrength(form.values.password)
    setPasswordStrength(strength)
  }, [form.values.password])

  useEffect(() => {
    const strength = getPasswordStrength(form.values.confirmPassword)
    setConfirmPasswordStrength(strength)
  }, [form.values.confirmPassword])

  const passwordFilledBars = getStrengthBars(passwordStrength)
  const confirmPasswordFilledBars = getStrengthBars(confirmPasswordStrength)
  const strengthColor = getStrengthColor(passwordStrength)
  const strengthLabel = getStrengthLabel(passwordStrength)

  const hasMinLength = form.values.password.length >= 8
  const hasUppercase = /[A-Z]/.test(form.values.password)
  const hasLowercase = /[a-z]/.test(form.values.password)
  const hasNumber = /[0-9]/.test(form.values.password)
  const hasSpecialChar = /[@$!%*?&#]/.test(form.values.password)

  const handleSubmit = async (values) => {
    if (!email) {
      form.setErrors({
        password: "Email is missing. Please restart the reset process.",
      })
      return
    }
    const otpCode = localStorage.getItem("resetOtpCode")

    if (!otpCode) {
      form.setErrors({
        password: "OTP is missing. Please verify your code again.",
      })
      return
    }

    try {
      const result = await handleResetPassword(email, values.password, otpCode)
      if (result.success) {
        form.reset();
        localStorage.removeItem("resetOtpCode")
        notifications.show({
          title: 'Password Reset Successful',
          message: 'You can now log in with your new password.',
          color: 'teal',
        });
        console.log("Calling setModalType to switch to login with message:", result.message)
        openAuthModal('login', {}, 'Welcome back!')
      } else {
        form.setErrors({ password: "Failed to reset password." })
      }
    } catch (err) {
      console.log("Error in handleSubmit:", err)
      form.setErrors({ password: "Failed to reset password." })
    }
  }

  return (
    <div>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="sm" className="mt-3">
          <div>
            <PasswordInput
              classNames={classes}
              maxLength={20}
              label="Enter New Password"
              placeholder="Enter your Password"
              leftSection={<IconLock size={20} />}
              {...form.getInputProps("password")}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
              styles={{
                input: {
                  fontSize: '14px',
                  paddingLeft: '40px',
                  height: '40px',
                  borderColor: form.errors.password ? "#F43F5E" : undefined,
                },
                placeholder: {
                  fontSize: '14px',
                },
                label: {
                  fontWeight: '700',
                  fontSize: '14px',
                  marginBottom: '6px'
                },
              }}
              radius={"xl"}
              withErrorStyles={false}
              errorProps={{
                style: {
                  fontSize: "13.5px",
                  color: "#F43F5E",
                  fontWeight: "500",
                  marginTop: "-2px",
                },
              }}
            />
            {form.values.password && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, index) => (
                    <Box
                      key={index}
                      className="h-1 flex-1 rounded"
                      style={{
                        backgroundColor: index < passwordFilledBars ? strengthColor : "#e0e0e0",
                      }}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-1">
                  <Text size="xs" color="dimmed">
                    Password strength:
                  </Text>
                  <Text size="xs" style={{ color: strengthColor }}>
                    {strengthLabel}
                  </Text>
                </div>
              </div>
            )}

            {(passwordFocused || form.errors.password) && (
              <Box className="mt-2 p-2 border border-gray-200 rounded">
                <Text size="xs" weight={500} className="mb-1">
                  Password must have:
                </Text>
                <div className="grid grid-cols-1 gap-1">
                  <PasswordRequirement meets={hasMinLength} label="At least 8 characters" />
                  <PasswordRequirement meets={hasUppercase} label="At least one uppercase letter (A-Z)" />
                  <PasswordRequirement meets={hasLowercase} label="At least one lowercase letter (a-z)" />
                  <PasswordRequirement meets={hasNumber} label="At least one number (0-9)" />
                  <PasswordRequirement meets={hasSpecialChar} label="At least one special character (@$!%*?&#)" />
                </div>
              </Box>
            )}
          </div>
          <div>
            <PasswordInput
              classNames={classes}
              styles={{
                input: {
                  fontSize: '14px',
                  paddingLeft: '40px',
                  height: '40px',
                  borderColor: form.errors.confirmPassword ? "#F43F5E" : undefined,
                },
                placeholder: {
                  fontSize: '14px',
                },
                label: {
                  fontWeight: '700',
                  fontSize: '14px',
                  marginBottom: '6px'
                },
              }}
              errorProps={{
                style: {
                  fontSize: "13.5px",
                  color: "#F43F5E",
                  fontWeight: "500",
                  marginTop: "-2px",
                },
              }}
              label="Confirm Password"
              placeholder="Confirm Password"
              radius={"xl"}
              withErrorStyles={false}
              leftSection={<IconLock size={20} />}
              {...form.getInputProps("confirmPassword")}
            />
            {form.values.confirmPassword && (
              <Box className="mt-2 flex gap-1">
                {[...Array(5)].map((_, index) => (
                  <Box
                    key={index}
                    className="h-1 flex-1 rounded"
                    style={{
                      backgroundColor: index < confirmPasswordFilledBars ? "#22C55E" : "#e0e0e0",
                    }}
                  />
                ))}
              </Box>
            )}
          </div>

          {error && (
            <Text size="sm" c="red" ta="center">
              {error}
            </Text>
          )}

          <Group justify="center" className="mt-4">
            <ButtonGradient
              text="Save Password"
              type="submit"
              isLoading={isLoading}
              fullWidth={true}
              rightIcon={<IconLock size={20} />}
            />
          </Group>
        </Stack>
      </form>
    </div>
  )
}

export default ResetPasswordForm
