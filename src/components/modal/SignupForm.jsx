import { useState, useEffect } from "react"
import { useForm } from "@mantine/form"
import { Group, Stack, Text, PasswordInput, Box, Button } from "@mantine/core"
import ButtonGradient from "../shared/ButtonGradient"
import FormField from "./FormField"
import CustomAnchor from "../shared/CustomAnchor"
import { useAuth } from "../../hooks/useAuth"
import { useAuth as useProvderAuth } from "../../providers/AuthProvider"
import googleIcon from "/icons/googleicon.png"
import { getStrengthLabel, getPasswordStrength, getStrengthColor, getStrengthBars } from '../../utils/passwordStrengthUtils'
import { IconMail, IconLock, IconUser } from "@tabler/icons-react"
import PasswordRequirement from "../shared/PasswordRequirement"
import { useGoogleLogin } from "@react-oauth/google"
import classes from '../../styles/Demo.module.css';
import { FaArrowRightFromBracket } from "react-icons/fa6"
import { useModal } from "../../hooks/useModal"
import { useUserRoleStore } from "../../stores/useUserRoleStore"


const SignupForm = ({ isOpen, onClose, setModalType }) => {
  const { handleSignUp, isLoading, error } = useAuth()
  const { openAuthModal, closeAuthModal } = useModal();
  const { googleLogin, isLoading: isGoogleLoading } = useProvderAuth()
  const { userRole } = useUserRoleStore();
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [showRequirements, setShowRequirements] = useState(false);

  // Combine both loading states
  const isAnyLoading = isLoading || isGoogleLoading;

  const form = useForm({
    initialValues: {
      email: "",
      fullName: "",
      password: "",
    },
    validate: {
      email: (val) => {
        if (!val) return "Email is required"
        return /^\S+@\S+\.\S+$/.test(val) ? null : "Please enter a valid email address"
      },
      fullName: (val) => {
        if (!val) return "Name is required"
        return val.length < 2 ? "Name must be at least 2 characters long" : null
      },
      password: (value) => {
        if (!value) return "Password is required"

        const errors = []
        if (value.length < 8) errors.push("Password must be at least 8 characters long")
        if (!/[A-Z]/.test(value)) errors.push("Password must include at least one uppercase letter")
        if (!/[a-z]/.test(value)) errors.push("Password must include at least one lowercase letter")
        if (!/[0-9]/.test(value)) errors.push("Password must include at least one number")
        if (!/[@$!%*?&#]/.test(value)) errors.push("Password must include at least one special character (@$!%*?&#)")

        return errors.length > 0 ? errors.join(", ") : null
      },
    },
    validateInputOnBlur: true,
  })

  const [passwordStrength, setPasswordStrength] = useState(0)

  useEffect(() => {
    const strength = getPasswordStrength(form.values.password)
    setPasswordStrength(strength)
  }, [form.values.password])

  useEffect(() => {
    if (!form.errors.password && form.isValid()) {
      setShowRequirements(false);
    }
  }, [form.values.password, form.errors.password])

  const filledBars = getStrengthBars(passwordStrength)
  const strengthLabel = getStrengthLabel(passwordStrength)
  const strengthColor = getStrengthColor(passwordStrength)
  const hasMinLength = form.values.password.length >= 8
  const hasUppercase = /[A-Z]/.test(form.values.password)
  const hasLowercase = /[a-z]/.test(form.values.password)
  const hasNumber = /[0-9]/.test(form.values.password)
  const hasSpecialChar = /[@$!%*?&#]/.test(form.values.password)


  const handleGoogleSignUp = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const { access_token } = tokenResponse;
        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        });

        const userInfo = await userInfoResponse.json();

        const response = await googleLogin(
          userInfo.email,
          userInfo.name,
          userInfo.picture,
          userInfo.sub,
          userRole
        );

        if (response) {
          closeAuthModal();
        }
      } catch (err) {
        console.error('Google login failed:', err);
      }
    },
    scope: 'openid email profile',
    onError: (errorResponse) => {
      console.error('Google login error:', errorResponse);
    },
  });



  return (
    <div>
      <form
        onSubmit={form.onSubmit((values) => {
          handleSignUp(values, setModalType);
        })}
        disabled={isAnyLoading}
      >
        <Stack gap="16px">
          <div className=' text-center text-[#475569] font-normal'>
            Sign up for free and get started quickly.
          </div>
          <div>
            <FormField
              maxLength={60}
              label="Full Name"
              placeholder="Full Name"
              icon={<IconUser size={20} />}
              type="text"
              {...form.getInputProps("fullName")}
              disabled={isAnyLoading}
              hasError={!!form.errors.fullName}
            />
            {form.errors.fullName && (
              <Text size="sm" color="#F43F5E" style={{ fontWeight: '500' }}>
                {form.errors.fullName}
              </Text>
            )}
          </div>

          <div>
            <FormField
              label="Email Address"
              placeholder="Someone@gmail.com"
              icon={<IconMail size={20} />}
              disabled={isAnyLoading}
              hasError={!!form.errors.email}
              type="text"
              {...form.getInputProps("email")}
            />
            {form.errors.email && (
              <Text size="sm" color="#F43F5E" style={{ fontWeight: '500' }}>
                {form.errors.email}
              </Text>
            )}
          </div>
          <div>
            <PasswordInput

              label="Password"
              placeholder="Enter your password"
              radius="xl"
              disabled={isAnyLoading}
              styles={{
                label: {
                  fontWeight: "700"
                },
                input: {
                  paddingBlock: "20px",
                  borderColor: form.errors.password ? "#F43F5E" : undefined,
                }
              }}

              errorProps={{
                style: {
                  fontSize: "13.5px",
                  color: "#F43F5E",
                  fontWeight: "500",
                  marginTop: "-2px",

                },
              }}
              withErrorStyles={false}
              maxLength={20}
              classNames={classes}
              leftSection={<IconLock size={20} />}
              {...form.getInputProps("password")}
              onFocus={() => {
                setPasswordFocused(true);
                setShowRequirements(true);
              }}
              onBlur={() => setPasswordFocused(false)}
            />

            {form.values.password && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, index) => (
                    <Box
                      key={index}
                      className="h-1 flex-1 rounded"
                      style={{
                        backgroundColor: index < filledBars ? strengthColor : "#e0e0e0",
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

            {(showRequirements || form.errors.password) && (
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

            {/* {form.errors.password && typeof form.errors.password === "string" && (
              <Text size="sm" color="red" className="mt-1">
                {form.errors.password}
              </Text>
            )} */}
          </div>

          {error && (
            <Text size="sm" color="#F43F5E" style={{ fontWeight: '500' }} className="">
              {error}
            </Text>
          )}

          <ButtonGradient type="submit" text="Sign up" isLoading={isAnyLoading} fullWidth={true} rightIcon={<FaArrowRightFromBracket />} />

          {/* <ButtonGradient
            variant="default"
            type="button"
            text="Sign up with Google"
            textColor="black"
            isLoading={isAnyLoading}
            fullWidth={true}
            leftIcon={googleIcon}
          /> */}
          <Button
            disabled={isAnyLoading}
            onClick={() => handleGoogleSignUp()}
            style={{ background: "#fff", color: "black", border: "1px solid #CBD5E1", fontSize: "16px", fontWeight: "600", width: "100%", height: "42px" }} >
            <div>
              <img src={googleIcon} alt="Google Icon" width="26px" height="26px" className=" mr-3" />
            </div>
            Sign up with Google
          </Button>

          <Group justify="center" gap={4}>
            <Text size="sm" c="dimmed">
              Already have an account?
            </Text>
            <CustomAnchor text="Log In" onClick={() => openAuthModal('login', {}, 'Welcome back!')} />
          </Group>
        </Stack>
      </form>
    </div>
  )
}

export default SignupForm