import { useState, useRef } from 'react';
import {
  MapPin,
  Link as LinkIcon,
  Calendar,
  Mail,
  Building2,
  Camera,
  Trash2,
  Github,
  Twitter,
  Linkedin,
  Edit3,
  Check,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ButtonLoader from '../components/ButtonLoader';

const Profile = () => {
  const { user, updateProfile, uploadAvatar, deleteAvatar, isLoading, getAvatarUrl, getInitials } = useAuth();
  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',
    company: user?.company || '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        await uploadAvatar(file);
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }
  };

  const handleDeleteAvatar = async () => {
    try {
      await deleteAvatar();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <section className="w-full flex-1 p-6 lg:p-8 overflow-y-auto h-[calc(100vh-80px)]">
      {/* Profile Header - GitHub Style */}
      <div className="border-b border-white-light/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 py-4">
            {/* Avatar */}
            <div className="relative group">
              <div
                className="w-20 h-20 rounded-full overflow-hidden border border-white-light/10 cursor-pointer bg-secondary-light/10"
                onClick={handleAvatarClick}
              >
                {user?.avatar ? (
                  <img
                    src={getAvatarUrl(user.avatar)}
                    alt={user.username}
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-secondary-light/10 border-white-light/10 text-black-light text-2xl font-bold">
                    {getInitials()}
                  </div>
                )}
              </div>

              {/* Avatar Overlay */}
              <div
                className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={handleAvatarClick}
              >
                <Camera className="w-6 h-6 text-white" />
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-black">
                {user?.firstName} {user?.lastName}
              </h1>
              <p className="text-white-light text-lg">{user?.username}</p>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {user?.avatar && (
                <button
                  onClick={handleDeleteAvatar}
                  disabled={isLoading}
                  className="flex items-center gap-2 px-4 py-2 border border-white-light/30 text-white-light rounded-lg text-sm font-medium hover:border-primary-dark hover:text-primary-dark transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Remove Photo</span>
                </button>
              )}
              <button
                onClick={() => setIsEditing(!isEditing)}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 bg-secondary-light/10 border border-white-light/10 text-black-light rounded-lg text-sm font-medium hover:bg-secondary-light/20 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isEditing ? (
                  <><X className="w-4 h-4" /> Cancel</>
                ) : (
                  <><Edit3 className="w-4 h-4" /> Edit Profile</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar - User Info */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              {/* Bio */}
              {user?.bio && !isEditing && (
                <p className="text-white-light leading-relaxed">{user.bio}</p>
              )}

              {/* Location */}
              {(user?.location || isEditing) && (
                <div className="flex items-center gap-2 text-white-light">
                  <MapPin className="w-4 h-4" />
                  {isEditing ? (
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="Location"
                      className="flex-1 bg-transparent border-b border-white-light focus:border-secondary-dark outline-none px-1"
                    />
                  ) : (
                    <span>{user.location}</span>
                  )}
                </div>
              )}

              {/* Website */}
              {(user?.website || isEditing) && (
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-white-light" />
                  {isEditing ? (
                    <input
                      type="text"
                      name="website"
                      value={formData.website}
                      onChange={handleInputChange}
                      placeholder="Website"
                      className="flex-1 bg-transparent border-b border-white-light focus:border-secondary-dark outline-none px-1 text-white-light"
                    />
                  ) : (
                    <a
                      href={user.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-secondary-light hover:underline"
                    >
                      {user.website}
                    </a>
                  )}
                </div>
              )}

              {/* Company */}
              {(user?.company || isEditing) && (
                <div className="flex items-center gap-2 text-white-light">
                  <Building2 className="w-4 h-4" />
                  {isEditing ? (
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      placeholder="Company"
                      className="flex-1 bg-transparent border-b border-white-light focus:border-secondary-dark outline-none px-1"
                    />
                  ) : (
                    <span>{user.company}</span>
                  )}
                </div>
              )}

              {/* Joined Date */}
              <div className="flex items-center gap-2 text-white-light">
                <Calendar className="w-4 h-4" />
                <span>Joined {formatDate(user?.createdAt)}</span>
              </div>

              {/* Email */}
              <div className="flex items-center gap-2 text-white-light">
                <Mail className="w-4 h-4" />
                <span>{user?.email}</span>
              </div>

              {/* Social Links */}
              <div className="flex gap-4 pt-4 border-t border-white-light/20">
                <a href="#" className="text-white-light hover:text-secondary-dark transition-colors">
                  <Github className="w-5 h-5" />
                </a>
                <a href="#" className="text-white-light hover:text-secondary-dark transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="#" className="text-white-light hover:text-secondary-dark transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Content - Edit Form or Stats */}
          <div className="lg:col-span-2">
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-secondary-light/10 rounded-xl p-6 border border-white-light/10">
                  <h3 className="text-lg font-semibold text-white-dark mb-4">Edit Profile</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-black-light mb-1">First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 bg-white-light/10 border border-white-light/10 rounded-lg text-black-light focus:outline-none focus:border-secondary-dark"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-black-light mb-1">Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 bg-white-light/10 border border-white-light/10 rounded-lg text-black-light focus:outline-none focus:border-secondary-dark"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white-light mb-1">Username</label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        disabled
                        className="w-full px-3 py-2 bg-white-light/10 border border-white-light/10 rounded-lg text-white-light cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white-light mb-1">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        disabled
                        className="w-full px-3 py-2 bg-white-light/10 border border-white-light/10 rounded-lg text-white-light cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white-light mb-1">Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 bg-white-light/10 border border-white-light/10 rounded-lg text-black-light focus:outline-none focus:border-secondary-dark"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-white-light mb-1">Bio</label>
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows={3}
                        placeholder="Tell us about yourself"
                        className="w-full px-3 py-2 bg-white-light/10 border border-white-light/10 rounded-lg text-black-light focus:outline-none focus:border-secondary-dark"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex items-center gap-2 px-4 py-2 bg-secondary-dark/90 text-white rounded-lg text-sm font-medium hover:bg-secondary-dark transition-colors disabled:opacity-50"
                    >
                      {isLoading ? <ButtonLoader /> : <><Check className="w-4 h-4" /> Save</>}
                    </button>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-4 py-2 bg-white-light/20 border border-white-light/30 text-black rounded-lg text-sm font-medium hover:bg-white-light/30 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <X className="w-4 h-4" /> Cancel
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                {/* Stats Cards - GitHub Style */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-secondary-light/10 hover:bg-secondary-light/20 rounded-lg p-4 border border-white-light/10 text-center">
                    <div className="text-2xl font-bold text-black">0</div>
                    <div className="text-sm text-white-light">Repositories</div>
                  </div>
                  <div className="bg-secondary-light/10 hover:bg-secondary-light/20 rounded-lg p-4 border border-white-light/10 text-center">
                    <div className="text-2xl font-bold text-black">0</div>
                    <div className="text-sm text-white-light">Projects</div>
                  </div>
                  <div className="bg-secondary-light/10 hover:bg-secondary-light/20 rounded-lg p-4 border border-white-light/10 text-center">
                    <div className="text-2xl font-bold text-black">0</div>
                    <div className="text-sm text-white-light">Followers</div>
                  </div>
                  <div className="bg-secondary-light/10 hover:bg-secondary-light/20 rounded-lg p-4 border border-white-light/10 text-center">
                    <div className="text-2xl font-bold text-black">0</div>
                    <div className="text-sm text-white-light">Following</div>
                  </div>
                </div>

                {/* Account Info */}
                <div className="bg-secondary-light/10 rounded-xl p-6 border border-white-light/10">
                  <h3 className="text-lg font-semibold text-black mb-4">Account Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-white-light/10">
                      <span className="text-white-light">Role</span>
                      <span className="px-2 py-1 bg-secondary-light/50 rounded text-secondary-dark text-sm capitalize">{user?.role}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-white-light/10">
                      <span className="text-white-light">Status</span>
                      <span className={`px-2 py-1 rounded text-sm ${user?.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {user?.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-white-light/10">
                      <span className="text-white-light">Email Verified</span>
                      <span className={`px-2 py-1 rounded text-sm ${user?.isEmailVerified ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {user?.isEmailVerified ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-white-light">Last Login</span>
                      <span className="text-white-dark">{formatDate(user?.lastLogin)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
