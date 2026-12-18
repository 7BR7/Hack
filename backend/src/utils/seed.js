require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Department = require('../models/Department');
const Building = require('../models/Building');
const Floor = require('../models/Floor');
const Classroom = require('../models/Classroom');
const User = require('../models/User');
const Staff = require('../models/Staff');
const { generateQRForClassroom } = require('../controllers/classroomController');

const MIT_DEPARTMENTS = [
  {
    departmentCode: 'IT',
    name: 'Information Technology',
    shortName: 'IT',
    description: 'Department of Information Technology, MIT, Anna University',
  },
  {
    departmentCode: 'CT',
    name: 'Computer Technology',
    shortName: 'CT',
    description: 'Department of Computer Technology, MIT, Anna University',
  },
  {
    departmentCode: 'ECE',
    name: 'Electronics and Communication Engineering',
    shortName: 'ECE',
    description: 'Department of Electronics and Communication Engineering, MIT, Anna University',
  },
  {
    departmentCode: 'PROD',
    name: 'Production Technology',
    shortName: 'Prod Tech',
    description: 'Department of Production Technology, MIT, Anna University',
  },
  {
    departmentCode: 'AERO',
    name: 'Aeronautical Engineering',
    shortName: 'Aero Tech',
    description: 'Department of Aeronautical Engineering, MIT, Anna University',
  },
  {
    departmentCode: 'RPT',
    name: 'Rubber and Plastics Technology',
    shortName: 'RPT',
    description: 'Department of Rubber and Plastics Technology, MIT, Anna University',
  },
];

const seed = async () => {
  await connectDB();
  console.log('Seeding CampusIQ database...');

  const deptDocs = [];
  for (const d of MIT_DEPARTMENTS) {
    const doc = await Department.findOneAndUpdate(
      { departmentCode: d.departmentCode },
      d,
      { upsert: true, new: true }
    );
    deptDocs.push(doc);
  }

  // One configurable demo academic building for 3D digital twin
  let building = await Building.findOne({ buildingCode: 'DEMO-ACAD-1' });
  if (!building) {
    building = await Building.create({
      buildingCode: 'DEMO-ACAD-1',
      name: 'Demo Academic Block A (Configurable)',
      description: 'Demo academic building for MIT CampusIQ. Admin can rename and configure actual floors and rooms.',
      departments: deptDocs.map((d) => d._id),
      numberOfFloors: 2,
      isDemoData: true,
    });

    const groundFloor = await Floor.create({
      floorNumber: 0,
      floorName: 'Ground Floor (Demo)',
      building: building._id,
    });
    const firstFloor = await Floor.create({
      floorNumber: 1,
      floorName: 'First Floor (Demo)',
      building: building._id,
    });

    const demoRooms = [
      {
        roomNumber: 'DEMO-101',
        building: building._id,
        floor: groundFloor._id,
        department: deptDocs[0]._id,
        capacity: 60,
        facilities: ['Projector', 'Wi-Fi', 'Air conditioning'],
        roomType: 'lecture_hall',
        isDemoData: true,
      },
      {
        roomNumber: 'DEMO-102',
        building: building._id,
        floor: groundFloor._id,
        department: deptDocs[1]._id,
        capacity: 40,
        facilities: ['Computers', 'Projector', 'Air conditioning', 'Wi-Fi'],
        roomType: 'laboratory',
        isDemoData: true,
      },
      {
        roomNumber: 'DEMO-201',
        building: building._id,
        floor: firstFloor._id,
        department: deptDocs[2]._id,
        capacity: 80,
        facilities: ['Smart board', 'Audio system', 'Projector', 'Wi-Fi'],
        roomType: 'smart_classroom',
        isDemoData: true,
      },
    ];

    for (const r of demoRooms) {
      const created = await Classroom.create(r);
      await generateQRForClassroom(created._id);
    }
  }

  // Seed default accounts for all 4 roles
  const demoUsers = [
    {
      name: 'Campus Admin',
      email: 'admin@campusiq.edu',
      password: 'Password123',
      role: 'admin',
      department: deptDocs[0]._id,
    },
    {
      name: 'Dr. Faculty Demo',
      email: 'faculty@campusiq.edu',
      password: 'Password123',
      role: 'faculty',
      department: deptDocs[1]._id,
    },
    {
      name: 'Student Demo',
      email: 'student@campusiq.edu',
      password: 'Password123',
      role: 'student',
      department: deptDocs[0]._id,
      registrationNumber: '2023506001',
    },
    {
      name: 'Maintenance Staff Demo',
      email: 'staff@campusiq.edu',
      password: 'Password123',
      role: 'maintenance',
      department: deptDocs[2]._id,
    },
  ];

  for (const u of demoUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      const created = await User.create(u);
      if (u.role === 'maintenance') {
        await Staff.create({
          user: created._id,
          department: u.department,
          specialization: 'Electrical & HVAC',
        });
      }
    }
  }

  console.log('Seed completed successfully.');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
