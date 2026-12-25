export function textValue(value) {
    return Array.isArray(value) ? value.join(', ') : value;
}
export const conditionOptions = (field)=>field?.type === 'checkbox' ? {
        yes: 'Có',
        no: 'Không'
    } : field?.options || {};
export const conditionSources = (fields, fieldId)=>fields.filter((field)=>field.id !== fieldId && !field.hidden && !field.when?.length && Object.keys(conditionOptions(field)).length > 0);
