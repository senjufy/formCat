/**
 * FormCat - content/form-reader.js
 * Detects form fields and matches them to Vault Schema keys.
 */

const FormReader = {
    /**
     * Scans the page for all fillable input fields.
     * @returns {Array} - Array of field objects { element, schemaPath, label }
     */
    scanFields() {
        const inputs = document.querySelectorAll('input, select, textarea');
        const detectedFields = [];

        inputs.forEach(input => {
            // Skip hidden, button-like, or irrelevant fields
            if (this.shouldSkip(input)) return;

            const schemaPath = this.detectSchemaPath(input);
            if (schemaPath) {
                detectedFields.push({
                    element: input,
                    schemaPath: schemaPath,
                    label: this.getLabel(input)
                });
            }
        });

        return detectedFields;
    },

    shouldSkip(el) {
        const type = el.type ? el.type.toLowerCase() : '';
        const skipTypes = ['button', 'submit', 'reset', 'hidden', 'checkbox', 'radio', 'file', 'image'];
        if (skipTypes.includes(type)) return true;
        if (el.disabled || el.readOnly) return true;
        return false;
    },

    /**
     * Tries to identify a field using its attributes and FieldPatterns.
     * @param {HTMLElement} el 
     * @returns {string|null} - Vault schema path (e.g., 'personal.firstName')
     */
    detectSchemaPath(el) {
        // Collect all potential "signals" from the element
        const signals = [
            el.id,
            el.name,
            el.placeholder,
            el.getAttribute('aria-label'),
            this.getLabel(el)
        ].filter(s => !!s);

        // Check each schema path in FieldPatterns
        for (const [path, patterns] of Object.entries(FieldPatterns)) {
            for (const pattern of patterns) {
                for (const signal of signals) {
                    if (pattern.test(signal)) {
                        return path;
                    }
                }
            }
        }

        return null;
    },

    /**
     * Attempts to find a text label associated with an element.
     */
    getLabel(el) {
        // 1. Check for <label for="id">
        if (el.id) {
            const label = document.querySelector(`label[for="${el.id}"]`);
            if (label) return label.innerText.trim();
        }

        // 2. Check for parent <label>
        const parentLabel = el.closest('label');
        if (parentLabel) return parentLabel.innerText.trim();

        // 3. Fallback to previous sibling or parent header if needed (skipped for simplicity)
        return '';
    }
};

if (typeof module !== 'undefined') {
    module.exports = FormReader;
} else {
    window.FormReader = FormReader;
}
