import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiMapPin, FiX, FiChevronDown } from 'react-icons/fi/index.js';
import { hotelService } from '../services/hotelService';
import HotelCard from '../components/HotelCard';
import Navbar from '../components/Navbar';

const indianStatesAndCities = {
  "Andhra Pradesh": ["Visakhapatnam","Vijayawada","Guntur","Tirupati","Nellore","Kakinada","Rajahmundry","Kadapa","Kurnool","Anantapur","Eluru","Ongole","Nandyal","Machilipatnam","Adoni","Tenali","Chittoor","Hindupur","Bhimavaram","Srikakulam","Vizianagaram","Proddatur","Rajam","Narasaraopet","Gudivada","Tadipatri","Chilakaluripet","Guntakal","Dharmavaram","Madanapalle"],
  "Arunachal Pradesh": ["Itanagar","Naharlagun","Pasighat","Tawang","Bomdila","Ziro","Along","Tezu","Roing","Changlang","Khonsa","Yingkiong","Daporijo","Anini","Hawai"],
  "Assam": ["Guwahati","Silchar","Dibrugarh","Jorhat","Tezpur","Tinsukia","Nagaon","Bongaigaon","Dhubri","Diphu","Goalpara","Karimganj","Sivasagar","Golaghat","Lakhimpur","Barpeta","Mangaldoi","Nalbari","Hailakandi","Kokrajhar"],
  "Bihar": ["Patna","Gaya","Bhagalpur","Muzaffarpur","Darbhanga","Purnia","Arrah","Begusarai","Katihar","Munger","Chhapra","Bettiah","Saharsa","Sasaram","Hajipur","Dehri","Siwan","Motihari","Nawada","Bagaha","Buxar","Kishanganj","Sitamarhi","Jahanabad","Aurangabad","Jehanabad","Madhubani","Supaul","Lakhisarai","Sheikhpura"],
  "Chhattisgarh": ["Raipur","Bhilai","Bilaspur","Durg","Korba","Jagdalpur","Rajnandgaon","Raigarh","Ambikapur","Mahasamund","Dhamtari","Chirmiri","Bhatapara","Kanker","Kondagaon","Janjgir","Sakti","Mungeli","Balod","Gariaband"],
  "Goa": ["Panaji","Margao","Vasco da Gama","Ponda","Mapusa","Calangute","Baga","Anjuna","Candolim","Colva","Benaulim","Vagator","Arambol","Morjim","Pernem","Bicholim","Sanquelim","Valpoi","Quepem","Canacona","Sanguem","Curchorem"],
  "Gujarat": ["Ahmedabad","Surat","Vadodara","Rajkot","Gandhinagar","Jamnagar","Bhavnagar","Junagadh","Anand","Navsari","Morbi","Nadiad","Surendranagar","Bharuch","Mehsana","Bhuj","Porbandar","Palanpur","Valsad","Amreli","Botad","Dahod","Patan","Godhra","Veraval","Dwarka","Somnath","Saputara","Diu","Damaon"],
  "Haryana": ["Gurgaon","Faridabad","Panipat","Karnal","Rohtak","Hisar","Ambala","Yamunanagar","Sonipat","Panchkula","Bhiwani","Sirsa","Bahadurgarh","Jind","Thanesar","Kaithal","Rewari","Palwal","Narnaul","Fatehabad","Nuh","Mahendragarh","Charkhi Dadri","Hansi","Tohana"],
  "Himachal Pradesh": ["Shimla","Manali","Dharamshala","Kullu","Mandi","Dalhousie","Kasauli","Solan","Nahan","Hamirpur","Una","Bilaspur","Chamba","Keylong","Reckong Peo","Rampur","Palampur","Sundernagar","Baddi","Nalagarh","Spiti","Kinnaur","Kangra","Nurpur","Jogindernagar"],
  "Jharkhand": ["Ranchi","Jamshedpur","Dhanbad","Bokaro","Hazaribagh","Deoghar","Giridih","Ramgarh","Phusro","Medininagar","Chirkunda","Chaibasa","Dumka","Pakur","Godda","Sahibganj","Lohardaga","Gumla","Simdega","Khunti","Seraikela","Jamtara","Koderma","Chatra","Latehar"],
  "Karnataka": ["Bangalore","Mysore","Mangalore","Hubli","Belgaum","Udupi","Manipal","Dharwad","Tumkur","Bidar","Gulbarga","Davanagere","Bellary","Shimoga","Raichur","Bijapur","Hassan","Hospet","Gadag","Bagalkot","Chitradurga","Kolar","Mandya","Chikmagalur","Kodagu","Coorg","Hampi","Badami","Pattadakal","Aihole"],
  "Kerala": ["Thiruvananthapuram","Kochi","Kozhikode","Thrissur","Kollam","Alappuzha","Wayanad","Palakkad","Kannur","Kasaragod","Kottayam","Idukki","Malappuram","Pathanamthitta","Ernakulam","Munnar","Thekkady","Varkala","Kovalam","Bekal","Guruvayur","Thrissur","Irinjalakuda","Thalassery","Manjeri"],
  "Madhya Pradesh": ["Bhopal","Indore","Jabalpur","Gwalior","Ujjain","Rewa","Sagar","Satna","Dewas","Murwara","Chhindwara","Ratlam","Singrauli","Burhanpur","Khandwa","Bhind","Morena","Guna","Shivpuri","Vidisha","Chhatarpur","Damoh","Mandsaur","Khargone","Neemuch","Pithampur","Hoshangabad","Itarsi","Sehore","Betul"],
  "Maharashtra": ["Mumbai","Pune","Nagpur","Nashik","Aurangabad","Thane","Kolhapur","Solapur","Amravati","Nanded","Sangli","Malegaon","Jalgaon","Akola","Latur","Dhule","Ahmednagar","Chandrapur","Parbhani","Ichalkaranji","Jalna","Ambarnath","Bhiwandi","Shirdi","Lonavala","Mahabaleshwar","Alibaug","Matheran","Ratnagiri","Sindhudurg","Satara","Osmanabad","Beed","Hingoli","Washim","Buldhana","Yavatmal","Wardha","Gondia","Bhandara","Gadchiroli"],
  "Manipur": ["Imphal","Bishnupur","Churachandpur","Thoubal","Kakching","Senapati","Tamenglong","Chandel","Ukhrul","Jiribam","Moreh","Kangpokpi"],
  "Meghalaya": ["Shillong","Tura","Cherrapunji","Jowai","Nongstoin","Williamnagar","Baghmara","Resubelpara","Mawsynram","Dawki","Mawlynnong"],
  "Mizoram": ["Aizawl","Lunglei","Champhai","Serchhip","Kolasib","Saiha","Lawngtlai","Mamit","Hnahthial","Khawzawl","Saitual"],
  "Nagaland": ["Kohima","Dimapur","Mokokchung","Tuensang","Wokha","Zunheboto","Phek","Mon","Longleng","Kiphire","Peren"],
  "Odisha": ["Bhubaneswar","Cuttack","Rourkela","Berhampur","Puri","Sambalpur","Balasore","Baripada","Bhadrak","Jharsuguda","Jeypore","Bargarh","Rayagada","Koraput","Kendujhar","Phulbani","Bolangir","Dhenkanal","Angul","Paradip","Konark","Chilika","Bhitarkanika","Kendrapara","Jagatsinghpur"],
  "Punjab": ["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Pathankot","Hoshiarpur","Moga","Firozpur","Batala","Mohali","Gurdaspur","Abohar","Malerkotla","Khanna","Phagwara","Muktsar","Barnala","Rajpura","Sangrur","Kapurthala","Fatehgarh Sahib","Nawanshahr","Tarn Taran","Rupnagar"],
  "Rajasthan": ["Jaipur","Jodhpur","Udaipur","Kota","Bikaner","Ajmer","Jaisalmer","Alwar","Bharatpur","Sikar","Pali","Sri Ganganagar","Tonk","Barmer","Jhunjhunu","Churu","Sawai Madhopur","Nagaur","Bhilwara","Banswara","Dungarpur","Baran","Jhalawar","Dausa","Dholpur","Karauli","Rajsamand","Chittorgarh","Bundi","Hanumangarh","Pushkar","Mount Abu","Ranthambore"],
  "Sikkim": ["Gangtok","Namchi","Gyalshing","Mangan","Ravangla","Pelling","Lachung","Lachen","Yuksom","Jorethang","Singtam","Rangpo"],
  "Tamil Nadu": ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Vellore","Ooty","Tirunelveli","Erode","Tiruppur","Thoothukudi","Dindigul","Thanjavur","Ranipet","Sivakasi","Karur","Udhagamandalam","Hosur","Nagercoil","Kanchipuram","Kumbakonam","Cuddalore","Villupuram","Pudukkottai","Ramanathapuram","Virudhunagar","Namakkal","Perambalur","Ariyalur","Krishnagiri","Dharmapuri","Tiruvannamalai","Mahabalipuram","Kodaikanal","Yercaud"],
  "Telangana": ["Hyderabad","Warangal","Karimnagar","Khammam","Nizamabad","Ramagundam","Mahbubnagar","Nalgonda","Adilabad","Suryapet","Miryalaguda","Siddipet","Jagtial","Mancherial","Nirmal","Kamareddy","Sangareddy","Medak","Vikarabad","Wanaparthy","Nagarkurnool","Narayanpet","Jogulamba","Bhongir","Jangaon"],
  "Tripura": ["Agartala","Udaipur","Dharmanagar","Kailashahar","Belonia","Khowai","Ambassa","Sabroom","Sonamura","Melaghar","Bishalgarh","Teliamura"],
  "Uttar Pradesh": ["Lucknow","Kanpur","Varanasi","Agra","Allahabad","Meerut","Noida","Mathura","Ayodhya","Ghaziabad","Bareilly","Aligarh","Moradabad","Saharanpur","Gorakhpur","Firozabad","Jhansi","Muzaffarnagar","Mathura","Rampur","Shahjahanpur","Farrukhabad","Mau","Hapur","Etawah","Mirzapur","Bulandshahr","Sambhal","Amroha","Hardoi","Fatehpur","Raebareli","Orai","Sitapur","Bahraich","Modinagar","Unnao","Jaunpur","Lakhimpur","Hathras","Banda","Pilibhit","Barabanki","Khurja","Gonda","Mainpuri","Lalitpur","Etah","Deoria","Basti"],
  "Uttarakhand": ["Dehradun","Haridwar","Rishikesh","Nainital","Mussoorie","Haldwani","Roorkee","Rudrapur","Kashipur","Kotdwar","Ramnagar","Pithoragarh","Almora","Bageshwar","Chamoli","Uttarkashi","Tehri","Pauri","Lansdowne","Auli","Chopta","Kedarnath","Badrinath","Gangotri","Yamunotri"],
  "West Bengal": ["Kolkata","Howrah","Durgapur","Siliguri","Darjeeling","Asansol","Bardhaman","Malda","Baharampur","Habra","Kharagpur","Shantipur","Dankuni","Dhulian","Ranaghat","Haldia","Raiganj","Krishnanagar","Nabadwip","Medinipur","Jalpaiguri","Balurghat","Basirhat","Bankura","Purulia","Cooch Behar","Alipurduar","Kalimpong","Kurseong","Mirik"],
  "Delhi": ["New Delhi","Old Delhi","Dwarka","Rohini","Connaught Place","Karol Bagh","Lajpat Nagar","Saket","Janakpuri","Pitampura","Shahdara","Preet Vihar","Mayur Vihar","Vasant Kunj","Nehru Place","Hauz Khas","Greater Kailash","Punjabi Bagh","Paschim Vihar","Uttam Nagar"],
  "Jammu and Kashmir": ["Srinagar","Jammu","Gulmarg","Pahalgam","Leh","Baramulla","Anantnag","Sopore","Kathua","Udhampur","Rajouri","Poonch","Doda","Kishtwar","Ramban","Reasi","Samba","Pulwama","Shopian","Kulgam","Bandipora","Ganderbal","Budgam","Kupwara","Gurez"],
  "Ladakh": ["Leh","Kargil","Nubra Valley","Pangong","Zanskar","Diskit","Padum","Dras","Sankoo","Turtuk","Hanle","Nyoma"],
  "Puducherry": ["Pondicherry","Karaikal","Mahe","Yanam","Auroville","Villianur","Ariyankuppam","Nettapakkam"],
  "Chandigarh": ["Chandigarh","Mohali","Panchkula","Manimajra","Zirakpur","Kharar","Derabassi"],
  "Andaman and Nicobar Islands": ["Port Blair","Havelock Island","Neil Island","Diglipur","Mayabunder","Rangat","Car Nicobar","Campbell Bay","Wandoor","Baratang"],
  "Dadra and Nagar Haveli": ["Silvassa","Amli","Khanvel","Naroli","Dadra"],
  "Daman and Diu": ["Daman","Diu","Moti Daman","Nani Daman"],
  "Lakshadweep": ["Kavaratti","Agatti","Minicoy","Andrott","Kalpeni"],
};

