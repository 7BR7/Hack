const Building = require('../models/Building');
const Department = require('../models/Department');
const Floor = require('../models/Floor');
const Classroom = require('../models/Classroom');
const Booking = require('../models/Booking');
const MaintenanceIssue = require('../models/MaintenanceIssue');
const WorkOrder = require('../models/WorkOrder');
const asyncHandler = require('../utils/asyncHandler');

const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const [
    totalBuildings,
    totalDepartments,
    totalFloors,
    totalClassrooms,
    freeClassrooms,
    busyClassrooms,
    reservedClassrooms,
    maintenanceClassrooms,
    totalComplaints,
    criticalComplaints,
    resolvedComplaints,
    pendingWorkOrders,
    deptDistribution,
    monthlyBookings,
    categoryDistribution,
  ] = await Promise.all([
    Building.countDocuments({ isActive: true }),
    Department.countDocuments({ isActive: true }),
    Floor.countDocuments({ isActive: true }),
    Classroom.countDocuments({ isActive: true }),
    Classroom.countDocuments({ isActive: true, status: 'available' }),
    Classroom.countDocuments({ isActive: true, status: 'occupied' }),
    Classroom.countDocuments({ isActive: true, status: 'reserved' }),
    Classroom.countDocuments({ isActive: true, status: 'under_maintenance' }),
    MaintenanceIssue.countDocuments(),
    MaintenanceIssue.countDocuments({ priority: 'Critical', status: { $nin: ['RESOLVED', 'CLOSED'] } }),
    MaintenanceIssue.countDocuments({ status: { $in: ['RESOLVED', 'CLOSED'] } }),
    WorkOrder.countDocuments({ status: { $in: ['OPEN', 'ACCEPTED', 'IN_PROGRESS'] } }),
    Classroom.aggregate([
      { $match: { isActive: true, department: { $ne: null } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'dept',
        },
      },
      { $unwind: '$dept' },
      { $project: { name: '$dept.shortName', fullName: '$dept.name', count: 1 } },
    ]),
    Booking.aggregate([
      { $match: { status: 'CONFIRMED' } },
      {
        $group: {
          _id: { $substr: ['$date', 0, 7] },
          bookings: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { month: '$_id', bookings: 1, _id: 0 } },
    ]),
    MaintenanceIssue.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { category: '$_id', count: 1, _id: 0 } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      summary: {
        totalBuildings,
        totalDepartments,
        totalFloors,
        totalClassrooms,
        freeClassrooms,
        busyClassrooms,
        reservedClassrooms,
        maintenanceClassrooms,
        totalComplaints,
        criticalComplaints,
        resolvedComplaints,
        pendingWorkOrders,
      },
      charts: {
        departmentDistribution: deptDistribution,
        monthlyBookingTrends: monthlyBookings,
        maintenanceCategoryDistribution: categoryDistribution,
        classroomUtilization: [
          { name: 'Available', value: freeClassrooms },
          { name: 'Occupied', value: busyClassrooms },
          { name: 'Reserved', value: reservedClassrooms },
          { name: 'Maintenance', value: maintenanceClassrooms },
        ],
      },
    },
  });
});

module.exports = { getAdminAnalytics };
