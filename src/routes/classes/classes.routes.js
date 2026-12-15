import express from 'express';
import { z } from 'zod';
const router = express.Router();


import { requireAuth, requireRole } from '../../middleware/auth.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { getClasses , createNewClassAndType, createNewClass, createNewClassType, getClassById} from './classes.service.js';

const filterSchema = z.object({
    from: z.string().optional().transform(val => val ? new Date(val) : undefined),
    to: z.string().optional().transform(val => val ? new Date(val) : undefined),
    status: z.enum(['active', 'cancelled', 'expired']).optional().default('active')
}).refine(q => !q.from || !q.to || q.to>=q.from, {
    message: 'to date must be greater than from date'
});
const classFields = {
    start_time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'HH:MM'),
    end_time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'HH:MM'),
    class_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'),
    capacity: z.number().int().positive()

};

const newClassSchema = z.object({
    ...classFields,
    class_type: z.number().int().positive()
}).refine(q => q.start_time < q.end_time, {
    message: 'start time must be before end time'
});

const newOneOfClassSchema = z.object({
    ...classFields,
    name: z.string().min(1),
    description: z.string().optional(),
    image: z.string().min(1),
    credit: z.boolean().optional().default(false)
}).refine(q => q.start_time < q.end_time, {
    message: 'start time must be before end time'
});

// new class - creates a class type and class
router.post('/newClassAndType', 
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req, res) => {
    const {name, description, image, credit, ...classData} = newOneOfClassSchema.parse(req.body);
    const newClass = /** @type {import('../../model/payload.d.ts').NewClass} */ (classData);
    /** @type {import('../../model/payload.d.ts').NewClassType} */
    const newClassType = {
        name,
        description: description ?? null,
        image,
        credit
    };
    const {classTypeRow, classRow} = await createNewClassAndType(newClass, newClassType);
    return res.status(201).json({
        classType: classTypeRow,
        class: classRow
    });
    
}));


//new class type
router.post('/newClassType', 
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req, res) => {
    const {name, description, image, credit} = req.body;
    const newClassType = /** @type {import('../../model/payload.d.ts').NewClassType} */ ({
        name,
        description: description ?? null,
        image,
        credit
    });
    const classTypeRow = await createNewClassType(newClassType);
    return res.status(201).json({
        classType: classTypeRow
    });

}));

//create new class(es)
router.post('/', 
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req, res) => {
        const items = /** @type {import('../../model/payload').NewClass[]} */ 
        z.array(newClassSchema).min(1).max(100).parse(
            Array.isArray(req.body) ? req.body : [req.body]
        );
        const classRows = await createNewClass(items);
        return res.status(201).json({
            classes: classRows
        });
    }));

// get classes based on filters
router.get('/', requireAuth, asyncHandler(async (req, res) => {
    const q = filterSchema.parse(req.query);
    const from = q.from ?? new Date();
    //potential validations for anybody other than admin using unwanted filters.
    const classes = await getClasses(/** @type {import('../../model/payload.d.ts').ClassFilters} */({
        from_date: from,
        to_date: q.to,
        status: q.status
    }));
    return res.status(200).json({
        classes
    });
}));

router.get('/:id', requireAuth, asyncHandler(async (req, res) => {
    const {id} = req.params;
    const classRow = await getClassById(Number(id));
    return res.status(200).json({
        class: classRow
    });
}));



export default router;
