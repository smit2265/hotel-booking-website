import { useNavigate } from 'react-router-dom';
import { FiHome, FiArrowLeft, FiSearch } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="text-center max-w-lg animate-fade-in">
        {/* Floating icon */}
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 rounded-3xl flex items-center justify-center animate-float shadow-glow-blue"
            style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
            <MdHotel className="text-white text-5xl" />
          </div>
        </div>

        {/* 404 */}
        <div className="relative mb-4">
          <p className="text-[120px] font-black leading-none select-none"
            style={{ background: 'linear-gradient(135deg, #e2e8f0, #cbd5e1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="badge-gradient text-sm px-4 py-1.5">Page Not Found</div>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-800 mb-3">Oops! Room not found</h1>
        <p className="text-slate-500 mb-8 max-w-sm mx-auto leading-relaxed">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={() => navigate(-1)} className="btn btn-outline gap-2">
            <FiArrowLeft size={15} /> Go Back
          </button>
          <button onClick={() => navigate('/')} className="btn btn-primary gap-2">
            <FiHome size={15} /> Home
          </button>
          <button onClick={() => navigate('/hotels')} className="btn btn-secondary gap-2">
            <FiSearch size={15} /> Browse Hotels
          </button>
        </div>

        {/* Decorative dots */}
        <div className="flex justify-center gap-2 mt-10">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-2 h-2 rounded-full bg-slate-200"
              style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
