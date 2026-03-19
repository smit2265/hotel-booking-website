import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiX } from 'react-icons/fi';
import { hotelService } from '../../services/hotelService';
import adminService from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';

const indianStatesAndCities = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Nellore', 'Kakinada', 'Rajahmundry', 'Kadapa', 'Kurnool', 'Anantapur', 'Eluru', 'Ongole', 'Nandyal', 'Adoni', 'Tenali', 'Chittoor', 'Hindupur', 'Madanapalle', 'Srikakulam', 'Proddatur'],
  'Arunachal Pradesh': ['Itanagar', 'Naharlagun', 'Pasighat', 'Tezu', 'Roing', 'Ziro', 'Tawang', 'Bomdila', 'Daporijo', 'Along'],
  'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Tezpur', 'Tinsukia', 'Bongaigaon', 'Dhubri', 'Diphu', 'North Lakhimpur'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Bihar Sharif', 'Arrah', 'Begusarai', 'Katihar', 'Munger', 'Chapra', 'Bettiah', 'Sasaram', 'Hajipur'],
  'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Durg', 'Rajnandgaon', 'Korba', 'Raigarh', 'Ambikapur', 'Jagdalpur', 'Dhamtari'],
  'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Ponda', 'Mapusa', 'Cortalim', 'Benaulim', 'Cansaulin', 'Dona Paula', 'Calangute'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Jamnagar', 'Junagadh', 'Bhavnagar', 'Anand', 'Nadiad', 'Morbi', 'Patan', 'Valsad', 'Bharuch', 'Sabarkantha', 'Mehsana', 'Panchmahal', 'Buldhana', 'Aravalli'],
  'Haryana': ['Gurgaon', 'Faridabad', 'Panipat', 'Karnal', 'Rohtak', 'Hisar', 'Sonipat', 'Rewari', 'Sirsa', 'Yamunanagar', 'Ambala', 'Kurukshetra', 'Mahendragarh', 'Fatehabad', 'Jind', 'Kaithal', 'Palwal', 'Bhiwani'],
  'Himachal Pradesh': ['Shimla', 'Manali', 'Dharamshala', 'Kullu', 'Mandi', 'Solan', 'Chamba', 'Kangra', 'Mcleodganj', 'Kasauli', 'Dalhousie', 'Chail', 'Nahan', 'Paonta Sahib', 'Rohru'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Hazaribagh', 'Deoghar', 'Phusro', 'Giridih', 'Ramgarh', 'Sahibganj', 'Chatra', 'Koderma', 'Gumla', 'Simdega', 'Pakur'],
  'Karnataka': ['Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Belgaum', 'Dharwad', 'Bellary', 'Tumkur', 'Shimoga', 'Udupi', 'Hassan', 'Bidar', 'Bagalkot', 'Bijapur', 'Gulbarga', 'Chitradurga', 'Manipal', 'Raichur', 'Kolar'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Palakkad', 'Malappuram', 'Kannur', 'Kottayam', 'Alappuzha', 'Ernakulam', 'Idukki', 'Wayanad', 'Kasaragod', 'Pathanamthitta'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam', 'Rewa', 'Burhanpur', 'Khandwa', 'Chhindwara', 'Guna', 'Datia', 'Shivpuri', 'Mandsaur'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur', 'Navi Mumbai', 'Thane', 'Amravati', 'Sangli', 'Ahmednagar', 'Akola', 'Latur', 'Dhule', 'Chandrapur', 'Parbhani', 'Jalgaon', 'Ratnagiri', 'Palghar'],
  'Manipur': ['Imphal', 'Bishnupur', 'Thoubal', 'Churachandpur', 'Kakching', 'Ukhrul', 'Tamenglong', 'Chandel', 'Senapati', 'Moreh'],
  'Meghalaya': ['Shillong', 'Tura', 'Jowai', 'Baghmara', 'Williamnagar', 'Nongpoh', 'Nongstoin', 'Cherrapunji', 'Mawlynnong', 'Mawsynram'],
  'Mizoram': ['Aizawl', 'Lunglei', 'Champhai', 'Kolasib', 'Serchhip', 'Saitual', 'Khawzawl', 'Hnahthial', 'Mamit', 'Lawngtlai'],
  'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Mon', 'Phek', 'Zunheboto', 'Peren', 'Kiphire'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore', 'Bhadrak', 'Barbil', 'Jeypore', 'Koraput', 'Balangir', 'Bargarh', 'Jharsuguda', 'Jajpur', 'Kendujhar', 'Mayurbhanj', 'Nabarangpur', 'Kalahandi', 'Ganjam'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Hoshiarpur', 'Firozpur', 'Kapurthala', 'Moga', 'Sangrur', 'Gurdaspur', 'Pathankot', 'Muktsar', 'Fatehgarh Sahib', 'Ropar', 'Nawanshahr', 'Mansa', 'Tarn Taran', 'Fazilka'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner', 'Ajmer', 'Pilani', 'Bhilwara', 'Alwar', 'Sikar', 'Sri Ganganagar', 'Pali', 'Jhunjhunu', 'Chittorgarh', 'Dungarpur', 'Banswara', 'Churu', 'Dholpur', 'Bharatpur', 'Kotputali', 'Sawai Madhopur', 'Tonk', 'Jalore', 'Sirohi', 'Barmer'],
  'Sikkim': ['Gangtok', 'Namchi', 'Gyalshing', 'Jorethang', 'Mangan', 'Pakyong', 'Soreng', 'Rongtham'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tiruppur', 'Vellore', 'Erode', 'Tirunelveli', 'Thoothukudi', 'Dindigul', 'Thanjavur', 'Nagercoil', 'Kanchipuram', 'Karur', 'Udhagamandalam', 'Cuddalore', 'Kumbakonam', 'Rajapalayam', 'Pollachi', 'Tenkasi', 'Sivakasi', 'Tirupathur', 'Ramanathapuram', 'Virudhunagar'],
  'Telangana': ['Hyderabad', 'Warangal', 'Karimnagar', 'Khammam', 'Secunderabad', 'Nizamabad', 'Ramagundam', 'Mahbubnagar', 'Mancherial', 'Siddipet', 'Badrachalam', 'Sircilla', 'Kamareddy', 'Kothakota', 'Jangaon', 'Mahabubabad', 'Medak', 'Sanga Reddy'],
  'Tripura': ['Agartala', 'Udaipur', 'Dharmanagar', 'Belonia', 'Kailashahar', 'Ambassa', 'Khowai', 'Teliamura', 'Bishalgarh', 'Sonamura'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Allahabad', 'Meerut', 'Prayagraj', 'Aligarh', 'Bareilly', 'Moradabad', 'Saharanpur', 'Gorakhpur', 'Noida', 'Firozabad', 'Jhansi', 'Mathura', 'Rampur', 'Muzaffarnagar', 'Shahjahanpur', 'Sultanpur', 'Ayodhya', 'Faizabad', 'Azamgarh', 'Bahraich', 'Ballia', 'Banda', 'Barabanki', 'Budaun', 'Bijnor', 'Bulandshahr', 'Etawah', 'Gonda', 'Ghazipur', 'Hapur', 'Hardoi', 'Hathras', 'Jaunpur', 'Lakhimpur', 'Lalitpur', 'Maharajganj', 'Mainpuri', 'Mirzapur', 'Rae Bareli', 'Sambhal', 'Sant Kabir Nagar', 'Siddharthnagar', 'Sitapur', 'Unnao'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Rishikesh', 'Nainital', 'Mussoorie', 'Haldwani', 'Kashipur', 'Roorkee', 'Rudrapur', 'Kotdwar', 'Ramnagar', 'Almora', 'Ranikhet', 'Champawat', 'Pithoragarh', 'Tehri', 'Uttarkashi', 'Chakrata', 'Lansdowne', 'Mukteshwar'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Malda', 'Bardhaman', 'Kharagpur', 'Baharampur', 'Bally', 'Darjeeling', 'Jalpaiguri', 'Alipurduar', 'Cooch Behar', 'Purulia', 'Bankura', 'Birbhum', 'Dakshin Dinajpur', 'East Medinipur', 'Hooghly', 'Jhargram', 'Kalimpong', 'Maldah', 'Murshidabad', 'Nadia', 'North 24 Parganas', 'Paschim Medinipur', 'Purba Medinipur', 'South 24 Parganas', 'Uttar Dinajpur'],
  'Delhi': ['New Delhi', 'Old Delhi', 'Dwarka', 'Rohini', 'Saket', 'Connaught Place', 'Lajpat Nagar', 'Sarojini Nagar', 'Karol Bagh', 'Rajouri Garden', 'Mayur Vihar', 'Paharganj', 'Chandni Chowk', 'Vasant Kunj', 'Pitampura', 'Nehru Place', 'Green Park', 'Hauz Khas', 'Laxmi Nagar', 'Shahdara', 'Vivek Vihar'],
  'Jammu and Kashmir': ['Srinagar', 'Jammu', 'Gulmarg', 'Pahalgam', 'Leh', 'Anantnag', 'Sopore', 'Baramulla', 'Kathua', 'Udhampur', 'Rajouri', 'Doda', 'Kishtwar', 'Poonch', 'Ramban', 'Reasi', 'Samba', 'Kulgam', 'Shopian', 'Bandipora'],
  'Ladakh': ['Leh', 'Kargil', 'Nubra Valley', 'Zanskar', 'Khalatse', 'Diskit', 'Sumur', 'Alchi', 'Lamayuru', 'Mulbekh'],
  'Puducherry': ['Pondicherry', 'Karaikal', 'Mahe', 'Yanam', 'Ozhukarai', 'Karikari', 'Bahour', 'Nettapakkam', 'Mannadipet', 'Villianur'],
  'Chandigarh': ['Chandigarh', 'Mohali', 'Panchkula', 'Zirakpur', 'Kalka', 'Pinjore', 'Parwanoo', 'Dera Bassi', 'Kharar', 'Sahibzada Ajit Singh Nagar'],
  'Andaman and Nicobar Islands': ['Port Blair', 'Havelock Island', 'Neil Island', 'Ross Island', 'Long Island', 'Little Andaman', 'Car Nicobar', 'Great Nicobar', 'Mayabunder', 'Diglipur', 'Rangat', 'Kadamtala', 'Bambooflat'],
  'Dadra and Nagar Haveli': ['Silvassa', 'Dadra', 'Nagar Haveli', 'Vapi', 'Daman', 'Khadoli', 'Killi', 'Samarvarni', 'Naroli', 'Rakholi'],
  'Daman and Diu': ['Daman', 'Diu', 'Devka Beach', 'Nagoa Beach', 'Jampore Beach', 'St. Paul\'s Church', 'Fort', 'Sea Wave', 'Tomb of Ibn Battuta', 'Mirasol Lake', 'Chandrabhaga Beach'],
  'Lakshadweep': ['Kavaratti', 'Agatti', 'Minicoy', 'Andrott', 'Kalpeni', 'Amini', 'Bitra', 'Chetlat', 'Kadamath', 'Kendran', 'Kilakarai']
};

const states = Object.keys(indianStatesAndCities);

// Helper function to find state from city name (case-insensitive)
const findStateFromCity = (cityName) => {
  if (!cityName) return null;
   
  const normalizedCity = cityName.trim().toLowerCase();
   
  for (const [state, cities] of Object.entries(indianStatesAndCities)) {
    const foundCity = cities.find(city => 
      city.toLowerCase() === normalizedCity ||
      normalizedCity.includes(city.toLowerCase()) ||
      city.toLowerCase().includes(normalizedCity)
    );
    if (foundCity) {
      return state;
    }
  }
  return null;
};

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
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    address: '',
    pricePerNight: '',
    email: isAdmin ? '' : (user?.email || ''),
    images: [],
    amenities: []
  });

  const availableAmenities = [
    'Free WiFi', 'Breakfast', 'Free Parking', 'Air Conditioning',
    'Swimming Pool', 'Gym', 'Spa', 'Restaurant', 'Room Service',
    'Pet Friendly', 'Beach Access', 'Airport Shuttle'
  ];

  useEffect(() => {
    if (isEditMode) {
      fetchHotelData();
    }
    // Fetch partners if admin
    if (isAdmin) {
      fetchPartners();
    }
  }, [hotelId, isAdmin]);

  // Update email when admin selects a partner
  useEffect(() => {
    if (isAdmin && selectedPartner) {
      const partner = partners.find(p => p._id === selectedPartner);
      if (partner && partner.email) {
        setFormData(prev => ({ ...prev, email: partner.email }));
      }
    }
  }, [selectedPartner, isAdmin, partners]);

  const fetchPartners = async () => {
    try {
      const response = await adminService.getPartners();
      setPartners(response.partners || []);
    } catch (error) {
      console.error('Error fetching partners:', error);
    }
  };

  const fetchHotelData = async () => {
    try {
      let hotel;
      
      if (isAdmin) {
        // For admin, fetch from all hotels
        const response = await adminService.getAllHotels();
        const hotels = response.hotels || [];
        hotel = hotels.find(h => h._id === hotelId);
      } else {
        // For partner, fetch from partner's hotel list to get pending hotels too
        const response = await hotelService.getPartnerHotels();
        const hotels = response.hotels || [];
        hotel = hotels.find(h => h._id === hotelId);
      }
      
      if (hotel) {
        console.log('DEBUG: Fetched hotel data:', hotel);
        const location = hotel.location || '';
        
        // First check if hotel has city and state stored directly
        let foundState = hotel.state || '';
        let foundCity = hotel.city || '';
        
        console.log('DEBUG: Hotel mapLink:', hotel.mapLink);
        console.log('DEBUG: Hotel images:', hotel.images);
        setMapLink(hotel.mapLink || '');
        
        // If not found, try to find from location
        if (!foundState || !foundCity) {
          // First, check if location exactly matches a city (case-insensitive)
          for (const [state, cities] of Object.entries(indianStatesAndCities)) {
            const exactMatch = cities.find(city => 
              city.toLowerCase() === location.toLowerCase().trim()
            );
            if (exactMatch) {
              foundState = state;
              foundCity = exactMatch;
              break;
            }
          }
          
          // If not found, check if the location contains a city name
          if (!foundState) {
            for (const [state, cities] of Object.entries(indianStatesAndCities)) {
              for (const city of cities) {
                if (location.toLowerCase().includes(city.toLowerCase())) {
                  foundState = state;
                  foundCity = city;
                  break;
                }
              }
              if (foundState) break;
            }
          }
        }

        setSelectedState(foundState);
        setSelectedCity(foundCity);
        
        // Set selected partner if admin is editing
        if (isAdmin && hotel.ownerId) {
          const ownerId = typeof hotel.ownerId === 'object' ? hotel.ownerId._id : hotel.ownerId;
          setSelectedPartner(ownerId);
        }
        
        setFormData({
          name: hotel.name || '',
          description: hotel.description || '',
          location: hotel.location || '',
          address: hotel.address || '',
          email: hotel.email || '',
          images: hotel.images?.length > 0 ? hotel.images.map(img => {
            if (!img) return '';
            if (img.startsWith('http') || img.startsWith('blob:')) return img;
            return img.startsWith('/') ? img : '/' + img;
          }) : [],
          amenities: hotel.amenities || []
        });
      }
    } catch (error) {
      console.error('Error fetching hotel:', error);
      alert('Failed to load hotel data');
      navigate(isAdmin ? '/admin/hotels' : '/partner/hotels');
    } finally {
      setFetchingHotel(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    console.log('Uploading files:', files);
    
    // Create preview URLs for each file
    const newImages = files.map(file => {
      const preview = URL.createObjectURL(file);
      console.log('Created preview:', preview, 'for file:', file.name);
      return {
        file,
        preview
      };
    });
    
    // Add to existing images
    setFormData({ 
      ...formData, 
      images: [...formData.images, ...newImages] 
    });
  };

  const removeImageField = (index) => {
    // Revoke the object URL to avoid memory leaks
    const imageToRemove = formData.images[index];
    if (imageToRemove && imageToRemove.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const toggleAmenity = (amenity) => {
    const newAmenities = formData.amenities.includes(amenity)
      ? formData.amenities.filter(a => a !== amenity)
      : [...formData.amenities, amenity];
    setFormData({ ...formData, amenities: newAmenities });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('Form submitted with images:', formData.images);
      
      // Check if we have file uploads or URL images
      const hasFiles = formData.images.some(img => img && img.file);
      const hasUrlImages = formData.images.some(img => typeof img === 'string' && img.trim() !== '');
      
      console.log('Has files:', hasFiles, 'Has URL images:', hasUrlImages);
      
      // Extract files from images array
      const files = formData.images
        .filter(img => img && img.file)
        .map(img => img.file);
      
      console.log('Files to upload:', files);
      
      // Filter URL images (for backward compatibility)
      const filteredImages = formData.images.filter(img => {
        if (typeof img === 'string') {
          return img.trim() !== '';
        }
        return false;
      });
      
      console.log('Filtered images (URLs):', filteredImages);
      
      const hotelData = {
        ...formData,
        city: selectedCity,
        state: selectedState,
        location: selectedCity && selectedState ? `${selectedCity}, ${selectedState}, India` : (formData.location || ''),
        address: formData.address || `${selectedCity}, ${selectedState}, India`,
        images: filteredImages, // Send URL images as array
        ownerId: isAdmin && selectedPartner ? selectedPartner : undefined,
        mapLink: mapLink
      };
      
      console.log('Hotel data to submit:', hotelData);
      
      if (isEditMode) {
        await hotelService.updateHotel(hotelId, hotelData, files);
      } else {
        await hotelService.createHotel(hotelData, files);
      }
      
      const redirectPath = isAdmin ? '/admin/hotels' : '/partner/hotels';
      navigate(redirectPath);
    } catch (error) {
      console.error('Hotel update error:', error);
      alert(error.response?.data?.message || error.message || `Failed to ${isEditMode ? 'update' : 'create'} hotel`);
    } finally {
      setLoading(false);
    }
  };

  if (fetchingHotel) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          {isEditMode ? 'Edit Hotel' : 'Add New Hotel'}
        </h1>
        <p className="text-gray-600">
          {isEditMode ? 'Update your hotel details' : 'Fill in the details to list your hotel'}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl shadow-lg p-6"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Hotel Name *</label>
              <input
                type="text"
                name="name"
                className="input"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter hotel name"
              />
            </div>
            {isAdmin && (
              <div>
                <label className="label">Assign to Partner *</label>
                <select
                  className="input"
                  value={selectedPartner}
                  onChange={(e) => setSelectedPartner(e.target.value)}
                  required
                >
                  <option value="">Select Partner</option>
                  {partners.map((partner) => (
                    <option key={partner._id} value={partner._id}>
                      {partner.name} ({partner.email})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="label">State *</label>
              <select
                className="input"
                value={selectedState}
                onChange={(e) => {
                  console.log('DEBUG: State changed to:', e.target.value);
                  setSelectedState(e.target.value);
                  setSelectedCity('');
                  setFormData({ ...formData, location: '' });
                }}
              >
                <option value="">Select State</option>
                {states.sort().map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">City *</label>
              {/* Debug: Show available states */}
              <select
                className="input"
                value={selectedCity}
                onChange={(e) => {
                  console.log('DEBUG: City changed to:', e.target.value);
                  setSelectedCity(e.target.value);
                  setFormData({ ...formData, location: e.target.value });
                }}
                disabled={!selectedState}
              >
                <option value="">Select City</option>
                {selectedState && indianStatesAndCities[selectedState] ? 
                  indianStatesAndCities[selectedState].sort().map((city) => (
                    <option key={`${selectedState}-${city}`} value={city}>{city}</option>
                  )) : (
                    // Show all cities as fallback if state not found
                    Object.entries(indianStatesAndCities).flatMap(([state, cities]) =>
                      cities.sort().map((city) => (
                        <option key={`${state}-${city}`} value={city}>{city}, {state}</option>
                      ))
                    )
                  )}
              </select>
              {/* Debug info */}
              <p className="text-gray-500 text-xs mt-1">
                {selectedState ? 
                  (indianStatesAndCities[selectedState] ? 
                    `Showing ${indianStatesAndCities[selectedState].length} cities for "${selectedState}"`:
                    `State "${selectedState}" not found - showing all cities`) :
                  'Select a state first'}
              </p>
            </div>

            <div>
              <label className="label">Hotel Email *</label>
              <input
                type="email"
                name="email"
                className="input"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="hotel@example.com"
              />
              <p className="text-xs text-gray-500 mt-1">Booking confirmations will be sent to this email</p>
            </div>
            <div>
              <label className="label">Address *</label>
              <input
                type="text"
                name="address"
                className="input"
                value={formData.address || ''}
                onChange={handleChange}
                required
                placeholder="Enter full address"
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Google Maps Link (Optional) *</label>
              <input
                type="url"
                className="input"
                value={mapLink}
                onChange={(e) => setMapLink(e.target.value)}
                placeholder="Paste Google Maps link here..."
                required
              />
              {mapLink && (
                <div className="mt-2">
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 text-sm hover:text-blue-800"
                  >
                    View Map Link ↗
                  </a>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea
              name="description"
              className="input"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Describe your hotel..."
            ></textarea>
          </div>

          <div>
            <label className="label">Hotel Images (Upload Images)</label>
            <div className="space-y-4">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-primary-50 file:text-primary-700
                  hover:file:bg-primary-100"
              />
              <p className="text-xs text-gray-500">You can select multiple images</p>
              
              {/* Image Previews */}
              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  {formData.images.map((image, index) => {
                    // Skip empty strings or invalid images
                    if (!image || (typeof image === 'string' && !image.trim())) {
                      return null;
                    }
                    const imageSrc = image?.preview || image;
                    console.log('Rendering image', index, ':', imageSrc);
                    return (
                      <div key={index} className="relative group" style={{ display: 'block' }}>
                        <img 
                          src={imageSrc} 
                          alt={`Preview ${index + 1}`}
                          style={{ width: '100%', height: '96px', objectFit: 'cover', borderRadius: '8px' }}
                          onError={(e) => {
                            console.log('Image load error for:', imageSrc);
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'none';
                          }}
                          onLoad={(e) => {
                            console.log('Image loaded successfully:', imageSrc);
                            e.target.style.display = 'block';
                          }}
                        />
                        <span style={{ display: imageSrc ? 'none' : 'inline', color: 'red' }}>Preview {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeImageField(index)}
                          className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <FiX size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="label">Amenities</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
              {availableAmenities.map((amenity) => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    formData.amenities.includes(amenity)
                      ? 'bg-primary-100 text-primary-700 border-2 border-primary-500'
                      : 'bg-gray-50 text-gray-600 border-2 border-gray-200 hover:border-primary-300'
                  }`}
                >
                  {formData.amenities.includes(amenity) && <FiPlus className="inline mr-1" />}
                  {amenity}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {isEditMode ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                <>
                  <FiPlus />
                  {isEditMode ? 'Update Hotel' : 'Add Hotel'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate(isAdmin ? '/admin/hotels' : '/partner/hotels')}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default AddHotel;
