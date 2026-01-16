import AuthModal from '../components/modal/AuthModal';
import CreateListingModal from '../components/modal/CreateListingModal';
import OnboardingModal from '../components/modal/OnboardingModal';
import { useOnboardingStore } from '../stores/onboardingStore';
import { useModalStore } from '../stores/useModalStore';


const CustomModalProvider = () => {
    const { modals, closeModal } = useModalStore();
    const {
        isOpen,
    } = useOnboardingStore();


    return (
        <>
            {modals.auth.opened && (
                <AuthModal
                    opened={modals.auth.opened}
                    title={modals.auth.title}
                    onClose={() => closeModal('auth')}
                    view={modals.auth.view}
                    {...modals.auth.props}
                />
            )}
            {modals.createListing.opened && (
                <CreateListingModal
                    opened={modals.createListing.opened}
                    title={modals.createListing.props.title}
                    onClose={() => closeModal('createListing')}
                    view={modals.createListing.view}
                    {...modals.createListing.props}
                />
            )}

            {isOpen && <OnboardingModal />}


        </>
    );
};

export default CustomModalProvider;