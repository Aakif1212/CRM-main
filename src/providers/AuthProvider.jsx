import React, {
    createContext,
    useContext,
    useState,
    useLayoutEffect,
    useCallback,
    useEffect,
} from 'react';
import { loginApi, loginWithGoolge, setAuthHeader } from '../API/index';
import { notifications } from '@mantine/notifications';
import { useNavigate } from 'react-router-dom';
import { useDisclosure } from '@mantine/hooks';
import { useQueryClient } from '@tanstack/react-query';
export const AuthContext = createContext({
    authToken: null,
    login: () => { },
    googleLogin: () => { },
    logout: () => { },
    user: null,
    isLoading: false,
    error: '',
    setError: () => { },
    isLoggingOut: false,
    openModal: () => { },
    closeModal: () => { },
    activeTab: null,
    modalTitle: '',
    setUser: () => { }
});



const AuthProviderWithNavigation = ({ children }) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [authToken, setAuthToken] = useState(() => localStorage.getItem('token') || '');
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('userInfo')) || null;
        } catch (e) {
            console.error('Invalid userInfo in localStorage:', e);
            return null;
        }
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const [opened, { open, close }] = useDisclosure(false);
    const [activeTab, setActiveTab] = useState(null);
    const [modalTitle, setModalTitle] = useState('');
    const [modalProps, setModalProps] = useState({});

    useLayoutEffect(() => {
        const initializeAuth = () => {
            const existingToken = localStorage.getItem('token');
            if (existingToken) {
                setAuthHeader(existingToken);
                try {
                    const localUserInfo = JSON.parse(localStorage.getItem('userInfo'));
                    if (localUserInfo) {
                        setUser(localUserInfo);
                    }
                } catch (e) {
                    console.error('Failed to parse userInfo from localStorage:', e);
                    localStorage.removeItem('userInfo');
                }
                setAuthToken(existingToken);
            }
        };
        initializeAuth();
    }, []);


    const login = async (email, password) => {
        setError('');
        setIsLoading(true);
        try {
            const response = await loginApi(email, password);
            const { token, userData: userDetails } = response.data;
            const userData = {
                ...userDetails,
                role: userDetails?.role,
                email: userDetails?.email || email,
                name: userDetails?.name || email.split("@")[0],
            };

            localStorage.setItem('token', token);
            localStorage.setItem('userInfo', JSON.stringify(userData));
            setAuthToken(token);
            setUser(userData);
            setAuthHeader(token);

            notifications.show({
                title: 'Success',
                message: 'Logged in successfully!',
                color: 'blue',
            });
            return response;
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to log in. Please try again.';
            setError(message);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const googleLogin = async (email, name, profile, sub, role = null) => {
        setError('');
        setIsLoading(true);
        try {
            const response = await loginWithGoolge(email, name, profile, sub, role);
            const { token, userData: userDetails } = response.data;
            const userData = {
                ...userDetails,
                role: userDetails?.role,
                email: userDetails?.email || email,
                name: userDetails?.name || name,
            };

            localStorage.setItem('token', token);
            localStorage.setItem('userInfo', JSON.stringify(userData));
            setAuthToken(token);
            setUser(userData);
            setAuthHeader(token);

            notifications.show({
                title: 'Success',
                message: 'Logged in successfully!',
                color: 'blue',
            });
            return response;
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to log in. Please try again.';
            setError(message);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setIsLoggingOut(true);
        setAuthToken(null);
        setUser(null);

        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        localStorage.clear();

        // Clear all React Query cache to prevent data from previous user
        queryClient.clear();

        navigate('/', { replace: true });
        notifications.show({
            title: 'Success',
            message: 'You have been logged out successfully',
            color: 'green',
        });
        setTimeout(() => {
            setIsLoggingOut(false);
        }, 100);
    };

    const openModal = useCallback((tabId, props = {}) => {
        setActiveTab(tabId);
        setModalProps(props);
        open();
    }, [open]);

    const closeModal = useCallback(() => {
        close();
        setTimeout(() => {
            setActiveTab(null);
        }, 200);
    }, [close]);


    return (
        <AuthContext.Provider
            value={{
                authToken,
                login,
                googleLogin,
                logout,
                user,
                isLoading,
                error,
                setError,
                isLoggingOut,
                openModal,
                closeModal,
                activeTab,
                modalTitle,
                setUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const AuthProvider = ({ children }) => {
    return <AuthProviderWithNavigation>{children}</AuthProviderWithNavigation>;
};

export const useAuth = () => useContext(AuthContext);
