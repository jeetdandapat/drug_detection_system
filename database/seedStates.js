// database/seedStates.js
const mongoose = require('mongoose');
require('dotenv').config({ path: '../backend/.env' });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/drug-detection';

const stateSchema = new mongoose.Schema({
  name: String,
  code: String,
  region: String,
  policeStations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'PoliceStation' }]
});

const policeStationSchema = new mongoose.Schema({
  name: String,
  state: String,
  stateCode: String,
  district: String,
  address: String,
  phone: String,
  email: String,
  isPreloaded: { type: Boolean, default: true },
  isRegistered: { type: Boolean, default: false }
});

const State = mongoose.model('State', stateSchema);
const PoliceStation = mongoose.model('PoliceStation', policeStationSchema);

const statesData = [
  {
    name: 'Maharashtra', code: 'MH', region: 'West',
    stations: [
      { name: 'Mumbai Central Police Station', district: 'Mumbai', address: 'DN Road, Fort, Mumbai - 400001', phone: '022-22621855', email: 'mumbai.central@mahapolice.gov.in' },
      { name: 'Pune City Police Station', district: 'Pune', address: 'Shivajinagar, Pune - 411005', phone: '020-25512601', email: 'pune.city@mahapolice.gov.in' },
      { name: 'Nagpur Central Police Station', district: 'Nagpur', address: 'Civil Lines, Nagpur - 440001', phone: '0712-2562701', email: 'nagpur.central@mahapolice.gov.in' },
      { name: 'Thane Police Station', district: 'Thane', address: 'Collector Office Road, Thane - 400601', phone: '022-25344100', email: 'thane@mahapolice.gov.in' }
    ]
  },
  {
    name: 'Delhi', code: 'DL', region: 'North',
    stations: [
      { name: 'Connaught Place Police Station', district: 'Central Delhi', address: 'Connaught Place, New Delhi - 110001', phone: '011-23341610', email: 'cp@delhipolice.gov.in' },
      { name: 'Hauz Khas Police Station', district: 'South Delhi', address: 'Hauz Khas, New Delhi - 110016', phone: '011-26566922', email: 'hauzkhas@delhipolice.gov.in' },
      { name: 'Crime Branch Delhi', district: 'West Delhi', address: 'Chanakyapuri, New Delhi - 110021', phone: '011-23747740', email: 'crime.branch@delhipolice.gov.in' }
    ]
  },
  {
    name: 'Karnataka', code: 'KA', region: 'South',
    stations: [
      { name: 'Cubbon Park Police Station', district: 'Bengaluru Urban', address: 'Cubbon Park, Bengaluru - 560001', phone: '080-22942300', email: 'cubbon@ksp.gov.in' },
      { name: 'Mysuru City Police Station', district: 'Mysuru', address: 'Sayyaji Rao Road, Mysuru - 570021', phone: '0821-2421033', email: 'mysuru.city@ksp.gov.in' }
    ]
  },
  {
    name: 'Tamil Nadu', code: 'TN', region: 'South',
    stations: [
      { name: 'Chennai Central Police Station', district: 'Chennai', address: 'Rajaji Salai, Chennai - 600001', phone: '044-25361122', email: 'central@tnpolice.gov.in' },
      { name: 'Coimbatore City Police Station', district: 'Coimbatore', address: 'Race Course Road, Coimbatore - 641018', phone: '0422-2300100', email: 'coimbatore@tnpolice.gov.in' },
      { name: 'Madurai Police Station', district: 'Madurai', address: 'West Veli Street, Madurai - 625001', phone: '0452-2530166', email: 'madurai@tnpolice.gov.in' }
    ]
  },
  {
    name: 'Uttar Pradesh', code: 'UP', region: 'North',
    stations: [
      { name: 'Lucknow Hazratganj Police Station', district: 'Lucknow', address: 'Hazratganj, Lucknow - 226001', phone: '0522-2200100', email: 'hazratganj@uppolice.gov.in' },
      { name: 'Varanasi Cantt Police Station', district: 'Varanasi', address: 'Cantonment, Varanasi - 221002', phone: '0542-2502521', email: 'varanasi.cantt@uppolice.gov.in' },
      { name: 'Agra City Kotwali', district: 'Agra', address: 'Namner, Agra - 282002', phone: '0562-2360000', email: 'agra.kotwali@uppolice.gov.in' }
    ]
  },
  {
    name: 'Gujarat', code: 'GJ', region: 'West',
    stations: [
      { name: 'Ahmedabad Central Police Station', district: 'Ahmedabad', address: 'Shahibaug, Ahmedabad - 380004', phone: '079-25620000', email: 'central@gpid.gujarat.gov.in' },
      { name: 'Surat Police Station', district: 'Surat', address: 'Athwa Lines, Surat - 395007', phone: '0261-2662000', email: 'surat@gpid.gujarat.gov.in' }
    ]
  },
  {
    name: 'Rajasthan', code: 'RJ', region: 'North',
    stations: [
      { name: 'Jaipur Kotwali Police Station', district: 'Jaipur', address: 'MI Road, Jaipur - 302001', phone: '0141-2700100', email: 'kotwali@rajpolice.gov.in' },
      { name: 'Jodhpur Police Station', district: 'Jodhpur', address: 'Residency Road, Jodhpur - 342001', phone: '0291-2544100', email: 'jodhpur@rajpolice.gov.in' }
    ]
  },
  {
    name: 'West Bengal', code: 'WB', region: 'East',
    stations: [
      { name: 'Kolkata Lalbazar Police Station', district: 'Kolkata', address: 'Lalbazar Street, Kolkata - 700001', phone: '033-22143000', email: 'lalbazar@kolkatapolice.gov.in' },
      { name: 'Howrah Police Station', district: 'Howrah', address: 'Maidan, Howrah - 711101', phone: '033-26384000', email: 'howrah@kolkatapolice.gov.in' }
    ]
  },
  {
    name: 'Punjab', code: 'PB', region: 'North',
    stations: [
      { name: 'Chandigarh Sector 17 Police Station', district: 'Chandigarh', address: 'Sector 17, Chandigarh - 160017', phone: '0172-2742502', email: 'sector17@chd.police.gov.in' },
      { name: 'Amritsar City Police Station', district: 'Amritsar', address: 'Lawrence Road, Amritsar - 143001', phone: '0183-2500100', email: 'amritsar@punjabpolice.gov.in' },
      { name: 'Ludhiana Police Station', district: 'Ludhiana', address: 'Ferozepur Road, Ludhiana - 141001', phone: '0161-2440100', email: 'ludhiana@punjabpolice.gov.in' }
    ]
  },
  {
    name: 'Kerala', code: 'KL', region: 'South',
    stations: [
      { name: 'Thiruvananthapuram Central Police Station', district: 'Thiruvananthapuram', address: 'Museum Road, Thiruvananthapuram - 695001', phone: '0471-2728100', email: 'central@keralapolice.gov.in' },
      { name: 'Kochi Police Station', district: 'Ernakulam', address: 'MG Road, Kochi - 682001', phone: '0484-2360100', email: 'kochi@keralapolice.gov.in' }
    ]
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await State.deleteMany({});
    await PoliceStation.deleteMany({});
    console.log('Cleared existing data');

    for (const stateData of statesData) {
      const { stations, ...stateInfo } = stateData;
      
      // Create police stations
      const createdStations = await PoliceStation.insertMany(
        stations.map(s => ({ ...s, state: stateInfo.name, stateCode: stateInfo.code }))
      );

      // Create state with station references
      await State.create({
        ...stateInfo,
        policeStations: createdStations.map(s => s._id)
      });

      console.log(`✓ Seeded ${stateInfo.name} with ${stations.length} stations`);
    }

    const totalStations = statesData.reduce((sum, s) => sum + s.stations.length, 0);
    console.log(`\n✅ Seeding complete: ${statesData.length} states, ${totalStations} police stations`);
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
