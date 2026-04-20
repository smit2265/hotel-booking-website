import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FiPlus, FiX, FiUpload, FiMapPin, FiClock, FiMail, FiHome, FiCheck } from 'react-icons/fi/index.js';
import { hotelService } from '../../services/hotelService';
import adminService from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';

const indianStatesAndCities = {
  "Andhra Pradesh": ["Visakhapatnam","Vijayawada","Guntur","Tirupati","Nellore","Kakinada","Rajahmundry","Kadapa","Kurnool","Anantapur","Eluru","Ongole","Nandyal","Machilipatnam","Adoni","Tenali","Chittoor","Hindupur","Bhimavaram","Srikakulam","Vizianagaram","Proddatur","Rajam","Narasaraopet","Gudivada","Tadipatri","Chilakaluripet","Guntakal","Dharmavaram","Madanapalle"],
  "Arunachal Pradesh": ["Itanagar","Naharlagun","Pasighat","Tawang","Bomdila","Ziro","Along","Tezu","Roing","Changlang","Khonsa","Yingkiong","Daporijo","Anini","Hawai"],
  "Assam": ["Guwahati","Silchar","Dibrugarh","Jorhat","Tezpur","Tinsukia","Nagaon","Bongaigaon","Dhubri","Diphu","Goalpara","Karimganj","Sivasagar","Golaghat","Lakhimpur","Barpeta","Mangaldoi","Nalbari","Hailakandi","Kokrajhar"],
  "Bihar": ["Patna","Gaya","Bhagalpur","Muzaffarpur","Darbhanga","Purnia","Arrah","Begusarai","Katihar","Munger","Chhapra","Bettiah","Saharsa","Sasaram","Hajipur","Dehri","Siwan","Motihari","Nawada","Bagaha","Buxar","Kishanganj","Sitamarhi","Jahanabad","Aurangabad","Madhubani","Supaul","Lakhisarai","Sheikhpura"],
  "Chhattisgarh": ["Raipur","Bhilai","Bilaspur","Durg","Korba","Jagdalpur","Rajnandgaon","Raigarh","Ambikapur","Mahasamund","Dhamtari","Chirmiri","Bhatapara","Kanker","Kondagaon","Janjgir","Sakti","Mungeli","Balod","Gariaband"],
  "Goa": ["Panaji","Margao","Vasco da Gama","Ponda","Mapusa","Calangute","Baga","Anjuna","Candolim","Colva","Benaulim","Vagator","Arambol","Morjim","Pernem","Bicholim","Sanquelim","Valpoi","Quepem","Canacona","Sanguem","Curchorem"],
  "Gujarat": ["Ahmedabad","Surat","Vadodara","Rajkot","Gandhinagar","Jamnagar","Bhavnagar","Junagadh","Anand","Navsari","Morbi","Nadiad","Surendranagar","Bharuch","Mehsana","Bhuj","Porbandar","Palanpur","Valsad","Amreli","Botad","Dahod","Patan","Godhra","Veraval","Dwarka","Somnath","Saputara","Diu"],
  "Haryana": ["Gurgaon","Faridabad","Panipat","Karnal","Rohtak","Hisar","Ambala","Yamunanagar","Sonipat","Panchkula","Bhiwani","Sirsa","Bahadurgarh","Jind","Thanesar","Kaithal","Rewari","Palwal","Narnaul","Fatehabad","Nuh","Mahendragarh","Charkhi Dadri","Hansi","Tohana"],
  "Himachal Pradesh": ["Shimla","Manali","Dharamshala","Kullu","Mandi","Dalhousie","Kasauli","Solan","Nahan","Hamirpur","Una","Bilaspur","Chamba","Keylong","Reckong Peo","Rampur","Palampur","Sundernagar","Baddi","Nalagarh","Spiti","Kinnaur","Kangra","Nurpur","Jogindernagar"],
  "Jharkhand": ["Ranchi","Jamshedpur","Dhanbad","Bokaro","Hazaribagh","Deoghar","Giridih","Ramgarh","Phusro","Medininagar","Chirkunda","Chaibasa","Dumka","Pakur","Godda","Sahibganj","Lohardaga","Gumla","Simdega","Khunti","Seraikela","Jamtara","Koderma","Chatra","Latehar"],
  "Karnataka": ["Bangalore","Mysore","Mangalore","Hubli","Belgaum","Udupi","Manipal","Dharwad","Tumkur","Bidar","Gulbarga","Davanagere","Bellary","Shimoga","Raichur","Bijapur","Hassan","Hospet","Gadag","Bagalkot","Chitradurga","Kolar","Mandya","Chikmagalur","Kodagu","Coorg","Hampi","Badami","Pattadakal","Aihole"],
  "Kerala": ["Thiruvananthapuram","Kochi","Kozhikode","Thrissur","Kollam","Alappuzha","Wayanad","Palakkad","Kannur","Kasaragod","Kottayam","Idukki","Malappuram","Pathanamthitta","Ernakulam","Munnar","Thekkady","Varkala","Kovalam","Bekal","Guruvayur","Irinjalakuda","Thalassery","Manjeri"],
  "Madhya Pradesh": ["Bhopal","Indore","Jabalpur","Gwalior","Ujjain","Rewa","Sagar","Satna","Dewas","Murwara","Chhindwara","Ratlam","Singrauli","Burhanpur","Khandwa","Bhind","Morena","Guna","Shivpuri","Vidisha","Chhatarpur","Damoh","Mandsaur","Khargone","Neemuch","Pithampur","Hoshangabad","Itarsi","Sehore","Betul"],
  "Maharashtra": ["Mumbai","Pune","Nagpur","Nashik","Aurangabad","Thane","Kolhapur","Solapur","Amravati","Nanded","Sangli","Malegaon","Jalgaon","Akola","Latur","Dhule","Ahmednagar","Chandrapur","Parbhani","Ichalkaranji","Jalna","Ambarnath","Bhiwandi","Shirdi","Lonavala","Mahabaleshwar","Alibaug","Matheran","Ratnagiri","Sindhudurg","Satara","Osmanabad","Beed","Hingoli","Washim","Buldhana","Yavatmal","Wardha","Gondia","Bhandara","Gadchiroli"],
  "Manipur": ["Imphal","Bishnupur","Churachandpur","Thoubal","Kakching","Senapati","Tamenglong","Chandel","Ukhrul","Jiribam","Moreh","Kangpokpi"],
  "Meghalaya": ["Shillong","Tura","Cherrapunji","Jowai","Nongstoin","Williamnagar","Baghmara","Resubelpara","Mawsynram","Dawki","Mawlynnong"],
  "Mizoram": ["Aizawl","Lunglei","Champhai","Serchhip","Kolasib","Saiha","Lawngtlai","Mamit","Hnahthial","Khawzawl","Saitual"],
  "Nagaland": ["Kohima","Dimapur","Mokokchung","Tuensang","Wokha","Zunheboto","Phek","Mon","Longleng","Kiphire","Peren"],
  "Odisha": ["Bhubaneswar","Cuttack","Rourkela","Berhampur","Puri","Sambalpur","Balasore","Baripada","Bhadrak","Jharsuguda","Jeypore","Bargarh","Rayagada","Koraput","Kendujhar","Phulbani","Bolangir","Dhenkanal","Angul","Paradip","Konark","Kendrapara","Jagatsinghpur"],
  "Punjab": ["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Pathankot","Hoshiarpur","Moga","Firozpur","Batala","Mohali","Gurdaspur","Abohar","Malerkotla","Khanna","Phagwara","Muktsar","Barnala","Rajpura","Sangrur","Kapurthala","Fatehgarh Sahib","Nawanshahr","Tarn Taran","Rupnagar"],
  "Rajasthan": ["Jaipur","Jodhpur","Udaipur","Kota","Bikaner","Ajmer","Jaisalmer","Alwar","Bharatpur","Sikar","Pali","Sri Ganganagar","Tonk","Barmer","Jhunjhunu","Churu","Sawai Madhopur","Nagaur","Bhilwara","Banswara","Dungarpur","Baran","Jhalawar","Dausa","Dholpur","Karauli","Rajsamand","Chittorgarh","Bundi","Hanumangarh","Pushkar","Mount Abu","Ranthambore"],
  "Sikkim": ["Gangtok","Namchi","Gyalshing","Mangan","Ravangla","Pelling","Lachung","Lachen","Yuksom","Jorethang","Singtam","Rangpo"],
  "Tamil Nadu": ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Vellore","Ooty","Tirunelveli","Erode","Tiruppur","Thoothukudi","Dindigul","Thanjavur","Ranipet","Sivakasi","Karur","Udhagamandalam","Hosur","Nagercoil","Kanchipuram","Kumbakonam","Cuddalore","Villupuram","Pudukkottai","Ramanathapuram","Virudhunagar","Namakkal","Perambalur","Ariyalur","Krishnagiri","Dharmapuri","Tiruvannamalai","Mahabalipuram","Kodaikanal","Yercaud"],
  "Telangana": ["Hyderabad","Warangal","Karimnagar","Khammam","Nizamabad","Ramagundam","Mahbubnagar","Nalgonda","Adilabad","Suryapet","Miryalaguda","Siddipet","Jagtial","Mancherial","Nirmal","Kamareddy","Sangareddy","Medak","Vikarabad","Wanaparthy","Nagarkurnool","Narayanpet","Bhongir","Jangaon"],
  "Tripura": ["Agartala","Udaipur","Dharmanagar","Kailashahar","Belonia","Khowai","Ambassa","Sabroom","Sonamura","Melaghar","Bishalgarh","Teliamura"],
  "Uttar Pradesh": ["Lucknow","Kanpur","Varanasi","Agra","Allahabad","Meerut","Noida","Mathura","Ayodhya","Ghaziabad","Bareilly","Aligarh","Moradabad","Saharanpur","Gorakhpur","Firozabad","Jhansi","Muzaffarnagar","Rampur","Shahjahanpur","Farrukhabad","Mau","Hapur","Etawah","Mirzapur","Bulandshahr","Sambhal","Amroha","Hardoi","Fatehpur","Raebareli","Orai","Sitapur","Bahraich","Unnao","Jaunpur","Lakhimpur","Hathras","Banda","Pilibhit","Barabanki","Gonda","Mainpuri","Lalitpur","Etah","Deoria","Basti"],
  "Uttarakhand": ["Dehradun","Haridwar","Rishikesh","Nainital","Mussoorie","Haldwani","Roorkee","Rudrapur","Kashipur","Kotdwar","Ramnagar","Pithoragarh","Almora","Bageshwar","Chamoli","Uttarkashi","Tehri","Pauri","Lansdowne","Auli","Chopta","Kedarnath","Badrinath","Gangotri","Yamunotri"],
  "West Bengal": ["Kolkata","Howrah","Durgapur","Siliguri","Darjeeling","Asansol","Bardhaman","Malda","Baharampur","Habra","Kharagpur","Shantipur","Dankuni","Ranaghat","Haldia","Raiganj","Krishnanagar","Nabadwip","Medinipur","Jalpaiguri","Balurghat","Basirhat","Bankura","Purulia","Cooch Behar","Alipurduar","Kalimpong","Kurseong","Mirik"],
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

const states = [...new Set(Object.keys(indianStatesAndCities))].sort();

const availableAmenities = [
  'Free WiFi','Breakfast','Free Parking','Air Conditioning',
  'Swimming Pool','Gym','Spa','Restaurant','Room Service',
  'Pet Friendly','Beach Access','Airport Shuttle','Bar','Laundry',
  'Conference Room','Kids Play Area','24/7 Front Desk',
];

const AddHotel = () => {
  const navigate = useNavigate();
  const { hotelId } = useParams();
  const isEditMode = Boolean(hotelId);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [loading, setLoading] = useState(false);
  const [fetchingHotel, setFetchingHotel] = useState(isEditMode);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [partners, setPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState('');
  const [mapLink, setMapLink] = useState('');
  const [customAmenity, setCustomAmenity] = useState('');
  const [formData, setFormData] = useState({
    name: '', description: '', location: '', address: '',
    email: isAdmin ? '' : user?.email || '',
    images: [], amenities: [],
    checkInTime: '14:00', checkOutTime: '11:00',
  });

  useEffect(() => {
    if (isEditMode) fetchHotelData();
    if (isAdmin) fetchPartners();
  }, [hotelId]);

  useEffect(() => {
    if (isAdmin && selectedPartner) {
      const partner = partners.find(p => p._id === selectedPartner);
      if (partner?.email) setFormData(prev => ({ ...prev, email: partner.email }));
    }
  }, [selectedPartner, partners]);

  const fetchPartners = async () => {
    try { const r = await adminService.getPartners(); setPartners(r.partners || []); } catch {}
  };

  const fetchHotelData = async () => {
    try {
      let hotel;
      if (isAdmin) {
        const r = await adminService.getAllHotels();
        hotel = (r.hotels || []).find(h => h._id === hotelId);
      } else {
        const r = await hotelService.getPartnerHotels();
        hotel = (r.hotels || []).find(h => h._id === hotelId);
      }
      if (hotel) {
        let foundState = hotel.state || '';
        let foundCity = hotel.city || '';
        if (!foundState || !foundCity) {
          const loc = hotel.location || '';
          for (const [state, cities] of Object.entries(indianStatesAndCities)) {
            const match = cities.find(c => c.toLowerCase() === loc.toLowerCase().trim() || loc.toLowerCase().includes(c.toLowerCase()));
            if (match) { foundState = state; foundCity = match; break; }
          }
        }
        setSelectedState(foundState);
        setSelectedCity(foundCity);
        setMapLink(hotel.mapLink || '');
        if (isAdmin && hotel.ownerId) {
          setSelectedPartner(typeof hotel.ownerId === 'object' ? hotel.ownerId._id : hotel.ownerId);
        }
        setFormData({
          name: hotel.name || '', description: hotel.description || '',
          location: hotel.location || '', address: hotel.address || '',
          email: hotel.email || '',
          images: (hotel.images || []).map(img => {
            if (!img) return '';
            if (img.startsWith('http') || img.startsWith('blob:')) return img;
            return img.startsWith('/') ? img : '/' + img;
          }).filter(Boolean),
          amenities: hotel.amenities || [],
          checkInTime: hotel.checkInTime || '14:00',
          checkOutTime: hotel.checkOutTime || '11:00',
        });
      }
    } catch { alert('Failed to load hotel data'); navigate(isAdmin ? '/admin/hotels' : '/partner/hotels'); }
    finally { setFetchingHotel(false); }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const newImages = files.map(file => ({ file, preview: URL.createObjectURL(file) }));
    setFormData(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
  };

  const removeImage = (index) => {
    const img = formData.images[index];
    if (img?.preview) URL.revokeObjectURL(img.preview);
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const toggleAmenity = (a) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(a) ? prev.amenities.filter(x => x !== a) : [...prev.amenities, a]
    }));
  };

  const addCustomAmenity = () => {
    const amenity = customAmenity.trim();
    if (amenity && !formData.amenities.includes(amenity)) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity]
      }));
      setCustomAmenity('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedState || !selectedCity) {
      alert('Please select a state and city.');
      return;
    }
    setLoading(true);
    try {
      const files = formData.images.filter(img => img?.file).map(img => img.file);
      const urlImages = formData.images.filter(img => typeof img === 'string' && img.trim());
      const hotelData = {
        ...formData,
        city: selectedCity,
        state: selectedState,
        location: `${selectedCity}, ${selectedState}, India`,
        address: formData.address || `${selectedCity}, ${selectedState}, India`,
        images: urlImages,
        mapLink,
      };
      if (isAdmin && selectedPartner) hotelData.ownerId = selectedPartner;
      else delete hotelData.ownerId;
      if (isEditMode) await hotelService.updateHotel(hotelId, hotelData, files);
      else await hotelService.createHotel(hotelData, files);
      navigate(isAdmin ? '/admin/hotels' : '/partner/hotels');
    } catch (err) {
      alert(err.response?.data?.message || err.message || `Failed to ${isEditMode ? 'update' : 'create'} hotel`);
    } finally { setLoading(false); }
  };

  if (fetchingHotel) return (
    <div className="flex items-center justify-center min-h-64">
      <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">{isEditMode ? 'Edit Hotel' : 'Add New Hotel'}</h2>
          <p className="page-subtitle">{isEditMode ? 'Update your hotel details below' : 'Fill in the details to list your hotel'}</p>
        </div>
        <button onClick={() => navigate(isAdmin ? '/admin/hotels' : '/partner/hotels')}
          className="btn btn-secondary gap-2"><FiX size={15} /> Cancel</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Basic Info */}
        <div className="card p-6 space-y-4">
          <h3 className="section-header">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={isAdmin ? '' : 'md:col-span-2'}>
              <label className="label">Hotel Name *</label>
              <input type="text" className="input" placeholder="Enter hotel name"
                value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            {isAdmin && (
              <div>
                <label className="label">Assign to Partner *</label>
                <select className="input" value={selectedPartner} onChange={e => setSelectedPartner(e.target.value)} required>
                  <option value="">Select Partner</option>
                  {partners.map(p => <option key={p._id} value={p._id}>{p.name} ({p.email})</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="label">State *</label>
              <select className="input" value={selectedState} required
                onChange={e => { setSelectedState(e.target.value); setSelectedCity(''); }}>
                <option value="">Select State</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">City *</label>
              <select className="input" value={selectedCity} disabled={!selectedState} required
                onChange={e => setSelectedCity(e.target.value)}>
                <option value="">{selectedState ? 'Select City' : 'Select State First'}</option>
                {selectedState && (indianStatesAndCities[selectedState] || []).sort().map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Hotel Email *</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input type="email" className="input pl-11" placeholder="hotel@example.com"
                  value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="label">Full Address *</label>
              <div className="relative">
                <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input type="text" className="input pl-11" placeholder="Street address"
                  value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} required />
              </div>
            </div>
          </div>
          <div>
            <label className="label">Description *</label>
            <textarea rows={4} className="input resize-none" placeholder="Describe your hotel, its surroundings, and what makes it special..."
              value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required />
          </div>
        </div>

        {/* Timings & Map */}
        <div className="card p-6 space-y-4">
          <h3 className="section-header"><FiClock size={15} /> Timings & Location</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Check-in Time *</label>
              <input type="time" className="input" value={formData.checkInTime}
                onChange={e => setFormData({ ...formData, checkInTime: e.target.value })} required />
              <p className="text-xs text-slate-400 mt-1">Default: 2:00 PM</p>
            </div>
            <div>
              <label className="label">Check-out Time *</label>
              <input type="time" className="input" value={formData.checkOutTime}
                onChange={e => setFormData({ ...formData, checkOutTime: e.target.value })} required />
              <p className="text-xs text-slate-400 mt-1">Default: 11:00 AM</p>
            </div>
            <div>
              <label className="label">Google Maps Link</label>
              <input type="url" className="input" placeholder="https://maps.google.com/..."
                value={mapLink} onChange={e => setMapLink(e.target.value)} />
              {mapLink && (
                <a href={mapLink} target="_blank" rel="noopener noreferrer"
                  className="text-xs text-primary-600 hover:underline mt-1 inline-block">View on Maps ↗</a>
              )}
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="card p-6 space-y-4">
          <h3 className="section-header"><FiUpload size={15} /> Hotel Images</h3>
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-all">
            <FiUpload size={24} className="text-slate-400 mb-2" />
            <p className="text-sm font-medium text-slate-600">Click to upload images</p>
            <p className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP up to 10MB each</p>
            <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
          {formData.images.length > 0 && (
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
              {formData.images.map((img, i) => {
                const src = img?.preview || img;
                if (!src) return null;
                return (
                  <div key={i} className="relative group aspect-square rounded-xl overflow-hidden bg-slate-100">
                    <img src={src} alt="" className="w-full h-full object-cover" onError={e => e.target.parentElement.style.display = 'none'} />
                    {i === 0 && <span className="absolute bottom-1 left-1 text-xs bg-primary-600 text-white px-1.5 py-0.5 rounded-md font-semibold">Cover</span>}
                    <button type="button" onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <FiX size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Amenities */}
        <div className="card p-6 space-y-4">
          <h3 className="section-header"><FiHome size={15} /> Hotel Amenities</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {availableAmenities.map(a => {
              const selected = formData.amenities.includes(a);
              return (
                <button key={a} type="button" onClick={() => toggleAmenity(a)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${selected ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 bg-white text-slate-600 hover:border-primary-300'}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'border-primary-500 bg-primary-500' : 'border-slate-300'}`}>
                    {selected && <FiCheck size={10} className="text-white" />}
                  </div>
                  {a}
                </button>
              );
            })}
          </div>
          
          {/* Custom Amenity Input */}
          <div className="mt-4 pt-4 border-t border-slate-200">
            <label className="label">Add Custom Amenity</label>
            <div className="flex gap-2">
              <input type="text" className="input flex-1" placeholder="Enter custom amenity name"
                value={customAmenity} onChange={e => setCustomAmenity(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addCustomAmenity())} />
              <button type="button" onClick={addCustomAmenity} className="btn btn-secondary">
                Add
              </button>
            </div>
            {formData.amenities.filter(a => !availableAmenities.includes(a)).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {formData.amenities.filter(a => !availableAmenities.includes(a)).map((a, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full">
                    {a}
                    <button type="button" onClick={() => toggleAmenity(a)} className="hover:text-amber-900">
                      <FiX size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg flex-1 max-w-xs">
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isEditMode ? 'Updating...' : 'Adding Hotel...'}
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <FiPlus size={16} /> {isEditMode ? 'Update Hotel' : 'Add Hotel'}
              </span>
            )}
          </button>
          <button type="button" onClick={() => navigate(isAdmin ? '/admin/hotels' : '/partner/hotels')}
            className="btn btn-secondary btn-lg">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default AddHotel;
