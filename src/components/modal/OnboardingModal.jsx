import { Modal, Loader, Center } from '@mantine/core';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { getStepsForUser } from '../../constants';
import OnboardingStepRenderer from './OnboardingStepRenderer';

const OnboardingModal = () => {
    // ✅ Call ALL hooks first, before any returns
    const {
        isOpen,
        currentStep,
        userRole,
        accountType,
    } = useOnboardingStore();

    const steps = getStepsForUser(userRole, accountType);
    const currentStepName = steps[currentStep - 1];
    const totalSteps = steps.length;

    console.log(steps, "steps")
    console.log(currentStep, "current")

    return (
        <Modal
            opened={isOpen}
            onClose={() => { }}
            size={700}
            centered
            withCloseButton={false}
            closeOnClickOutside={false}
            closeOnEscape={false}
            styles={{
                body: { padding: 0 },
                content: { borderRadius: '16px', padding: 0, margin: 0 }
            }}
        >
            <OnboardingStepRenderer
                stepName={currentStepName}
                currentStep={currentStep}
                totalSteps={totalSteps}
            />
        </Modal>
    );
};

export default OnboardingModal;