import { Link } from 'react-router-dom';

const TurfCard = ({ turf }) => {
  return (
    <div className="group relative bg-white/10 backdrop-blur-xl rounded-[2rem] border border-white/20 p-4 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)] hover:bg-white/15 overflow-hidden flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none rounded-[2rem]" />
      
      <div className="relative h-56 rounded-[1.5rem] overflow-hidden mb-5">
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent z-10 pointer-events-none" />
        <img 
          src={turf.imageUrl || "https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=1000&auto=format&fit=crop"} 
          alt={turf.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute top-4 right-4 z-20 bg-black/40 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full text-sm font-bold text-green-400 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
          ₹{turf.pricePerHour}/hr
        </div>
      </div>
      
      <div className="flex flex-col flex-grow relative z-10 px-2 pb-2">
        <div className="flex justify-between items-start mb-2">
           <h3 className="text-2xl font-extrabold text-white tracking-tight">{turf.name}</h3>
           <div className="flex items-center bg-white/10 px-2 py-1 rounded-lg backdrop-blur-sm">
             <span className="text-yellow-400 text-sm">⭐ 4.8</span>
           </div>
        </div>
        
        <p className="text-gray-300 text-sm mb-4 flex items-center font-medium">
          <svg className="w-4 h-4 mr-1.5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          {turf.location}
        </p>
        
        <p className="text-gray-400 line-clamp-2 mb-6 flex-grow text-sm leading-relaxed">{turf.description}</p>
        
        <Link 
          to={`/turfs/${turf.id}`} 
          className="w-full text-center bg-gradient-to-r from-green-400 to-emerald-600 hover:from-green-500 hover:to-emerald-700 text-white font-bold py-3.5 rounded-2xl transition-all duration-300 shadow-[0_10px_20px_-10px_rgba(52,211,153,0.5)] group-hover:shadow-[0_15px_25px_-10px_rgba(52,211,153,0.6)]"
        >
          Book Now
        </Link>
      </div>
    </div>
  );
};

export default TurfCard;
