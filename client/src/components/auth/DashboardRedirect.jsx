import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DashboardRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleRoutes = {
    'Citizen': '/citizen',
    'Officer': '/officer',
    'RescueTeam': '/rescue',
    'Admin': '/admin'
  };

  const redirectPath = roleRoutes[user.role] || '/';

  return <Navigate to={redirectPath} replace />;
};

export default DashboardRedirect;
