/**
 * FormCat - content/form-filler.js
 * Fills detected form fields with user data.
 */

const FormFiller = {
    /**
     * Fills an array of detected fields with user data.
     * @param {Array} detectedFields - Array of { element, schemaPath }
     * @param {object} userData - Vault data object (decrypted)
     */
    fillFields(detectedFields, userData) {
        detectedFields.forEach(field => {
            const value = this.getValueFromPath(userData, field.schemaPath);
            if (value !== undefined && value !== null && value !== '') {
                this.populate(field.element, value);
            }
        });
    },

    /**
     * Resolves a path like 'personal.firstName' against the userData object.
     */
    getValueFromPath(obj, path) {
        return path.split('.').reduce((acc, part) => acc && acc[part], obj);
    },

    /**
     * Safely populates an input, select, or textarea.
     */
    populate(el, value) {
        const type = el.type ? el.type.toLowerCase() : '';

        // Handle SELECT elements
        if (el.tagName.toLowerCase() === 'select') {
            this.setSelectValue(el, value);
        } else {
            // Standard INPUT/TEXTAREA
            el.value = value;
            // Dispatch events so React/Vue/etc. pick up the changes
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        }
    },

    setSelectValue(select, value) {
        // Simple exact match
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value === value || select.options[i].text === value) {
                select.selectedIndex = i;
                break;
            }
        }
        select.dispatchEvent(new Event('change', { bubbles: true }));
    }
};

if (typeof module !== 'undefined') {
    module.exports = FormFiller;
} else {
    window.FormFiller = FormFiller;
}
