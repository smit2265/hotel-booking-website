const mongoose = require('mongoose');
const Hotel = require('./models/Hotel');

mongoose.connect('mongodb://localhost:27017/hotelbooking');

const hotelImages = [
  {
    _id: '69b7d227286805c562c122a9',
    name: 'The Taj Mahal Palace',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Mumbai_03-2016_30_Taj_Mahal_Palace_Hotel.jpg/1280px-Mumbai_03-2016_30_Taj_Mahal_Palace_Hotel.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Taj_Mahal_Hotel%2C_Mumbai.jpg/1280px-Taj_Mahal_Hotel%2C_Mumbai.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Taj_Mahal_Palace_Hotel_Mumbai.jpg/1280px-Taj_Mahal_Palace_Hotel_Mumbai.jpg',
    ]
  },
  {
    _id: '69b7d227286805c562c122b3',
    name: 'The St. Regis Mumbai',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/St._Regis_Mumbai.jpg/1280px-St._Regis_Mumbai.jpg',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c122bd',
    name: 'Four Points by Sheraton Pune',
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c122c7',
    name: 'Hyatt Regency Pune',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c122d1',
    name: 'The Leela Palace New Delhi',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/The_Leela_Palace_New_Delhi.jpg/1280px-The_Leela_Palace_New_Delhi.jpg',
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c122db',
    name: 'Taj Palace Hotel New Delhi',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Taj_Palace_Hotel_New_Delhi.jpg/1280px-Taj_Palace_Hotel_New_Delhi.jpg',
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80',
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c122e5',
    name: 'The Imperial Hotel New Delhi',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/The_Imperial_New_Delhi.jpg/1280px-The_Imperial_New_Delhi.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Imperial_Hotel_New_Delhi_entrance.jpg/1280px-Imperial_Hotel_New_Delhi_entrance.jpg',
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c122ef',
    name: 'ITC Maurya New Delhi',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/ITC_Maurya%2C_New_Delhi.jpg/1280px-ITC_Maurya%2C_New_Delhi.jpg',
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c122f9',
    name: 'The Ritz-Carlton Bangalore',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/The_Ritz-Carlton%2C_Bangalore.jpg/1280px-The_Ritz-Carlton%2C_Bangalore.jpg',
      'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12303',
    name: 'The Leela Palace Bangalore',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/The_Leela_Palace_Bengaluru.jpg/1280px-The_Leela_Palace_Bengaluru.jpg',
      'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c1230d',
    name: 'Taj West End Bangalore',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Taj_West_End_Bangalore.jpg/1280px-Taj_West_End_Bangalore.jpg',
      'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12317',
    name: 'Radisson Blu Mysore',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12321',
    name: 'Orange County Resort Coorg',
    images: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c1232b',
    name: 'The Leela Palace Chennai',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/The_Leela_Palace_Chennai.jpg/1280px-The_Leela_Palace_Chennai.jpg',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12335',
    name: 'Taj Coromandel Chennai',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Taj_Coromandel_Chennai.jpg/1280px-Taj_Coromandel_Chennai.jpg',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c1233f',
    name: 'Park Hyatt Chennai',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Park_Hyatt_Chennai.jpg/1280px-Park_Hyatt_Chennai.jpg',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12349',
    name: 'Kodai Resort Kodaikanal',
    images: [
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12353',
    name: 'Taj Garden Retreat Ooty',
    images: [
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c1235d',
    name: 'The Leela Palace Udaipur',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/The_Leela_Palace_Udaipur.jpg/1280px-The_Leela_Palace_Udaipur.jpg',
      'https://images.unsplash.com/photo-1477587458883-47145ed31459?w=1200&q=80',
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12367',
    name: 'Taj Lake Palace Udaipur',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Taj_Lake_Palace%2C_Udaipur.jpg/1280px-Taj_Lake_Palace%2C_Udaipur.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Lake_Palace_Udaipur.jpg/1280px-Lake_Palace_Udaipur.jpg',
      'https://images.unsplash.com/photo-1477587458883-47145ed31459?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12371',
    name: 'Ramada by Wyndham Ahmedabad',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c1237b',
    name: 'ITC Grand Bharat Gurgaon',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/ITC_Grand_Bharat.jpg/1280px-ITC_Grand_Bharat.jpg',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12385',
    name: 'Taj Malabar Resort & Spa Kochi',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Taj_Malabar_Resort_%26_Spa%2C_Kochi.jpg/1280px-Taj_Malabar_Resort_%26_Spa%2C_Kochi.jpg',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c1238f',
    name: 'Kumarakom Lake Resort',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Kumarakom_Lake_Resort.jpg/1280px-Kumarakom_Lake_Resort.jpg',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12399',
    name: 'Spice Tree Munnar',
    images: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123a3',
    name: 'Taj West End Bangalore',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Taj_West_End_Bangalore.jpg/1280px-Taj_West_End_Bangalore.jpg',
      'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=1200&q=80',
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123ad',
    name: 'Taj Bengal Kolkata',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Taj_Bengal%2C_Kolkata.jpg/1280px-Taj_Bengal%2C_Kolkata.jpg',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123b7',
    name: 'The Oberoi Grand Kolkata',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/The_Oberoi_Grand%2C_Kolkata.jpg/1280px-The_Oberoi_Grand%2C_Kolkata.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Oberoi_Grand_Hotel_Kolkata.jpg/1280px-Oberoi_Grand_Hotel_Kolkata.jpg',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123c1',
    name: 'Mayfair Darjeeling',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Mayfair_Hotel_Darjeeling.jpg/1280px-Mayfair_Hotel_Darjeeling.jpg',
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80',
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123cb',
    name: 'Taj Exotica Resort & Spa Goa',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Taj_Exotica_Resort_%26_Spa%2C_Goa.jpg/1280px-Taj_Exotica_Resort_%26_Spa%2C_Goa.jpg',
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123d5',
    name: 'Grand Hyatt Goa',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Grand_Hyatt_Goa.jpg/1280px-Grand_Hyatt_Goa.jpg',
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123df',
    name: 'Taj Fort Aguada Resort & Spa Goa',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Taj_Fort_Aguada_Resort_%26_Spa%2C_Goa.jpg/1280px-Taj_Fort_Aguada_Resort_%26_Spa%2C_Goa.jpg',
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123e9',
    name: 'W Goa',
    images: [
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123f3',
    name: 'The Leela Corbett Wilderness Resort',
    images: [
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c123fd',
    name: 'Auli Resort Uttarakhand',
    images: [
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12407',
    name: 'Hyatt Regency Dehradun',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Hyatt_Regency_Dehradun.jpg/1280px-Hyatt_Regency_Dehradun.jpg',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c12411',
    name: 'Chail Palace Himachal Pradesh',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Chail_Palace_Hotel.jpg/1280px-Chail_Palace_Hotel.jpg',
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    ]
  },
  {
    _id: '69b7d227286805c562c1241b',
    name: 'The Manali Inn',
    images: [
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
      'https://images.unsplash.com/photo-1571003612479-d4a226ffb2e2?w=1200&q=80',
    ]
  },
];

async function updateImages() {
  let updated = 0;
  for (const h of hotelImages) {
    const result = await Hotel.updateOne(
      { _id: new mongoose.Types.ObjectId(h._id) },
      { $set: { images: h.images } }
    );
    if (result.modifiedCount > 0) {
      updated++;
      console.log(`✓ ${h.name}`);
    } else {
      console.log(`✗ Not found: ${h.name}`);
    }
  }
  console.log(`\nDone: ${updated}/${hotelImages.length} updated`);
  mongoose.disconnect();
}

updateImages().catch(console.error);
