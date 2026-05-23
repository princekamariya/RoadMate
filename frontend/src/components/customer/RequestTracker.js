import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPinIcon,
  ClockIcon,
  PhoneIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  XCircleIcon,
  TruckIcon,
  CurrencyRupeeIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { formatDate, formatTime, getRelativeTime } from '../../utils/helpers';
import { REQUEST_STATUS_LABELS } from '../../utils/constants';
import socketService from '../../services/socketService';
import customerApi from '../../api/customerApi';
import Button from '../common/Button';
import toast from 'react-hot-toast';

// Custom icons for different markers
const customerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const mechanicIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const RequestTracker = ({ request, onStatusUpdate, onNewMessage }) => {
  const [mechanicLocation, setMechanicLocation] = useState(null);
  const [estimatedArrival, setEstimatedArrival] = useState(null);
  const [route, setRoute] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  // Customer self-edit price state
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [editedPrice, setEditedPrice] = useState(request.quotation || '');
  const [editPriceLoading, setEditPriceLoading] = useState(false);

  // Price revision state (mechanic revised)
  const [priceRevision, setPriceRevision] = useState(
    request.status === 'price_review'
      ? {
          originalQuotation: request.originalQuotation,
          revisedQuotation: request.revisedQuotation,
          mechanicName: request.mechanicId?.name || 'Mechanic'
        }
      : null
  );
  const [priceActionLoading, setPriceActionLoading] = useState(false);

  // Get map center and bounds
  const getMapCenter = useCallback(() => {
    if (mechanicLocation) {
      return [
        (request.location.lat + mechanicLocation.lat) / 2,
        (request.location.lng + mechanicLocation.lng) / 2
      ];
    }
    return [request.location.lat, request.location.lng];
  }, [request.location, mechanicLocation]);

  const getMapBounds = useCallback(() => {
    if (mechanicLocation) {
      return [
        [Math.min(request.location.lat, mechanicLocation.lat) - 0.01,
         Math.min(request.location.lng, mechanicLocation.lng) - 0.01],
        [Math.max(request.location.lat, mechanicLocation.lat) + 0.01,
         Math.max(request.location.lng, mechanicLocation.lng) + 0.01]
      ];
    }
    return null;
  }, [request.location, mechanicLocation]);

  // Set up real-time updates
  useEffect(() => {
    if (request._id) {
      // Join the request room for real-time updates
      socketService.joinRequest(request._id);

      // Listen for mechanic location updates
      socketService.onLocationUpdate((data) => {
        if (data.mechanicId === request.mechanicId) {
          setMechanicLocation({
            lat: data.lat,
            lng: data.lng,
            timestamp: new Date()
          });
          
          // Update estimated arrival if provided
          if (data.estimatedArrival) {
            setEstimatedArrival(data.estimatedArrival);
          }
        }
      });

      // Listen for request status updates
      socketService.onRequestUpdate((data) => {
        if (data.requestId === request._id) {
          if (onStatusUpdate) {
            onStatusUpdate(data);
          }
          
          // Show notification for status changes
          const statusMessages = {
            assigned: 'A mechanic has been assigned to your request!',
            enroute: 'The mechanic is on the way to your location',
            in_progress: 'The mechanic has started working on your vehicle',
            completed: 'Your service request has been completed!'
          };
          
          if (statusMessages[data.status]) {
            toast.success(statusMessages[data.status]);
          }
        }
      });

      // Listen for new messages
      socketService.onNewMessage((data) => {
        if (data.requestId === request._id) {
          setMessages(prev => [...prev, data]);
          if (onNewMessage) {
            onNewMessage(data);
          }
          if (data.sender !== 'customer') {
            toast.info(`New message from ${data.sender}`);
          }
        }
      });

      // Listen for mechanic's price revision
      socketService.onPriceRevised((data) => {
        if (data.requestId === request._id) {
          setPriceRevision({
            originalQuotation: data.originalQuotation,
            revisedQuotation: data.revisedQuotation,
            mechanicName: data.mechanicName
          });
          toast('Mechanic has revised the price. Please review.', { icon: '💰' });
          if (onStatusUpdate) onStatusUpdate({ ...data, status: 'price_review' });
        }
      });

      return () => {
        socketService.leaveRequest(request._id);
        socketService.off('location_updated');
        socketService.off('request_updated');
        socketService.off('new_message');
        socketService.off('price-revised');
      };
    }
  }, [request._id, request.mechanicId, onStatusUpdate, onNewMessage]);

  // Calculate estimated arrival time
  const getEstimatedArrival = () => {
    if (estimatedArrival) {
      return new Date(Date.now() + estimatedArrival * 60000);
    }
    return null;
  };

  // Send chat message
  const handleSendMessage = () => {
    if (newMessage.trim() && request._id) {
      socketService.sendMessage(request._id, newMessage.trim(), 'customer');
      setMessages(prev => [...prev, {
        requestId: request._id,
        message: newMessage.trim(),
        sender: 'customer',
        timestamp: new Date().toISOString()
      }]);
      setNewMessage('');
    }
  };

  // Customer submits their own price revision
  const handleCustomerPriceRevise = async () => {
    const newPrice = Number(editedPrice);
    if (!newPrice || newPrice <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (newPrice === request.quotation) {
      setIsEditingPrice(false);
      return;
    }
    setEditPriceLoading(true);
    try {
      await customerApi.reviseQuotation(request._id, newPrice);
      toast.success('Price updated! All nearby mechanics have been notified.');
      setIsEditingPrice(false);
      if (onStatusUpdate) onStatusUpdate({ requestId: request._id, status: 'pending', quotation: newPrice });
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update price. Try again.');
    } finally {
      setEditPriceLoading(false);
    }
  };

  // Approve mechanic's revised price
  const handleApprovePrice = async () => {
    setPriceActionLoading(true);
    try {
      await customerApi.approvePriceRevision(request._id);
      setPriceRevision(null);
      toast.success('Price approved! Mechanic is now assigned.');
      if (onStatusUpdate) onStatusUpdate({ requestId: request._id, status: 'assigned' });
    } catch (error) {
      toast.error('Failed to approve price. Please try again.');
    } finally {
      setPriceActionLoading(false);
    }
  };

  // Reject mechanic's revised price — find another mechanic
  const handleRejectPrice = async () => {
    setPriceActionLoading(true);
    try {
      await customerApi.rejectPriceRevision(request._id);
      setPriceRevision(null);
      toast.success('Price rejected. Searching for another mechanic...');
      if (onStatusUpdate) onStatusUpdate({ requestId: request._id, status: 'pending' });
    } catch (error) {
      toast.error('Failed to reject price. Please try again.');
    } finally {
      setPriceActionLoading(false);
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-warning-600 bg-warning-100',
      price_review: 'text-amber-700 bg-amber-100',
      assigned: 'text-primary-600 bg-primary-100',
      enroute: 'text-blue-600 bg-blue-100',
      in_progress: 'text-purple-600 bg-purple-100',
      completed: 'text-success-600 bg-success-100',
      cancelled: 'text-danger-600 bg-danger-100'
    };
    return colors[status] || 'text-secondary-600 bg-secondary-100';
  };

  return (
    <div className="space-y-6">
      {/* Status Header */}
      <div className="bg-white rounded-lg shadow-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-secondary-900">Request Tracking</h2>
            <p className="text-secondary-600">Request ID: {request._id}</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
            {REQUEST_STATUS_LABELS[request.status]}
          </div>
        </div>

        {/* Progress Timeline */}
        <div className="flex items-center justify-between">
          {['pending', 'assigned', 'enroute', 'in_progress', 'completed'].map((status, index) => (
            <div key={status} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                ['pending', 'assigned', 'enroute', 'in_progress', 'completed'].indexOf(request.status) >= index
                  ? 'bg-primary-600 text-white'
                  : 'bg-secondary-200 text-secondary-400'
              }`}>
                {status === 'completed' ? (
                  <CheckCircleIcon className="h-5 w-5" />
                ) : (
                  <span className="text-xs font-bold">{index + 1}</span>
                )}
              </div>
              <p className="text-xs text-secondary-600 mt-2 text-center">
                {REQUEST_STATUS_LABELS[status]}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Customer Price Editor ── only when pending or price_review */}
      {['pending', 'price_review'].includes(request.status) && (
        <div className="bg-white rounded-lg shadow-card p-5 border border-secondary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-500">Your Quoted Price</p>
              {!isEditingPrice ? (
                <p className="text-2xl font-bold text-secondary-900 mt-0.5">
                  ₹{request.quotation || 'Not set'}
                </p>
              ) : null}
            </div>
            {!isEditingPrice && (
              <button
                onClick={() => { setIsEditingPrice(true); setEditedPrice(request.quotation || ''); }}
                className="flex items-center space-x-1.5 text-sm font-medium text-primary-600 hover:text-primary-800 border border-primary-300 hover:border-primary-500 rounded-lg px-3 py-1.5 transition-colors"
              >
                <CurrencyRupeeIcon className="h-4 w-4" />
                <span>Edit Price</span>
              </button>
            )}
          </div>

          {isEditingPrice && (
            <div className="mt-3">
              <p className="text-xs text-secondary-500 mb-2">
                Adjust your price to attract more mechanics. All nearby mechanics will be re-notified.
              </p>
              <div className="flex items-center space-x-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-500 font-medium">₹</span>
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    value={editedPrice}
                    onChange={(e) => setEditedPrice(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCustomerPriceRevise()}
                    className="w-full pl-7 pr-3 py-2 border-2 border-primary-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-lg font-semibold"
                    autoFocus
                  />
                </div>
                <button
                  onClick={handleCustomerPriceRevise}
                  disabled={editPriceLoading}
                  className="bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
                >
                  {editPriceLoading ? 'Notifying...' : 'Notify Mechanics'}
                </button>
                <button
                  onClick={() => setIsEditingPrice(false)}
                  disabled={editPriceLoading}
                  className="text-secondary-500 hover:text-secondary-700 font-medium px-3 py-2 rounded-lg border border-secondary-300 hover:border-secondary-400 transition-colors"
                >
                  Cancel
                </button>
              </div>

              {/* Quick suggestion chips */}
              <div className="flex items-center space-x-2 mt-3">
                <span className="text-xs text-secondary-400">Quick:</span>
                {[
                  { label: '+₹100', delta: 100 },
                  { label: '+₹250', delta: 250 },
                  { label: '-₹100', delta: -100 },
                  { label: '-₹250', delta: -250 },
                ].map(({ label, delta }) => (
                  <button
                    key={label}
                    onClick={() => setEditedPrice(prev => Math.max(1, Number(prev) + delta))}
                    className="text-xs px-2 py-1 rounded-full border border-secondary-300 text-secondary-600 hover:border-primary-400 hover:text-primary-600 transition-colors"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Price Revision Banner ── */}
      {priceRevision && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-lg p-6 shadow-md">
          <div className="flex items-start space-x-3 mb-4">
            <ExclamationTriangleIcon className="h-6 w-6 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-amber-900">
                {priceRevision.mechanicName} revised the price
              </h3>
              <p className="text-sm text-amber-700 mt-1">
                Please review the new quote and choose to accept or find another mechanic.
              </p>
            </div>
          </div>

          {/* Price Comparison */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-white rounded-lg p-4 border border-amber-200 text-center">
              <p className="text-xs text-secondary-500 uppercase tracking-wide mb-1">AI Estimate</p>
              <div className="flex items-center justify-center">
                <CurrencyRupeeIcon className="h-5 w-5 text-secondary-400" />
                <p className="text-2xl font-bold text-secondary-500 line-through">
                  {priceRevision.originalQuotation}
                </p>
              </div>
            </div>
            <div className="bg-amber-100 rounded-lg p-4 border-2 border-amber-400 text-center">
              <p className="text-xs text-amber-700 uppercase tracking-wide mb-1">Mechanic's Quote</p>
              <div className="flex items-center justify-center">
                <CurrencyRupeeIcon className="h-5 w-5 text-amber-700" />
                <p className="text-2xl font-bold text-amber-900">
                  {priceRevision.revisedQuotation}
                </p>
              </div>
              <p className="text-xs text-amber-600 mt-1">
                {priceRevision.revisedQuotation > priceRevision.originalQuotation
                  ? `₹${priceRevision.revisedQuotation - priceRevision.originalQuotation} more`
                  : `₹${priceRevision.originalQuotation - priceRevision.revisedQuotation} less`}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={handleApprovePrice}
              disabled={priceActionLoading}
              className="flex-1 flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
            >
              <CheckCircleIcon className="h-5 w-5" />
              <span>{priceActionLoading ? 'Processing...' : `Accept ₹${priceRevision.revisedQuotation}`}</span>
            </button>
            <button
              onClick={handleRejectPrice}
              disabled={priceActionLoading}
              className="flex-1 flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
            >
              <XCircleIcon className="h-5 w-5" />
              <span>{priceActionLoading ? 'Processing...' : 'Find Another Mechanic'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mechanic Info */}
      {request.mechanic && (
        <div className="bg-white rounded-lg shadow-card p-6">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Assigned Mechanic</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-bold text-lg">
                  {request.mechanic.name.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-medium text-secondary-900">{request.mechanic.name}</p>
                <div className="flex items-center text-sm text-secondary-600">
                  <span className="flex items-center">
                    ⭐ {request.mechanic.rating?.toFixed(1) || 'New'} 
                    {request.mechanic.totalReviews > 0 && (
                      <span className="ml-1">({request.mechanic.totalReviews} reviews)</span>
                    )}
                  </span>
                </div>
                {estimatedArrival && (
                  <p className="text-sm text-success-600">
                    ETA: {formatTime(getEstimatedArrival())}
                  </p>
                )}
              </div>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                icon={<PhoneIcon className="h-4 w-4" />}
                onClick={() => window.open(`tel:${request.mechanic.phone}`)}
              >
                Call
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<ChatBubbleLeftRightIcon className="h-4 w-4" />}
                onClick={() => setShowChat(!showChat)}
              >
                Chat
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Map */}
      <div className="bg-white rounded-lg shadow-card p-6">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Live Location</h3>
        <div className="h-96 rounded-lg overflow-hidden border border-secondary-200">
          <MapContainer
            center={getMapCenter()}
            zoom={14}
            style={{ height: '100%', width: '100%' }}
            bounds={getMapBounds()}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Customer location marker */}
            <Marker position={[request.location.lat, request.location.lng]} icon={customerIcon}>
              <Popup>
                <div className="text-center">
                  <p className="font-medium">Your Location</p>
                  <p className="text-sm text-secondary-600">
                    {request.location.address || 'Service location'}
                  </p>
                </div>
              </Popup>
            </Marker>
            
            {/* Mechanic location marker */}
            {mechanicLocation && (
              <Marker position={[mechanicLocation.lat, mechanicLocation.lng]} icon={mechanicIcon}>
                <Popup>
                  <div className="text-center">
                    <p className="font-medium">{request.mechanic?.name || 'Mechanic'}</p>
                    <p className="text-sm text-secondary-600">
                      Last updated: {getRelativeTime(mechanicLocation.timestamp)}
                    </p>
                  </div>
                </Popup>
              </Marker>
            )}
            
            {/* Route line */}
            {mechanicLocation && route.length > 0 && (
              <Polyline
                positions={route}
                color="#0ea5e9"
                weight={4}
                opacity={0.7}
              />
            )}
          </MapContainer>
        </div>
        
        {!mechanicLocation && request.status !== 'pending' && (
          <div className="mt-4 p-4 bg-warning-50 border border-warning-200 rounded-lg">
            <p className="text-warning-800 text-sm">
              <TruckIcon className="h-5 w-5 inline mr-2" />
              Waiting for mechanic's location update...
            </p>
          </div>
        )}
      </div>

      {/* Chat Interface */}
      {showChat && request.mechanic && (
        <div className="bg-white rounded-lg shadow-card p-6">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">
            Chat with {request.mechanic.name}
          </h3>
          
          <div className="h-64 border border-secondary-200 rounded-lg p-4 overflow-y-auto mb-4">
            {messages.length === 0 ? (
              <p className="text-secondary-500 text-center">No messages yet. Start a conversation!</p>
            ) : (
              <div className="space-y-3">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.sender === 'customer' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        message.sender === 'customer'
                          ? 'bg-primary-600 text-white'
                          : 'bg-secondary-100 text-secondary-900'
                      }`}
                    >
                      <p className="text-sm">{message.message}</p>
                      <p className={`text-xs mt-1 ${
                        message.sender === 'customer' ? 'text-primary-100' : 'text-secondary-500'
                      }`}>
                        {formatTime(message.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex space-x-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              variant="primary"
            >
              Send
            </Button>
          </div>
        </div>
      )}

      {/* Request Details */}
      <div className="bg-white rounded-lg shadow-card p-6">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Request Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm font-medium text-secondary-700">Issue Type</p>
            <p className="text-secondary-900">{request.issueType?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-secondary-700">Priority</p>
            <p className="text-secondary-900 capitalize">{request.priority}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-secondary-700">Vehicle</p>
            <p className="text-secondary-900">
              {request.vehicleInfo?.model} ({request.vehicleInfo?.plate})
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-secondary-700">Created</p>
            <p className="text-secondary-900">{formatDate(request.createdAt)}</p>
          </div>
          {request.quotation && (
            <div>
              <p className="text-sm font-medium text-secondary-700">Estimated Cost</p>
              <p className="text-secondary-900">₹{request.quotation}</p>
            </div>
          )}
        </div>
        
        {request.description && (
          <div className="mt-4">
            <p className="text-sm font-medium text-secondary-700">Description</p>
            <p className="text-secondary-900 mt-1">{request.description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestTracker;
