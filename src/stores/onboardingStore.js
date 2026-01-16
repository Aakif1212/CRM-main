import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useOnboardingStore = create(
    persist(
        (set) => ({
            // Modal state
            isOpen: false,
            currentStep: 1,
            userRole: null,
            accountType: null,

            // Onboarding form data (persisted across steps)
            formData: {
                // User fields
                fullName: '',
                phoneNumber: '',
                whatsapp: '',
                profileImage: '',

                // Profile fields
                personalYearsOfExperience: null,

                // Company details
                companyName: '',
                companyYearsOfExperience: null,
                registrationNumber: '',
                licenseNumber: '',
                licenseDocumentUrl: '',
                companyLogoUrl: '',

                // Geographic and work data
                geographicFootprint: null,
                workAreas: [],
                workingHours: [],
            },

            // Actions
            openModal: () => set({ isOpen: true }),
            closeModal: () => set({ isOpen: false }),
            setCurrentStep: (step) => set({ currentStep: step }),
            nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
            prevStep: () => set((state) => ({ currentStep: Math.max(1, state.currentStep - 1) })),
            setUserRole: (role) => set({ userRole: role }),
            setAccountType: (type) => set({ accountType: type }),

            // Update form data
            updateFormData: (data) =>
                set((state) => ({
                    formData: {
                        ...state.formData,
                        ...data,
                    },
                })),

            // Reset store (called after successful onboarding)
            resetStore: () =>
                set({
                    isOpen: false,
                    currentStep: 1,
                    userRole: null,
                    accountType: null,
                    formData: {
                        fullName: '',
                        phoneNumber: '',
                        whatsapp: '',
                        profileImage: '',
                        personalYearsOfExperience: null,
                        companyName: '',
                        companyYearsOfExperience: null,
                        registrationNumber: '',
                        licenseNumber: '',
                        licenseDocumentUrl: '',
                        companyLogoUrl: '',
                        geographicFootprint: null,
                        workAreas: [],
                        workingHours: [],
                    },
                }),
        }),
        {
            name: 'onboarding-storage', // Storage key
            partialize: (state) => ({
                // Only persist these fields
                currentStep: state.currentStep,
                userRole: state.userRole,
                accountType: state.accountType,
                formData: state.formData,
            }),
        }
    )
);