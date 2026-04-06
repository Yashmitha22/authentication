import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, Loader2, AlertCircle, Copy, CheckCircle } from 'lucide-react';
import { authAPI } from '../api/axios';

export const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Fetch user data on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await authAPI.getMe();
        setUser(response.data.user);
      } catch (err) {
        console.error('Error fetching user:', err);
        // Clear token if there's an auth error
        localStorage.removeItem('authToken');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Clear all auth data
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      localStorage.removeItem('userEmail');
      navigate('/');
    }
  };

  const maskUserId = (id) => {
    if (!id) return '';
    const lastFour = id.slice(-4);
    return `XXXX-XXXX-${lastFour}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString();
  };

  const copyToClipboard = () => {
    if (user?.id) {
      navigator.clipboard.writeText(user.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="text-blue-600 animate-spin" />
          <p className="text-gray-600 text-lg">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <AlertCircle className="text-red-600" size={24} />
            <div>
              <p className="text-red-700 font-semibold">Error Loading Profile</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back to your secure account</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 md:p-10 mb-6">
          {/* Welcome Section */}
          <div className="flex items-center gap-4 mb-8 pb-8 border-b-2 border-gray-200">
            <div className="bg-blue-100 p-4 rounded-full">
              <User className="text-blue-600" size={32} />
            </div>
            <div>
              <p className="text-gray-600 text-sm">Welcome</p>
              <h2 className="text-2xl font-bold text-gray-900">{user?.email}</h2>
            </div>
          </div>

          {/* User Information Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* User ID Card */}
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <p className="text-gray-600 text-sm font-semibold mb-3">User ID</p>
              <div className="flex items-center justify-between">
                <code className="text-lg font-mono font-bold text-gray-900">
                  {maskUserId(user?.id)}
                </code>
                <button
                  onClick={copyToClipboard}
                  className="ml-3 p-2 hover:bg-gray-200 rounded transition"
                  title="Copy full ID"
                >
                  {copied ? (
                    <CheckCircle size={18} className="text-green-600" />
                  ) : (
                    <Copy size={18} className="text-gray-600" />
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">Click to copy full ID</p>
            </div>

            {/* Verification Status */}
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <p className="text-gray-600 text-sm font-semibold mb-3">Status</p>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-lg font-bold text-gray-900">
                  {user?.isVerified ? 'Verified' : 'Unverified'}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-2">Account verification status</p>
            </div>

            {/* Account Created */}
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <p className="text-gray-600 text-sm font-semibold mb-3">Account Created</p>
              <p className="text-lg font-bold text-gray-900">
                {formatDate(user?.createdAt)}
              </p>
              <p className="text-xs text-gray-500 mt-2">Registration date</p>
            </div>

            {/* Last Login */}
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <p className="text-gray-600 text-sm font-semibold mb-3">Last Login</p>
              <p className="text-lg font-bold text-gray-900">
                {formatDate(user?.lastLogin)}
              </p>
              <p className="text-xs text-gray-500 mt-2">Most recent login</p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>

        {/* Security Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-3">Security Tips</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>✓ Your account is protected with passwordless authentication</li>
            <li>✓ You'll receive OTP via email for each login</li>
            <li>✓ Never share your OTP with anyone</li>
            <li>✓ Always log out from public devices</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
