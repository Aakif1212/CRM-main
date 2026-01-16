import { useState, useEffect } from "react";
import {
  loginApi,
  resendOtp,
  signUp,
  verifyOTP,
  sendResetPasswordEmail,
  resetPassword,
  setAuthHeader // Added to set token in API headers
} from "../API/index";
import { notifications } from "@mantine/notifications";
import { useModal } from "./useModal";
import { useUserRoleStore } from "../stores/useUserRoleStore";

export const useAuth = () => {
  const { openAuthModal } = useModal();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [authToken, setAuthToken] = useState(() => localStorage.getItem("token") || ""); // Added
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("userInfo")) || null); // Added
  const { userRole } = useUserRoleStore()

  // Initialize auth state from localStorage
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setAuthHeader(token);
      setAuthToken(token);
      setUser(JSON.parse(localStorage.getItem("userInfo")));
    }
  }, []);

  const handleLogin = async (values) => {
    const { email, password } = values;
    setError("");
    setIsLoading(true);
    try {
      const response = await loginApi(email, password); // Expect { data: { token, userData } }
      const { token, userData } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("userInfo", JSON.stringify(userData));
      setAuthToken(token);
      setUser(userData);
      setAuthHeader(token);
      console.log("useAuth handleLogin succeeded");
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to log in.");
      console.log("useAuth handleLogin failed:", err.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (values) => {
    const { fullName, email, password } = values;
    setError("");
    setIsLoading(true);
    try {
      const userData = { fullName, email, password, role: userRole };
      localStorage.setItem("userData", JSON.stringify(userData));
      await signUp(userData);
      localStorage.setItem("resetEmail", email);
      localStorage.setItem("isPasswordReset", false);
      openAuthModal('otp', {}, 'Verify OTP')
      // setModalType("Otp", { state: { email } });
    } catch (err) {
      const errorData = err.response?.data;
      if (!errorData?.isActive) {
        localStorage.setItem("resetEmail", email);
        localStorage.setItem("isPasswordReset", false);
        openAuthModal('otp', {}, 'Verify OTP')
        return
      }
      setError(err.response?.data?.message || "Failed to send verification email.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async ({ email, otpString, isPasswordReset }) => {
    setError("");
    setIsLoading(true);
    try {
      const response = await verifyOTP({ email, otp: otpString });

      if (isPasswordReset) {
        openAuthModal('reset_password', {}, 'Reset Password.');
      } else {
        const { token, userData } = response.data;

        // Save in localStorage
        // localStorage.setItem("token", token);
        // localStorage.setItem("userInfo", JSON.stringify(userData));

        // // Update state + headers
        // setAuthHeader(token);
        // setAuthToken(token);
        // setUser(userData);

        // Remove signup temp data
        localStorage.removeItem("userData");

        openAuthModal('login', {}, 'Welcome back!');
      }
    } catch (err) {
      console.error("OTP verification error:", err);
      setError(err.response?.data?.message || "Invalid OTP.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };


  const handleResendOTP = async ({ email, isPasswordReset, otpType }) => {
    setError("");
    setIsLoading(true);
    try {
      if (isPasswordReset) {
        await resendOtp({ email, otpType });
        localStorage.setItem("resetEmail", email);
        localStorage.setItem("isPasswordReset", true);
        openAuthModal('otp', {}, 'Verify OTP')
        // setModalType("Otp", { state: { isPasswordReset: true, email } });
        notifications.show({
          title: 'Success',
          message: 'OTP has been sent to your email. to reset your password.',
          color: 'green',
        });

      } else {
        await resendOtp({ email, otpType });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (email) => {
    setError("");
    setIsLoading(true);
    try {
      await sendResetPasswordEmail({ email });
      localStorage.setItem("resetEmail", email);
      localStorage.setItem("isPasswordReset", true);
      openAuthModal('otp', {}, 'Verify OTP')
      // setModalType("Otp", { state: { isPasswordReset: true, email } });
      notifications.show({
        title: 'Success',
        message: 'OTP has been sent to your email. to reset your password.',
        color: 'green',
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset email.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (email, newPassword, otp) => {
    setError("");
    setIsLoading(true);
    try {
      const response = await resetPassword({ email, password: newPassword, otp });
      console.log("API response in handleResetPassword:", response);
      if (response.status === 200) {
        localStorage.removeItem("resetEmail");
        console.log("handleResetPassword returning:", { success: true, message: response.message });
        return { success: true, message: response.message };
      } else {
        throw new Error(response.message || "Unexpected response status");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to reset password.");
      console.log("handleResetPassword error:", err);
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => { // Added logout function
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
    setAuthToken("");
    setUser(null);
    setAuthHeader("");
    console.log("Logged out");
  };

  return {
    isLoading,
    error,
    setError,
    authToken,
    user,
    setUser,
    handleLogin,
    handleSignUp,
    handleVerifyOTP,
    handleResendOTP,
    handleForgotPassword,
    handleResetPassword,
    handleLogout,
  };
};