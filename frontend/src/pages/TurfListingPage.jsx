import { useState, useEffect } from 'react';
import { turfService } from '../services/turfService';
import TurfCard from '../components/TurfCard';
import { useAuth } from '../hooks/useAuth';

const TurfListingPage = () => {
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    const fetchTurfs = async () => {
      try {
        const response = await turfService.getAllTurfs();
        setTurfs(response.data || []);
      } catch (error) {
        console.error('Failed to fetch turfs', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTurfs();
  }, []);

  const filteredTurfs = turfs.filter(turf => 
    turf.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    turf.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-[#0b1121] min-h-screen text-white font-sans selection:bg-green-500/30 overflow-x-hidden">
      
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-500/20 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      <div className="relative z-10 pt-32 pb-20 lg:pt-40 lg:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto animate-[fadeIn_1s_ease-out]">
          <div className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-8 backdrop-blur-md">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-sm font-medium text-green-300 tracking-wide uppercase">Turf booking reinvented</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold mb-8 tracking-tighter leading-tight drop-shadow-2xl">
            Find & Book <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-300 to-blue-500">
              Premium Turfs
            </span> Near You
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            Secure bookings, real-time availability, and seamless payments. Experience sports facilities like never before.
          </p>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8 mb-12 text-sm md:text-base font-semibold text-gray-400">
             <div className="flex items-center"><span className="text-xl mr-2">🔒</span> Secure Payments</div>
             <div className="flex items-center"><span className="text-xl mr-2">⚡</span> Instant Booking</div>
             <div className="flex items-center"><span className="text-xl mr-2">🕐</span> 24/7 Support</div>
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
            <a href="#turfs" className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:shadow-[0_0_50px_rgba(16,185,129,0.6)] hover:-translate-y-1">
              Explore Turfs
            </a>
            {!token && (
              <a href="/register" className="w-full sm:w-auto bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 hover:-translate-y-1">
                Get Started
              </a>
            )}
          </div>
        </div>
      </div>

      <div id="turfs" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/10">
        
        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-16 relative group">
          <div className="absolute inset-x-0 -top-px h-px w-full bg-gradient-to-r from-transparent via-green-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute inset-x-0 -bottom-px h-px w-full bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex items-center transition-all group-hover:bg-white/10">
            <svg className="h-6 w-6 text-gray-400 ml-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by turf name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full px-4 py-5 text-white placeholder-gray-400 border-none focus:ring-0 focus:outline-none text-lg bg-transparent"
            />
          </div>
        </div>

        {/* Turf Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-32">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-500"></div>
          </div>
        ) : filteredTurfs.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mb-16">
              {filteredTurfs.slice(0, 6).map((turf) => (
                <TurfCard key={turf.id} turf={turf} />
              ))}
            </div>
            
            {filteredTurfs.length > 6 && (
              <div className="text-center">
                <a href="/turfs" className="inline-block bg-white/5 hover:bg-white/10 border border-white/20 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 backdrop-blur-md hover:-translate-y-1 hover:shadow-lg">
                  Explore More Turfs &rarr;
                </a>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10">
            <h3 className="text-2xl font-bold text-white mb-2">No turfs found</h3>
            <p className="text-gray-400 text-lg">Try adjusting your search criteria.</p>
          </div>
        )}
      </div>

      {/* Features & Why Choose Us Sections */}
      <div className="relative z-10 bg-black/30 border-y border-white/10 py-24">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
               {/* Features */}
               <div>
                  <h2 className="text-3xl font-extrabold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Core Features</h2>
                  <div className="space-y-6">
                     {[
                       { icon: "🛡️", title: "Secure Payments", desc: "Bank-grade encryption for all transactions." },
                       { icon: "🎯", title: "Real-time Slot Booking", desc: "Zero double-bookings with instant locks." },
                       { icon: "✅", title: "Verified Turfs", desc: "Every ground is physically inspected by us." },
                       { icon: "🎧", title: "24/7 Customer Support", desc: "Always here when you need help." }
                     ].map((item, idx) => (
                       <div key={idx} className="flex flex-col bg-white/5 p-6 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                          <div className="text-3xl mb-3">{item.icon}</div>
                          <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                          <p className="text-gray-400">{item.desc}</p>
                       </div>
                     ))}
                  </div>
               </div>

               {/* Why Choose Us */}
               <div>
                  <h2 className="text-3xl font-extrabold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Why Choose Us?</h2>
                  <div className="bg-gradient-to-br from-white/10 to-transparent p-10 rounded-[2rem] border border-white/10 backdrop-blur-md h-full flex flex-col justify-center">
                     <ul className="space-y-8">
                        <li className="flex items-start">
                           <div className="flex-shrink-0 bg-green-500/20 p-3 rounded-full text-green-400 mr-5">🚀</div>
                           <div>
                              <h4 className="text-xl font-bold mb-1">Easy booking</h4>
                              <p className="text-gray-400">3 clicks and your slot is confirmed instantly.</p>
                           </div>
                        </li>
                        <li className="flex items-start">
                           <div className="flex-shrink-0 bg-blue-500/20 p-3 rounded-full text-blue-400 mr-5">💎</div>
                           <div>
                              <h4 className="text-xl font-bold mb-1">Transparent pricing</h4>
                              <p className="text-gray-400">What you see is exactly what you pay.</p>
                           </div>
                        </li>
                        <li className="flex items-start">
                           <div className="flex-shrink-0 bg-purple-500/20 p-3 rounded-full text-purple-400 mr-5">🚫</div>
                           <div>
                              <h4 className="text-xl font-bold mb-1">No hidden charges</h4>
                              <p className="text-gray-400">Zero booking fees. Keep your money.</p>
                           </div>
                        </li>
                     </ul>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 bg-black/80 py-12 border-t border-white/10">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
               <span className="text-2xl font-extrabold text-white">Turf<span className="text-green-400">Book</span></span>
               <p className="text-gray-500 mt-2">© 2026 TurfBook Inc. All rights reserved.</p>
            </div>
            
            <div className="flex space-x-8 mb-6 md:mb-0 text-gray-400">
               <a href="#" className="hover:text-green-400 transition-colors">About</a>
               <a href="#" className="hover:text-green-400 transition-colors">Contact</a>
               <a href="#" className="hover:text-green-400 transition-colors">Terms</a>
            </div>
            
            <div className="flex space-x-6 text-2xl text-gray-400">
               <a href="#" className="hover:text-white transition-colors">𝕏</a>
               <a href="#" className="hover:text-white transition-colors">📸</a>
               <a href="#" className="hover:text-white transition-colors">🌐</a>
            </div>
         </div>
      </footer>
    </div>
  );
};

export default TurfListingPage;
