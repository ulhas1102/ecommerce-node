// src/routes/ProtectedRoute.jsx
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRole }) => {
    // Retrieve user data stored during login (e.g., in localStorage or Context)
    const user = JSON.parse(localStorage.getItem('user')) || null;

    if (!user) {
        // Not logged in at all -> redirect to login
        return <Navigate to="/login" replace />;
    }

    if (allowedRole && user.role !== allowedRole) {
        // Logged in, but wrong role (e.g., customer trying to access /admin) -> redirect home
        return <Navigate to="/" replace />;
    }

    // Authorized -> Render child routesa
    return <Outlet />;
};

export default ProtectedRoute;