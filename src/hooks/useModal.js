// hooks/useModal.js
import { useModalStore } from "../stores/useModalStore";

export const useModal = () => {
  const { openModal, closeModal, setModalView } = useModalStore();

  return {
    openAuthModal: (
      view = "role_selection",
      props = {},
      title = "Authentication"
    ) => openModal("auth", view, { ...props, title }),
    closeAuthModal: () => closeModal("auth"),
    setAuthModalView: (view) => setModalView("auth", view),

    openOnboardingModal: (props = {}, title = "Onboarding") =>
      openModal("onboarding", null, { ...props, title }),
    closeOnboardingModal: () => closeModal("onboarding"),

    openCreateListingModal: (
      view = "add_room",
      props = {},
      title = "Create Listing"
    ) => openModal("createListing", view, { ...props, title }),
    closeCreateListingModal: () => closeModal("createListing"),
    setCreateListingModalView: (view) => setModalView("createListing", view),
  };
};
