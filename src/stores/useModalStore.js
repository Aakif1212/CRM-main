import { create } from 'zustand';

export const useModalStore = create((set) => ({
    modals: {
        auth: {
            opened: false,
            view: 'role_selection', // 'login', 'signup', 'role_selection'
            props: {},
        },
        createListing: {
            opened: false,
            view: 'add_room',
            props: {},
        },
        onboarding: {
            opened: false,
            props: {},
        },
    },

    openModal: (modalName, view = null, props = {}) =>
        set((state) => ({
            modals: {
                ...state.modals,
                [modalName]: {
                    opened: true,
                    view: view || state.modals[modalName]?.view,
                    props,
                },
            },
        })),

    closeModal: (modalName) =>
        set((state) => ({
            modals: {
                ...state.modals,
                [modalName]: {
                    opened: false,
                    view: state.modals[modalName]?.view,
                    props: {},
                },
            },
        })),

    setModalView: (modalName, view, props = {}) =>
        set((state) => ({
            modals: {
                ...state.modals,
                [modalName]: {
                    ...state.modals[modalName],
                    view,
                    ...(Object.keys(props).length > 0 && { props: { ...state.modals[modalName]?.props, ...props } }),
                },
            },
        })),
}));