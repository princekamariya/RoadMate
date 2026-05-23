import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  MapPinIcon,
  WrenchScrewdriverIcon,
  CreditCardIcon,
  ArrowRightIcon,
  BoltIcon,
  SignalIcon
} from '@heroicons/react/24/outline';
import Button from '../../components/common/Button';
import requestService from '../../services/requestService';
import paymentApi from '../../api/paymentApi';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { REQUEST_STATUS_LABELS, REQUEST_STATUS_COLORS } from '../../utils/constants';
import UnifiedPaymentModal from '../../components/payment/UnifiedPaymentModal';
import toast from 'react-hot-toast';

const CustomerDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({
    totalRequests: 0,
    activeRequests: 0,
    completedRequests: 0,
    totalSpent: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [pendingPayments, setPendingPayments] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    fetchPendingPayments();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const requestsResponse = await requestService.getMyRequests({ limit: 5, page: 1 });
      if (requestsResponse.success) {
        const requestsData = requestsResponse.data.items || [];
        setRequests(requestsData);
        const totalRequests = requestsData.length;
        const activeRequests = requestsData.filter(req =>
          ['pending', 'assigned', 'enroute', 'in_progress'].includes(req.status)
        ).length;
        const completedRequests = requestsData.filter(req => req.status === 'completed').length;
        const totalSpent = requestsData
          .filter(req => req.status === 'completed' && req.quotation)
          .reduce((sum, req) => sum + req.quotation, 0);
        setStats({ totalRequests, activeRequests, completedRequests, totalSpent });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingPayments = async () => {
    try {
      const response = await paymentApi.getPaymentHistory({ status: 'pending', limit: 5 });
      if (response.success) setPendingPayments(response.data.items || []);
    } catch (error) {
      console.error('Error fetching pending payments:', error);
    }
  };

  const handlePaymentClick = (request) => {
    setSelectedRequest(request);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = () => {
    toast.success('Payment completed successfully!');
    setShowPaymentModal(false);
    setSelectedRequest(null);
    fetchDashboardData();
    fetchPendingPayments();
  };

  const handlePaymentFailure = () => {
    toast.error('Payment failed. Please try again.');
    setShowPaymentModal(false);
    setSelectedRequest(null);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <ClockIcon className="h-5 w-5 text-warning-500" />;
      case 'assigned':
      case 'enroute':
      case 'in_progress': return <WrenchScrewdriverIcon className="h-5 w-5 text-primary-500" />;
      case 'completed': return <CheckCircleIcon className="h-5 w-5 text-success-500" />;
      case 'cancelled': return <XCircleIcon className="h-5 w-5 text-danger-500" />;
      default: return <ClockIcon className="h-5 w-5 text-secondary-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Bookings',
      value: stats.totalRequests,
      icon: <WrenchScrewdriverIcon className="h-6 w-6" />,
      border: 'border-l-primary-500',
      iconBg: 'bg-primary-50 text-primary-600',
    },
    {
      label: 'In Progress',
      value: stats.activeRequests,
      icon: <SignalIcon className="h-6 w-6" />,
      border: 'border-l-warning-500',
      iconBg: 'bg-warning-50 text-warning-600',
    },
    {
      label: 'Jobs Completed',
      value: stats.completedRequests,
      icon: <CheckCircleIcon className="h-6 w-6" />,
      border: 'border-l-success-500',
      iconBg: 'bg-success-50 text-success-600',
    },
    {
      label: 'Amount Spent',
      value: formatCurrency(stats.totalSpent),
      icon: <span className="font-bold text-lg">₹</span>,
      border: 'border-l-secondary-400',
      iconBg: 'bg-secondary-100 text-secondary-600',
    },
  ];

  return (
    <div className="space-y-7">

      {/* ── Welcome Banner ── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl text-white p-7">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-20 -mt-20 blur-2xl" />
        <div className="relative z-10">
          <p className="text-primary-200 text-sm font-medium mb-1">Welcome back 👋</p>
          <h1 className="text-2xl font-bold mb-2">Your vehicle is in good hands.</h1>
          <p className="text-primary-100 text-sm mb-5 max-w-md">
            We have verified mechanics ready near you around the clock. Just say the word.
          </p>
          <Link to="/customer/new-request">
            <button className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-5 py-2.5 rounded-xl shadow hover:bg-primary-50 transition-all text-sm">
              <PlusIcon className="h-4 w-4" />
              Get Help Now
            </button>
          </Link>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => (
          <div key={card.label} className={`bg-white rounded-xl shadow-sm border border-secondary-100 border-l-4 ${card.border} p-5`}>
            <div className="flex items-center gap-4">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                {card.icon}
              </div>
              <div>
                <p className="text-xs text-secondary-500 font-medium">{card.label}</p>
                <p className="text-2xl font-bold text-secondary-900">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Pending Payments Alert ── */}
      {pendingPayments.length > 0 && (
        <div className="bg-warning-50 border border-warning-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-warning-900">⚠️ Payments Pending</h2>
            <Link to="/customer/payments">
              <button className="text-xs font-medium text-warning-700 hover:underline">See all</button>
            </Link>
          </div>
          <div className="space-y-3">
            {pendingPayments.map((payment) => (
              <div key={payment._id} className="flex items-center justify-between bg-white rounded-lg p-4 border border-warning-100">
                <div className="flex items-center gap-3">
                  <CreditCardIcon className="h-5 w-5 text-warning-600" />
                  <div>
                    <p className="text-sm font-semibold text-secondary-900">
                      {payment.serviceRequest?.issueType?.replace('_', ' ') || 'Service Payment'}
                    </p>
                    <p className="text-xs text-secondary-500">Due: {formatDate(payment.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-secondary-900 text-sm">{formatCurrency(payment.amount)}</span>
                  <Button variant="primary" size="sm" onClick={() => handlePaymentClick(payment.serviceRequest)}>
                    Pay
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Recent Activity ── */}
      <div className="bg-white rounded-xl shadow-sm border border-secondary-100">
        <div className="px-6 py-4 border-b border-secondary-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-secondary-900">Recent Activity</h2>
          <Link to="/customer/requests">
            <button className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </Link>
        </div>

        <div className="p-5">
          {requests.length === 0 ? (
            <div className="text-center py-12">
              <div className="h-16 w-16 bg-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <WrenchScrewdriverIcon className="h-8 w-8 text-secondary-400" />
              </div>
              <h3 className="text-sm font-semibold text-secondary-900 mb-1">No activity yet</h3>
              <p className="text-sm text-secondary-500 mb-5">Your service history will appear here.</p>
              <Link to="/customer/new-request">
                <Button variant="primary" icon={<PlusIcon className="h-4 w-4" />}>
                  Book Your First Service
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-secondary-50">
              {requests.map((request) => (
                <div key={request._id} className="flex items-center justify-between py-4 hover:bg-secondary-50 px-2 rounded-lg transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="h-9 w-9 bg-secondary-100 rounded-xl flex items-center justify-center">
                      {getStatusIcon(request.status)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-secondary-900">
                        {request.issueType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-secondary-400 mt-0.5">
                        <MapPinIcon className="h-3.5 w-3.5" />
                        <span>{request.location.address || 'Location provided'}</span>
                        <span className="mx-1">·</span>
                        <span>{formatDate(request.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium status-${request.status}`}>
                      {REQUEST_STATUS_LABELS[request.status]}
                    </span>
                    {request.quotation && (
                      <span className="text-sm font-semibold text-secondary-800">{formatCurrency(request.quotation)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-danger-50 border border-danger-100 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 bg-danger-100 rounded-xl flex items-center justify-center">
              <BoltIcon className="h-5 w-5 text-danger-600" />
            </div>
            <h3 className="font-bold text-danger-900">SOS Assistance</h3>
          </div>
          <p className="text-sm text-danger-700 mb-4">
            Immediate help for critical breakdowns. Marks your request as top priority.
          </p>
          <Link to="/customer/new-request?priority=emergency">
            <Button variant="danger" className="w-full">
              Raise SOS Alert
            </Button>
          </Link>
        </div>

        <div className="bg-primary-50 border border-primary-100 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 bg-primary-100 rounded-xl flex items-center justify-center">
              <SignalIcon className="h-5 w-5 text-primary-600" />
            </div>
            <h3 className="font-bold text-primary-900">Live Job Tracker</h3>
          </div>
          <p className="text-sm text-primary-700 mb-4">
            See your mechanic's real-time location and get live status updates on your active job.
          </p>
          <Link to="/customer/requests?status=active">
            <Button variant="primary" className="w-full">
              Open Tracker
            </Button>
          </Link>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedRequest && (
        <UnifiedPaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          serviceRequest={selectedRequest}
          paymentType="post-completion"
          onPaymentSuccess={handlePaymentSuccess}
          onPaymentFailure={handlePaymentFailure}
        />
      )}
    </div>
  );
};

export default CustomerDashboard;
