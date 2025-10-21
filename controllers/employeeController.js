const Employee = require('../models/Employee');

// Get employees with pagination, filtering, sorting, and text search
const getEmployees = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      q, // text search query
      position,
      includeDeleted = 'false',
    } = req.query;

    const numericPage = Math.max(parseInt(page, 10) || 1, 1);
    const numericLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

    const filter = {};
    if (q) {
      filter.$text = { $search: q };
    }
    if (position) {
      filter.position = position;
    }
    if (includeDeleted !== 'true') {
      filter.isDeleted = false;
    }

    const query = Employee.find(filter);
    const totalPromise = Employee.countDocuments(filter);
    const resultsPromise = query
      .sort(sort)
      .skip((numericPage - 1) * numericLimit)
      .limit(numericLimit);

    const [total, results] = await Promise.all([totalPromise, resultsPromise]);

    res.json({
      data: results,
      meta: {
        page: numericPage,
        limit: numericLimit,
        total,
        totalPages: Math.ceil(total / numericLimit) || 1,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single employee
const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ msg: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new employee (supports array bulk create)
const createEmployee = async (req, res) => {
  try {
    const payload = req.body;

    if (Array.isArray(payload)) {
      const savedEmployees = await Employee.insertMany(payload, { ordered: true });
      return res.status(200).json({ message: "Employees created successfully", data: savedEmployees });
    } else {
      const { name, email, position } = payload;

      const existing = await Employee.findOne({ email });
      if (existing) {
        return res.status(400).json({ error: "Email already exists" });
      }

      const newEmployee = new Employee({ name, email, position });
      const savedEmployee = await newEmployee.save();
      return res.status(200).json({ message: "Employee created successfully", data: savedEmployee });
    }
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};


// Update employee
const updateEmployee = async (req, res) => {
  try {
    const { name, email, position } = req.body;
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      { name, email, position },
      { new: true, runValidators: true }
    );
    if (!updatedEmployee) return res.status(404).json({ msg: 'Employee not found' });
    res.json({ message: "Employee updated successfully", data: updatedEmployee });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Soft delete employee
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!employee) return res.status(404).json({ msg: 'Employee not found' });
    res.json({ message: 'Employee soft deleted successfully', data: employee });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Restore soft-deleted employee
const restoreEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { isDeleted: false, deletedAt: null },
      { new: true }
    );
    if (!employee) return res.status(404).json({ msg: 'Employee not found' });
    res.json({ message: 'Employee restored successfully', data: employee });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Hard delete employee permanently
const hardDeleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ msg: 'Employee not found' });
    res.json({ message: 'Employee permanently deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Stats endpoint: counts per position
const getEmployeeStats = async (req, res) => {
  try {
    const includeDeleted = req.query.includeDeleted === 'true';
    const matchStage = includeDeleted ? {} : { isDeleted: false };
    const stats = await Employee.aggregate([
      { $match: matchStage },
      { $group: { _id: '$position', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ data: stats.map((s) => ({ position: s._id, count: s.count })) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  restoreEmployee,
  hardDeleteEmployee,
  getEmployeeStats,
};
