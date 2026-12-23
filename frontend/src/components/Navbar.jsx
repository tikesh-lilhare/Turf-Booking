import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const userRole = user?.role?.replace('ROLE_', '');

  return (
    <nav className="fixed w-full z-50 transition-all duration-300 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center">
            <Link to="/" className="text-3xl font-extrabold tracking-tighter text-white hover:text-green-300 transition-colors duration-300 drop-shadow-md">
              Turf<span className="text-green-400">Book</span>
            </Link>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/turfs" className="text-white/90 hover:text-white px-3 py-2 rounded-xl font-semibold transition-all duration-300 hover:bg-white/10">
              Explore
            </Link>
            
            {token ? (
              <>
                {userRole === 'CUSTOMER' && (
                  <Link to="/my-bookings" className="text-white/90 hover:text-white px-3 py-2 rounded-xl font-semibold transition-all duration-300 hover:bg-white/10">
                    My Bookings
                  </Link>
                )}
                
                {(userRole === 'OWNER' || userRole === 'ADMIN') && (
                  <Link to="/dashboard" className="text-white/90 hover:text-white px-3 py-2 rounded-xl font-semibold transition-all duration-300 hover:bg-white/10">
                    Dashboard
                  </Link>
                )}
                
                <button 
                  onClick={handleLogout}
                  className="bg-white/10 hover:bg-white/20 border border-white/30 text-white px-6 py-2.5 rounded-full font-bold transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] hover:scale-105"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-white/90 hover:text-white px-3 py-2 rounded-xl font-semibold transition-all duration-300 hover:bg-white/10">
                  Login
                </Link>
                <Link to="/register" className="bg-gradient-to-r from-green-400 to-emerald-600 hover:from-green-500 hover:to-emerald-700 text-white px-6 py-2.5 rounded-full font-bold transition-all duration-300 shadow-[0_0_20px_rgba(52,211,153,0.4)] hover:shadow-[0_0_30px_rgba(52,211,153,0.6)] hover:-translate-y-0.5">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
