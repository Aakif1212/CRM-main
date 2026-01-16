import { useEffect, useRef } from 'react';
import { useModal } from '../../hooks/useModal';
import { useAuth } from '../../providers/AuthProvider';
import { Navigate } from 'react-router-dom';

// Map of dashboards per role
const roleDashboards = {
    agent: '/agent/dashboard',
    owner: '/private-owner/dashboard',
    developer: '/developer/dashboard',
    marketer: '/marketer/dashboard',
    admin: '/admin/dashboard'
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { user } = useAuth();
    const { openAuthModal } = useModal();
    const hasOpenedModal = useRef(false);

    // Open auth modal when user is not logged in (only once)
    useEffect(() => {
        if (!user && !hasOpenedModal.current) {
            openAuthModal('login', {}, 'Welcome back!');
            hasOpenedModal.current = true;
        } else if (user) {
            // Reset flag when user logs in
            hasOpenedModal.current = false;
        }
    }, [user, openAuthModal]);

    // Not logged in → redirect
    if (!user) {
        return <Navigate to="/" replace />;
    }

    // Logged in but role not allowed
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        // Redirect to their dashboard if valid, otherwise to /
        const redirectPath = roleDashboards[user.role] || '/';
        return <Navigate to={redirectPath} replace />;
    }

    return children;
};

export default ProtectedRoute;
