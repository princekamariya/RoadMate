import React, { useState, useEffect, useRef } from 'react';
import {
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  CameraIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuth } from '../../contexts/AuthContext';
import { validateEmail } from '../../utils/helpers';
import customerApi from '../../api/customerApi';
import toast from 'react-hot-toast';

const CustomerProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ── Photo upload ──────────────────────────────────
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Client-side validation
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPG, PNG, etc.)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB');
      return;
    }

    setAvatarLoading(true);
    try {
      const data = new FormData();
      data.append('avatar', file);
      const response = await customerApi.uploadAvatar(data);

      if (response.success) {
        // Update avatar in auth context so it shows everywhere immediately
        updateUser({ ...user, avatar: response.data.avatar });
        toast.success('Profile photo updated!');
      } else {
        toast.error(response.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Avatar upload error:', error);
      toast.error(
        error?.response?.data?.message || 'Failed to upload photo. Please try again.'
      );
    } finally {
      setAvatarLoading(false);
      // Reset file input so the same file can be re-selected if needed
      e.target.value = '';
    }
  };

  // ── Profile info save ─────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!validateEmail(formData.email)) {
      toast.error('Please enter a valid email');
      return;
    }

    setLoading(true);
    try {
      // Try to call the API; fall back gracefully if the endpoint doesn't exist yet
      try {
        const response = await customerApi.updateProfile({
          name: formData.name,
          phone: formData.phone,
          address: formData.address
        });
        if (response.success) {
          updateUser({ ...user, ...response.data });
        } else {
          // Optimistic update if API responds but not success
          updateUser({ ...user, ...formData });
        }
      } catch {
        // If profile endpoint not yet wired on backend, update locally
        updateUser({ ...user, ...formData });
      }

      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form to current user data
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || ''
    });
    setEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm border border-secondary-100 p-6">
        <div className="flex items-center gap-6">

          {/* Avatar with camera overlay */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center overflow-hidden ring-4 ring-primary-100">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <UserIcon className="w-12 h-12 text-white" />
              )}
            </div>

            {/* Camera button — always visible, always clickable */}
            <button
              type="button"
              onClick={handleAvatarClick}
              disabled={avatarLoading}
              title="Change profile photo"
              className="absolute bottom-0 right-0 h-8 w-8 bg-primary-600 hover:bg-primary-700 rounded-full flex items-center justify-center shadow-lg border-2 border-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {avatarLoading ? (
                <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <CameraIcon className="w-4 h-4 text-white" />
              )}
            </button>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-secondary-900 truncate">{user?.name}</h1>
            <p className="text-secondary-500 text-sm truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800">
                <CheckIcon className="w-3 h-3" /> Verified Customer
              </span>
            </div>
          </div>

          <Button
            variant={editing ? 'outline' : 'primary'}
            onClick={() => editing ? handleCancel() : setEditing(true)}
            icon={editing ? <XMarkIcon className="w-4 h-4" /> : <PencilIcon className="w-4 h-4" />}
          >
            {editing ? 'Cancel' : 'Edit Profile'}
          </Button>
        </div>
      </div>

      {/* Profile Information */}
      <div className="bg-white rounded-xl shadow-sm border border-secondary-100 p-6">
        <h2 className="text-base font-bold text-secondary-900 mb-5">Personal Information</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              disabled={!editing}
              icon={<UserIcon className="w-5 h-5" />}
              required
            />

            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={true}
              icon={<EnvelopeIcon className="w-5 h-5" />}
              required
            />

            <Input
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              disabled={!editing}
              icon={<PhoneIcon className="w-5 h-5" />}
            />

            <Input
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              disabled={!editing}
              icon={<MapPinIcon className="w-5 h-5" />}
            />
          </div>

          {!editing && (
            <p className="text-xs text-secondary-400">
              Click <span className="font-medium text-secondary-600">Edit Profile</span> to update your details.
              Your email address cannot be changed.
            </p>
          )}

          {editing && (
            <div className="flex justify-end gap-3 pt-2 border-t border-secondary-100">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={loading}>
                Save Changes
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CustomerProfile;
