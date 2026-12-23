import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, token, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      if (user?.role === 'OWNER' || user?.role === 'ADMIN' || user?.role === 'ROLE_OWNER' || user?.role === 'ROLE_ADMIN') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    }
  }, [token, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Step 1: Request login OTP
      const response = await authService.sendLoginOtp({ email, password });
      setPhone(response.data.phone);
      setShowOtp(true);
      setError('');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Step 2: Verify login OTP
      const response = await authService.verifyLoginOtp(phone, otp);
      const { token, role, name, userId } = response.data;
      
      login(token, { role, name, userId, email });
      
      // Redirect based on role
      if (role === 'OWNER' || role === 'ADMIN') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (showOtp) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-[#0b1121] py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden glass transition-all duration-300 hover:shadow-[0_0_40px_rgba(16,185,129,0.15)]">
          <div className="px-8 pt-10 pb-8">
            <h2 className="text-3xl font-extrabold text-center text-white mb-2 tracking-tight">Verify OTP</h2>
            <p className="text-center text-gray-400 mb-8 font-medium">We sent a verification code to your WhatsApp number: <span className="text-green-400 font-bold">{phone}</span></p>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 text-sm flex items-start shadow-inner">
                <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                {error}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-1">Enter 6-Digit OTP</label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-2.5 text-center text-2xl font-bold tracking-[0.75em] rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                  placeholder="000000"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold py-3 px-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition duration-300 hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
              >
                {loading ? 'Verifying...' : 'Verify & Complete'}
              </button>
            </form>
          </div>
          <div className="bg-black/20 border-t border-white/5 px-8 py-5 text-center backdrop-blur-xl">
            <p className="text-sm font-medium text-gray-400">
              Didn't get the code?{' '}
              <button 
                type="button"
                onClick={() => setShowOtp(false)} 
                className="font-bold text-green-400 hover:text-green-300 transition-colors drop-shadow-sm bg-transparent border-none cursor-pointer"
              >
                Go back & retry
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-[#0b1121] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden glass transition-all duration-300 hover:shadow-[0_0_40px_rgba(16,185,129,0.15)]">
        <div className="px-8 pt-10 pb-8">
          <h2 className="text-4xl font-extrabold text-center text-white mb-3 tracking-tight">Welcome Back</h2>
          <p className="text-center text-gray-400 mb-8 font-medium">Sign in to your account</p>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl mb-6 text-sm flex items-start shadow-inner">
              <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                placeholder="••••••••"
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold py-4 px-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition duration-300 hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
            >
              {loading ? 'Sending OTP...' : 'Sign In'}
            </button>
          </form>
        </div>
        <div className="bg-black/20 border-t border-white/5 px-8 py-5 text-center backdrop-blur-xl">
          <p className="text-sm font-medium text-gray-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-green-400 hover:text-green-300 transition-colors drop-shadow-sm">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
