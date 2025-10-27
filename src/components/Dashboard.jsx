import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import UserDashboard from './dashboard/UserDashboard';
import EmployerDashboard from './dashboard/EmployerDashboard';
import AdminDashboard from './dashboard/AdminDashboard';

const Dashboard = () => {
  const { user, isAdmin, isEmployer, isUser, logout } = useAuth();

  const renderDashboard = () => {
    if (isAdmin) {
      return <AdminDashboard />;
    } else if (isEmployer) {
      return <EmployerDashboard />;
    } else if (isUser) {
      return <UserDashboard />;
    }
    return null;
  };

  const getRoleBadge = () => {
    if (isAdmin) return 'bg-purple-100 text-purple-800';
    if (isEmployer) return 'bg-blue-100 text-blue-800';
    return 'bg-green-100 text-green-800';
  };

  const getRoleText = () => {
    if (isAdmin) return 'Administrator';
    if (isEmployer) return 'Employer';
    return 'Job Seeker';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Dashboard
              </h1>
              <div className="flex items-center space-x-4 mt-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadge()}`}>
                  {getRoleText()}
                </span>
                <span className="text-sm text-gray-600">
                  Welcome back, {user?.name}
                </span>
              </div>
            </div>
            <button
              onClick={logout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-300"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {renderDashboard()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;