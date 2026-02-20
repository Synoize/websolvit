import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ButtonLoader from '../components/ButtonLoader';

const Login = () => {
  const [formData, setFormData] = useState({
    usernameOrEmail: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await login(formData.usernameOrEmail, formData.password);
      navigate('/');
    } catch (err) {
      // Error is handled by AuthContext
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-white">
      <div className="bg-white-light/10 rounded-xl p-8 w-full max-w-md border backdrop-blur-2xl border-white-light/10">
        <div className="text-center mb-8">
          
          <h1 className="text-3xl font-bold text-secondary-dark mb-2">Admin Panel</h1>
          <p className="text-white-light">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-primary-light/30 border border-primary-light text-primary-dark px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="usernameOrEmail" className="block text-sm font-medium text-black-light">
              Username or Email
            </label>
            <input
              type="text"
              id="usernameOrEmail"
              name="usernameOrEmail"
              value={formData.usernameOrEmail}
              onChange={handleChange}
              placeholder="Enter username or email"
              required
              disabled={isLoading}
              className="w-full px-3 py-2.5 border border-white-light rounded-lg text-sm focus:outline-none focus:border-secondary-dark disabled:bg-white-light/10 disabled:cursor-not-allowed"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-black-light">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
                disabled={isLoading}
                className="w-full px-3 py-2.5 border border-white-light rounded-lg text-sm focus:outline-none focus:border-secondary-dark disabled:bg-white-light/10 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white-light"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full text-white bg-secondary-dark py-3 rounded-lg text-sm hover:bg-secondary-dark/90 focus:outline-none disabled:opacity-70 cursor-pointer disabled:cursor-not-allowed transition-colors mt-2"
          >
            {isLoading ? <ButtonLoader /> : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
