import { query } from '../../db/pool.js';
import { transaction } from '../../middleware/transaction.js';
/**
 * 
 * @param {import('../../model/payload.d.ts').ClassFilters} filters 
 * @returns 
 */
const getClasses = async (filters)=>{
    /** @type {string[]} */
    const parms = [];
    /** @type {string[]} */
    const whereClause = [];
    /**
     * @param {string} sqlQuery
     * @param {any} parm
     */
    const add = (sqlQuery, parm) =>{
        parms.push(parm);
        whereClause.push(sqlQuery.replace('?', `$${parms.length}`));
    }
    if(filters.from_date){
        add('class_date >= ?', filters.from_date);
    }
    if(filters.to_date){
        add('class_date <= ?', filters.to_date);
    }
    if(filters.status){
        add('status = ?', filters.status);
    }
    const q = 'SELECT c.id, c.class_type, ct.name, c.class_date, c.start_time, c.end_time, c.capacity, ct.credit FROM class c '+
    'JOIN class_type ct ON c.class_type = ct.id WHERE '+whereClause.join(' AND ');
    const {rows} = await query(q, parms);
    return rows;
}

/**
 * 
 * @param {import('../../model/payload.d.ts').NewClass[]} classDataList 
 * @returns {Promise<import('../../model/entity.d.ts').Class[]>}
 */
const createNewClass = async (classDataList)=>{
    const {rows} = await query(
        'INSERT INTO class (class_type, start_time, end_time, class_date, capacity)'+
        ' SELECT class_type, start_time, end_time, class_date, capacity FROM '+
        ' json_to_recordset($1::json) AS x(class_type bigint, start_time time, end_time time, class_date date, capacity int)'+
        ' RETURNING *',
        [JSON.stringify(classDataList)]
    )
    return rows;
}
/**
 * 
 * @param {import('../../model/payload.d.ts').NewClassType} classType 
 * @returns 
 */
const createNewClassType = async (classType, client = {query})=>{
    const {rows} = await client.query(
        'INSERT INTO class_type (name, description, image, credit)'+
        ' VALUES ($1, $2, $3, $4) RETURNING *',
        [classType.name, classType.description, classType.image, classType.credit]
    );
    return rows[0];
}
/**
 * 
 * @param {import('../../model/payload.d.ts').NewClass} classData
 * @param {import('../../model/payload.d.ts').NewClassType} classType
 */
const createNewClassAndType = async (classData, classType)=>{
    return await transaction(async (client) =>{
        const classTypeRow = await createNewClassType(classType,client);
        const {rows: classRows} = await query(
            'INSERT INTO class (class_type, start_time, end_time, class_date, capacity)'+
            ' VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [ classTypeRow.id, classData.start_time, classData.end_time, classData.class_date, classData.capacity]
        );
        const classRow = classRows[0];
        return {classTypeRow, classRow};
    });
    

}

/**
 * 
 * @param {number} id 
 * @returns 
 */
const getClassById = async (id)=>{
    const {rows} = await query(
        'SELECT c.id, c.class_type, ct.name, ct.description, ct.image, c.class_date, c.start_time, c.end_time, c.capacity, ct.credit FROM class c '+
        'JOIN class_type ct ON c.class_type = ct.id WHERE c.id = $1',
        [id]
    );
    return rows[0];
}

export {
    getClasses,
    createNewClass,
    createNewClassAndType,
    createNewClassType,
    getClassById
}