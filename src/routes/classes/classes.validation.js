/**
 * @param {import('../../model/entity.d.ts').Class} classPayload
 * @returns {Promise<void>}
 */
const validateNewClass = async(classPayload) => {
    // check if a class already exists for the same type at the same time
    // end time > start time
    // capacity >0
    // class not in past
}

module.exports = validateNewClass;