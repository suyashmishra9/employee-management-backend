const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const router = express.Router();
const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  restoreEmployee,
  hardDeleteEmployee,
  getEmployeeStats,
} = require('../controllers/employeeController');

// Shared validation middleware to send 422 on validation errors
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  next();
};

// List with advanced query
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('sort').optional().isString(),
    query('q').optional().isString(),
    query('position').optional().isString(),
    query('includeDeleted').optional().isBoolean().toBoolean(),
    handleValidation,
  ],
  getEmployees
);

// Place specific routes before dynamic :id route
router.get('/stats/positions', getEmployeeStats);
router.get('/:id', [param('id').isMongoId(), handleValidation], getEmployeeById);

router.post(
  '/',
  [
    body().custom((value) => Array.isArray(value) || typeof value === 'object').withMessage('Body must be object or array'),
    body('name').if(body().isObject()).notEmpty().withMessage('name is required'),
    body('email').if(body().isObject()).isEmail().withMessage('valid email required'),
    body('position').if(body().isObject()).notEmpty().withMessage('position is required'),
    handleValidation,
  ],
  createEmployee
);

router.put(
  '/:id',
  [
    param('id').isMongoId(),
    body('name').optional().isString().notEmpty(),
    body('email').optional().isEmail(),
    body('position').optional().isString().notEmpty(),
    handleValidation,
  ],
  updateEmployee
);

router.delete('/:id', [param('id').isMongoId(), handleValidation], deleteEmployee);
router.post('/:id/restore', [param('id').isMongoId(), handleValidation], restoreEmployee);
router.delete('/:id/hard', [param('id').isMongoId(), handleValidation], hardDeleteEmployee);

module.exports = router;