const ALL_CITIES = [...new Set(Object.values(indianStatesAndCities).flat())].sort();

const HotelsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    state: searchParams.get('state') || '',
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    rating: searchParams.get('rating') || ''
  });
  const [sortBy, setSortBy] = useState('');
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  useEffect(() => { fetchHotels(); }, [searchParams]);

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const params = {};
      searchParams.forEach((value, key) => { if (value) params[key] = value; });
      const response = await hotelService.getHotels(params);
      setHotels(response.hotels);
      setPagination({ page: response.currentPage, totalPages: response.totalPages, total: response.total });
    } catch (err) {
      console.error('Error fetching hotels:', err);
    } finally { setLoading(false); }
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({ search: '', state: '', location: '', minPrice: '', maxPrice: '', rating: '' });
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage);
    setSearchParams(params);
  };

  const sorted = [...hotels].sort((a, b) => {
    if (sortBy === 'price_asc') return a.pricePerNight - b.pricePerNight;
    if (sortBy === 'price_desc') return b.pricePerNight - a.pricePerNight;
    if (sortBy === 'rating_desc') return (b.rating || 0) - (a.rating || 0);
    return 0;
  });

  const hasFilters = filters.search || filters.location || filters.minPrice || filters.maxPrice || filters.rating;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Header */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-600 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl font-bold text-white mb-2">Find Your Perfect Hotel</h1>
          <p className="text-primary-200 mb-6">Discover amazing stays across India</p>

          {/* Search bar */}
          <div className="bg-white rounded-2xl p-3 flex flex-col sm:flex-row gap-2 max-w-3xl shadow-modal mb-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input className="input pl-11 border-0 bg-slate-50 focus:bg-white" placeholder="Search hotel name..."
                value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && applyFilters()} />
            </div>
            <div className="relative flex-1">
              <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
              <select
                className="input pl-11 pr-8 border-0 bg-slate-50 focus:bg-white appearance-none w-full"
                value={filters.state || ''}
                onChange={e => setFilters({ ...filters, state: e.target.value, location: '' })}>
                <option value="">All States</option>
                {Object.keys(indianStatesAndCities).sort().map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="relative flex-1">
              <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
              <select
                className="input pl-11 pr-8 border-0 bg-slate-50 focus:bg-white appearance-none w-full"
                value={filters.location}
                disabled={!filters.state}
                onChange={e => setFilters({ ...filters, location: e.target.value })}>
                <option value="">{filters.state ? 'All Cities' : 'Select State First'}</option>
                {filters.state && (indianStatesAndCities[filters.state] || []).sort().map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button onClick={applyFilters} className="btn btn-primary px-8">Search</button>
          </div>

          {/* Filters + Sort row */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-3 flex flex-wrap items-end gap-3 max-w-3xl shadow-md">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Min Price (₹)</label>
              <input type="number" className="input py-1.5 text-sm w-28" placeholder="0"
                value={filters.minPrice} onChange={e => setFilters({ ...filters, minPrice: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Max Price (₹)</label>
              <input type="number" className="input py-1.5 text-sm w-28" placeholder="Any"
                value={filters.maxPrice} onChange={e => setFilters({ ...filters, maxPrice: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Min Rating</label>
              <select className="input py-1.5 text-sm w-32" value={filters.rating} onChange={e => setFilters({ ...filters, rating: e.target.value })}>
                <option value="">Any Rating</option>
                <option value="3">3+ Stars</option>
                <option value="4">4+ Stars</option>
                <option value="5">5 Stars</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Sort By</label>
              <select className="input py-1.5 text-sm w-40" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="">Default</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Top Rated</option>
              </select>
            </div>
            <button onClick={applyFilters} className="btn btn-primary py-1.5 px-5 text-sm">Apply</button>
            <button onClick={clearFilters} className="btn btn-secondary py-1.5 px-5 text-sm">Reset</button>
          </div>
        </div>
      </div>

      {/* Trust bar */}
      <div className="bg-white border-b border-slate-100 overflow-hidden py-2.5">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(2)].map((_, ri) => (
            <div key={ri} className="flex items-center gap-8 px-8">
              {['500+ Hotels', '50,000+ Happy Guests', 'Best Price Guarantee', 'Instant Confirmation', '24/7 Support', 'Free Cancellation'].map((t, i) => (
                <span key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />{t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Count + clear */}
        <div className="flex items-center gap-3 mb-6">
          <p className="text-slate-600 text-sm font-medium">
            {loading ? 'Loading...' : `${pagination.total} hotels found`}
          </p>
          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-medium">
              <FiX size={13} /> Clear filters
            </button>
          )}
        </div>

        {/* Active filter chips */}
        {hasFilters && (
          <div className="flex flex-wrap gap-2 mb-5">
            {filters.location && (
              <span className="badge badge-blue gap-1.5">
                <FiMapPin size={11} /> {filters.location}
                <button onClick={() => { setFilters(f => ({ ...f, location: '' })); }} className="ml-1 hover:text-blue-900"><FiX size={11} /></button>
              </span>
            )}
            {filters.search && (
              <span className="badge badge-blue gap-1.5">
                <FiSearch size={11} /> {filters.search}
                <button onClick={() => { setFilters(f => ({ ...f, search: '' })); }} className="ml-1 hover:text-blue-900"><FiX size={11} /></button>
              </span>
            )}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-80 shimmer rounded-2xl" />)}
          </div>
        ) : sorted.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
              {sorted.map(hotel => <HotelCard key={hotel._id} hotel={hotel} />)}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 mt-10">
                <button onClick={() => handlePageChange(pagination.page - 1)} disabled={pagination.page === 1}
                  className="btn btn-outline disabled:opacity-40">Previous</button>
                <span className="px-4 py-2 bg-white rounded-xl border border-slate-200 text-sm font-medium text-slate-700">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button onClick={() => handlePageChange(pagination.page + 1)} disabled={pagination.page === pagination.totalPages}
                  className="btn btn-outline disabled:opacity-40">Next</button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 card">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FiSearch className="text-slate-400 text-2xl" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">No hotels found</h3>
            <p className="text-slate-500 mb-6">Try changing your search or filters</p>
            <button onClick={clearFilters} className="btn btn-primary">Clear Filters</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelsPage;
