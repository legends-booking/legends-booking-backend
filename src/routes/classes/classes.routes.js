const express = require('express');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');
const { transaction } = require('../../middleware/transaction');
const validateNewClass = require('./classes.validation');

const router = express.Router();

router.post('/', 
    requireAuth, 
    requireRole('admin'), 
    asyncHandler(async (req, res) => {
        const items = Array.isArray(req.body) ? req.body : [req.body];
        
        const { class_type, start_time, end_time, class_date, capacity } = req.body;
        /** @type {import('../../model/db').Class} */
        const newClass = {
            id: -1,
            status: 'active',
            created_at: new Date(),
            class_type,
            start_time,
            end_time,
            class_date,
            capacity
        };
        await validateNewClass(newClass);

    }));



module.exports = router;
