import { useState, useEffect } from 'react';
import { turfService } from '../services/turfService';
import TurfCard from '../components/TurfCard';

const AllTurfsPage = () => {
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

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
    <div className="bg-[#0b1121] min-h-screen pt-32 pb-20 text-white font-sans selection:bg-green-500/30 overflow-x-hidden relative">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-500/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">Explore All Turfs</h1>
            <p className="text-gray-400 text-lg">Find the perfect ground for your next game.</p>
        </div>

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredTurfs.map((turf) => (
              <TurfCard key={turf.id} turf={turf} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10">
            <h3 className="text-2xl font-bold text-white mb-2">No turfs found</h3>
            <p className="text-gray-400 text-lg">Try adjusting your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllTurfsPage;
