import { Modal } from "@mantine/core";
import RoleSelection from "./RoleSelection";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import ForgotPasswordForm from "./ForgotPasswordForm";
import OtpForm from "./OtpForm";
import ResetPasswordForm from "./ResetPasswordForm";
import { useNavigate } from "react-router-dom";
import { useUserRoleStore } from "../../stores/useUserRoleStore";

const AuthModal = ({ opened, onClose, view, styles = {}, title }) => {
  const navigate = useNavigate();
  const { userRole } = useUserRoleStore();
  const isProfileStepView = view === "profile_photo";
  
  // Set dynamic title for signup when role is selected
  const modalTitle = view === "signup" && userRole 
    ? "Let's Create Your Account." 
    : title;
  const handleClose = () => {
    if (isProfileStepView) {
      navigate("/dashboard", { replace: true });
    }
    onClose();
  };

  const customStyles = {
    ...styles,
    title: {
      ...(styles.title || {}),
      fontSize: "24px",
      fontWeight: 700,
      margin: 0,
      padding: 0,
    },
    content: {
      ...(styles.content || {}), // Ensure content transitions are smooth
      transition: "opacity 300ms ease-in-out",
      padding: view === "role_selection" ? 12 : 24,
    },
    body: {
      ...(styles.body || {}),
      // Apply additional styles to the body for smoother rendering
      transform: "translateZ(0)",
      paddingLeft: "4px",
      paddingRight: "0px",
      paddingBottom: "0px",
    },
    inner: {
      ...(styles.inner || {}),
      // Improve animation performance
      perspective: "1000px",
    },
    header: {
      ...(styles.header || {}),
      position: "relative",
      marginTop: 0,
      minHeight: 30,
    },
    close: {
      ...(styles.close || {}),
      // Position close button at top right
      position: "absolute",
      top: "5px",
      right: "0px",
      zIndex: 10,
    },
  };

  const viewComponents = {
    role_selection: <RoleSelection />,
    login: <LoginForm />,
    signup: <SignupForm />,
    forgot_password: <ForgotPasswordForm />,
    otp: <OtpForm />,
    reset_password: <ResetPasswordForm />,
    // profile_photo: <ProfilePhotoStep />,
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      radius={"lg"}
      size={view === "role_selection" ? "80%" : 500}
      centered={true}
      title={modalTitle}
      zIndex={250}
      overlayProps={{
        backgroundOpacity: 0.75,
        color: "#000",
        blur: 2,
        transitionProps: {
          duration: 300,
          timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
        },
      }}
      styles={customStyles}
      transitionProps={{
        duration: 300,
        timingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
      }}
      withCloseButton={true}
    >
      {viewComponents[view]}
    </Modal>
  );
};

export default AuthModal;
