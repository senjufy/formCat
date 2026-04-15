/**
 * FormCat - content/teach-mode.js
 * Allows users to manually map a field to a Vault path if detection fails.
 */

const TeachMode = {
    isActive: false,
    selectedElement: null,

    /**
     * Toggles Teach Mode on/off.
     */
    toggle() {
        if (this.isActive) {
            this.deactivate();
        } else {
            this.activate();
        }
    },

    activate() {
        this.isActive = true;
        document.body.style.cursor = 'crosshair';
        this.showToast('🐱 Teach Mode: Click a field to map it!');
        
        // Add listeners for clicking fields
        document.addEventListener('click', this.handleFieldClick, true);
    },

    deactivate() {
        this.isActive = false;
        document.body.style.cursor = 'default';
        document.removeEventListener('click', this.handleFieldClick, true);
        this.removeMappingUI();
    },

    handleFieldClick: (e) => {
        const el = e.target;
        if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) {
            e.preventDefault();
            e.stopPropagation();
            TeachMode.showMappingUI(el);
        } else if (TeachMode.isActive && !el.closest('.formcat-teach-ui')) {
            // Clicked outside fields and UI, maybe deactivate?
            // For now, just keep it active.
        }
    },

    showMappingUI(el) {
        this.selectedElement = el;
        this.removeMappingUI();

        const ui = document.createElement('div');
        ui.className = 'formcat-teach-ui';
        // Add basic styles directly or via cat.css (I'll add to cat.css later)
        Object.assign(ui.style, {
            position: 'absolute',
            top: (window.scrollY + el.getBoundingClientRect().top - 150) + 'px',
            left: (window.scrollX + el.getBoundingClientRect().left) + 'px',
            background: 'white',
            border: '2px solid #ff9dcc',
            borderRadius: '12px',
            padding: '16px',
            zIndex: '1000000',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            width: '250px',
            fontFamily: 'sans-serif'
        });

        ui.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 8px; color: #333;">🐱 What is this field?</div>
            <select id="formcat-path-select" style="width: 100%; padding: 8px; margin-bottom: 12px; border-radius: 6px; border: 1px solid #ddd;">
                <option value="">-- Select Field --</option>
                <optgroup label="Personal">
                    <option value="personal.firstName">First Name</option>
                    <option value="personal.lastName">Last Name</option>
                    <option value="personal.dob">Date of Birth</option>
                </optgroup>
                <optgroup label="Contact">
                    <option value="contact.email.primary">Email (Primary)</option>
                    <option value="contact.phone.primary">Phone (Primary)</option>
                    <option value="contact.address.current.street">Street Address</option>
                </optgroup>
                <optgroup label="Financial">
                    <option value="financial.mobileBanking.bkash">bKash Number</option>
                </optgroup>
            </select>
            <div style="display: flex; gap: 8px;">
                <button id="formcat-save-mapping" style="flex: 1; padding: 8px; background: #ff9dcc; border: none; border-radius: 6px; cursor: pointer; color: white; font-weight: bold;">Save</button>
                <button id="formcat-cancel-teach" style="flex: 1; padding: 8px; background: #eee; border: none; border-radius: 6px; cursor: pointer;">Cancel</button>
            </div>
        `;

        document.body.appendChild(ui);

        ui.querySelector('#formcat-save-mapping').onclick = () => {
            const path = ui.querySelector('#formcat-path-select').value;
            if (path) {
                this.saveMapping(el, path);
            }
            this.deactivate();
        };

        ui.querySelector('#formcat-cancel-teach').onclick = () => {
            this.deactivate();
        };
    },

    removeMappingUI() {
        const existing = document.querySelector('.formcat-teach-ui');
        if (existing) existing.remove();
    },

    saveMapping(el, path) {
        // In a real version, we'd store a selector -> path map in chrome.storage
        // For now, let's just populate it and show success.
        this.showToast(`🐱 Purr-fect! Mapped to ${path}`);
        
        // Optionally trigger a fill for this specific field if data exists
        if (window.Vault) {
            window.Vault.get('formcat_vault').then(vault => {
                if (vault && vault.data) {
                    const value = FormFiller.getValueFromPath(vault.data, path);
                    if (value) FormFiller.populate(el, value);
                }
            });
        }
    },

    showToast(msg) {
        // Simple toast implementation (can be improved)
        console.log(msg);
        // Dispatch event to show in cat speech bubble if possible
        if (window.formCat) {
            window.formCat.speak(msg);
        }
    }
};

if (typeof module !== 'undefined') {
    module.exports = TeachMode;
} else {
    window.TeachMode = TeachMode;
}
