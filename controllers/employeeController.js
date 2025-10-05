const Employee = require('../models/Employee');

// Get all employees
const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();
    res.json(employees);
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

// Create new employee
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
    res.json({ meesage: "Employee Updated Succesfully", updatedEmployee });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete employee
const deleteEmployee = async (req, res) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
    if (!deletedEmployee) return res.status(404).json({ msg: 'Employee not found' });
    res.json({ msg: 'Employee deleted Succesfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee
};
