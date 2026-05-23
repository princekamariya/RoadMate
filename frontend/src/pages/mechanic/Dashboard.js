import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  MapPinIcon,
  WrenchScrewdriverIcon,
  CurrencyDollarIcon,
  UserIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  CalendarIcon,
  ChatBubbleLeftIcon,
  ArrowTopRightOnSquareIcon,
  TrophyIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import Button from '../../components/common/Button';
import VerificationForm from '../../components/mechanic/VerificationForm';
import NavigationModal from '../../components/mechanic/NavigationModal';
import mechanicApi from '../../api/mechanicApi';
import { useAuth } from '../../contexts/AuthContext';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { REQUEST_STATUS_LABELS } from '../../utils/constants';
import toast from 'react-hot-toast';
import socketService from '../../services/socketService';

const MechanicDashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [verification, setVerification] = useState(null);
  const [stats, setStats] = useState({
    totalRequests: 0,
    activeRequests: 0,
    completedRequests: 0,
    totalEarnings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showNavigationModal, setShowNavigationModal] = useState(false);

  useEffect(() => {
    fetchDashboardData();
    checkVerificationStatus();
    setupSocketListeners();
    return () => {
      socketService.off('new-request-available');
      socketService.off('request-taken');
    };
  }, []);

  const setupSocketListeners = () => {
    if (user && user._id && user.location) {
      socketService.joinMechanicArea(user._id, user.location);
    }
    socketService.onNewRequestAvailable((requestData) => {
      toast.success(`New ${requestData.issueType} job available nearby!`);
      fetchDashboardData();
    });
    socketService.onRequestTaken(() => { fetchDashboardData(); });
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [requestsResponse, statsResponse] = await Promise.all([
        mechanicApi.getAssignedRequests({ limit: 5, page: 1 }),
        mechanicApi.getStats()
      ]);
      if (requestsResponse.success) {
        setRequests(requestsResponse.data.items || requestsResponse.data.requests || []);
      }
      if (statsResponse.success) setStats(statsResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const checkVerificationStatus = async () => {
    try {
      const response = await mechanicApi.getVerificationStatus();
      if (response.success && response.data.verification) setVerification(response.data.verification);
    } catch (error) {
      console.error('Error checking verification status:', error);
    }
  };

  const handleVerificationSuccess = () => {
    setShowVerificationForm(false);
    checkVerificationStatus();
    toast.success('Verification submitted!');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <ClockIcon className="h-4 w-4 text-warning-500" />;
      case 'assigned':
      case 'enroute':
      case 'in_progress': return <WrenchScrewdriverIcon className="h-4 w-4 text-primary-500" />;
      case 'completed': return <CheckCircleIcon className="h-4 w-4 text-success-500" />;
      case 'cancelled': return <XCircleIcon className="h-4 w-4 text-danger-500" />;
      default: return <ClockIcon className="h-4 w-4 text-secondary-400" />;
    }
  };

  const getVerificationBanner = () => {
    if (!verification) {
      return (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-4">
          <div className="h-10 w-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
            <ExclamationTriangleIcon className="h-5 w-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-amber-900 mb-1">Shop Verification Required</h3>
            <p className="text-sm text-amber-700 mb-3">
              Complete your verification to unlock incoming service requests and start earning.
            </p>
            <Button onClick={() => setShowVerificationForm(true)} variant="primary" size="sm">
              Begin Verification
            </Button>
          </div>
        </div>
      );
    }

    const configs = {
      pending: {
        bg: 'bg-warning-50', border: 'border-warning-200',
        iconBg: 'bg-warning-100', iconColor: 'text-warning-600',
        icon: <ClockIcon className="h-5 w-5" />,
        title: 'Verification Under Review',
        text: 'Our team is reviewing your documents. You\'ll be notified once approved.',
      },
      approved: {
        bg: 'bg-success-50', border: 'border-success-200',
        iconBg: 'bg-success-100', iconColor: 'text-success-600',
        icon: <CheckCircleIcon className="h-5 w-5" />,
        title: 'Account Verified ✓',
        text: 'You\'re all set! New job requests will appear here automatically.',
      },
      rejected: {
        bg: 'bg-danger-50', border: 'border-danger-200',
        iconBg: 'bg-danger-100', iconColor: 'text-danger-600',
        icon: <XCircleIcon className="h-5 w-5" />,
        title: 'Verification Unsuccessful',
        text: verification.rejectionReason || 'Your documents could not be verified. Please try again.',
      },
    };

    const cfg = configs[verification.status];
    return (
      <div className={`${cfg.bg} border ${cfg.border} rounded-xl p-5 flex items-start gap-4`}>
        <div className={`h-10 w-10 ${cfg.iconBg} rounded-xl flex items-center justify-center shrink-0 ${cfg.iconColor}`}>
          {cfg.icon}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-secondary-900 mb-1">{cfg.title}</h3>
          <p className="text-sm text-secondary-600">{cfg.text}</p>
          {verification.status === 'rejected' && (
            <Button onClick={() => setShowVerificationForm(true)} variant="primary" size="sm" className="mt-3">
              Re-submit Documents
            </Button>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Jobs', value: stats.totalRequests, icon: <DocumentTextIcon className="h-6 w-6" />, bg: 'bg-primary-50', text: 'text-primary-600', note: 'All time' },
    { label: 'Active Now', value: stats.activeRequests, icon: <WrenchScrewdriverIcon className="h-6 w-6" />, bg: 'bg-warning-50', text: 'text-warning-600', note: 'Currently working' },
    { label: 'Completed', value: stats.completedRequests, icon: <TrophyIcon className="h-6 w-6" />, bg: 'bg-success-50', text: 'text-success-600', note: 'Successful jobs' },
    { label: 'Earnings', value: formatCurrency(stats.totalEarnings), icon: <CurrencyDollarIcon className="h-6 w-6" />, bg: 'bg-secondary-50', text: 'text-secondary-600', note: 'Total payout' },
  ];

  const quickLinks = [
    { to: '/mechanic/requests', icon: <WrenchScrewdriverIcon className="h-5 w-5" />, label: 'All Jobs', sub: 'Browse available requests' },
    { to: '/mechanic/calendar', icon: <CalendarIcon className="h-5 w-5" />, label: 'Schedule', sub: 'Monthly calendar view' },
    { to: '/mechanic/chat', icon: <ChatBubbleLeftIcon className="h-5 w-5" />, label: 'Inbox', sub: 'Messages from customers' },
    { to: '/mechanic/earnings', icon: <CurrencyDollarIcon className="h-5 w-5" />, label: 'Earnings', sub: 'Payouts and history' },
    { to: '/mechanic/profile', icon: <UserIcon className="h-5 w-5" />, label: 'My Profile', sub: 'Edit info and settings' },
  ];

  return (
    <div className="space-y-6">

      {/* ── Welcome Banner ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary-700 to-primary-900 rounded-2xl text-white p-7">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-24 -mt-24 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full -ml-10 -mb-10 blur-2xl" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-primary-300 text-sm font-medium mb-1">Mechanic Portal</p>
            <h1 className="text-2xl font-bold mb-1">Good to see you, {user?.name}!</h1>
            <p className="text-primary-200 text-sm">
              Your work makes a difference for every driver you help.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></span>
                <span className="text-green-300 font-medium">Active Status</span>
              </span>
              <span className="text-primary-300">·</span>
              <span className="text-primary-300">Last seen: just now</span>
            </div>
          </div>
          <Link to="/mechanic/chat">
            <button className="shrink-0 flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/20 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all">
              <ChatBubbleLeftIcon className="h-4 w-4" />
              Open Inbox
            </button>
          </Link>
        </div>
      </div>

      {/* ── Verification Status ── */}
      {getVerificationBanner()}

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-secondary-100 shadow-sm p-5">
            <div className={`h-11 w-11 ${card.bg} ${card.text} rounded-xl flex items-center justify-center mb-3`}>
              {card.icon}
            </div>
            <p className="text-xs text-secondary-500 font-medium">{card.label}</p>
            <p className="text-2xl font-black text-secondary-900 mt-0.5">{card.value}</p>
            <p className="text-xs text-secondary-400 mt-1">{card.note}</p>
          </div>
        ))}
      </div>

      {/* ── Recent Jobs ── */}
      <div className="bg-white rounded-xl border border-secondary-100 shadow-sm">
        <div className="px-6 py-4 border-b border-secondary-100 flex items-center justify-between">
          <h2 className="font-bold text-secondary-900">Recent Jobs</h2>
          <Link to="/mechanic/requests" className="flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700">
            See all <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        {requests.length === 0 ? (
          <div className="p-10 text-center">
            <div className="h-16 w-16 bg-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <WrenchScrewdriverIcon className="h-8 w-8 text-secondary-400" />
            </div>
            <h3 className="font-semibold text-secondary-900 mb-1">No jobs yet</h3>
            <p className="text-sm text-secondary-500">
              {verification?.status === 'approved'
                ? 'New requests will show here as they come in.'
                : 'Finish verification to start receiving jobs.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-secondary-50">
            {requests.map((request) => (
              <div key={request._id} className="px-6 py-4 hover:bg-secondary-50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="h-8 w-8 bg-secondary-100 rounded-lg flex items-center justify-center mt-0.5 shrink-0">
                      {getStatusIcon(request.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-sm text-secondary-900">
                          {REQUEST_STATUS_LABELS[request.issueType] || request.issueType}
                        </span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          request.status === 'completed' ? 'bg-success-100 text-success-800' :
                          request.status === 'cancelled' ? 'bg-danger-100 text-danger-800' :
                          'bg-primary-100 text-primary-800'
                        }`}>
                          {REQUEST_STATUS_LABELS[request.status]}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-secondary-500">
                        <span className="flex items-center gap-1">
                          <MapPinIcon className="h-3.5 w-3.5" />
                          {request.location.address || 'Location provided'}
                        </span>
                        <span className="flex items-center gap-1">
                          <ClockIcon className="h-3.5 w-3.5" />
                          {formatDate(request.createdAt)}
                        </span>
                        {request.quotation && (
                          <span className="font-semibold text-secondary-700">{formatCurrency(request.quotation)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Link
                      to={`/mechanic/requests/${request._id}`}
                      className="text-xs font-semibold text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      View
                    </Link>
                    {(request.status === 'assigned' || request.status === 'enroute') && (
                      <button
                        onClick={() => { setSelectedRequest(request); setShowNavigationModal(true); }}
                        className="flex items-center gap-1 text-xs font-semibold text-secondary-600 hover:text-secondary-900 bg-secondary-100 hover:bg-secondary-200 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                        Navigate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Workspace Quick Links ── */}
      <div className="bg-white rounded-xl border border-secondary-100 shadow-sm p-6">
        <h2 className="font-bold text-secondary-900 mb-5">Your Workspace</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="flex items-center gap-4 p-4 border border-secondary-100 rounded-xl hover:border-primary-200 hover:bg-primary-50 group transition-all duration-200"
            >
              <div className="h-10 w-10 bg-primary-100 group-hover:bg-primary-200 rounded-xl flex items-center justify-center text-primary-600 transition-colors shrink-0">
                {link.icon}
              </div>
              <div>
                <p className="text-sm font-bold text-secondary-900 group-hover:text-primary-700">{link.label}</p>
                <p className="text-xs text-secondary-500 group-hover:text-primary-600">{link.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Verification Modal */}
      {showVerificationForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-secondary-900/60 transition-opacity" onClick={() => setShowVerificationForm(false)} />
            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-6 pt-6 pb-5">
                <VerificationForm onSuccess={handleVerificationSuccess} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Modal */}
      <NavigationModal
        isOpen={showNavigationModal}
        onClose={() => setShowNavigationModal(false)}
        request={selectedRequest}
        mechanicLocation={user?.location}
      />
    </div>
  );
};

export default MechanicDashboard;
