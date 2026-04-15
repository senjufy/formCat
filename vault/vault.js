/**
 * FormCat - vault/vault.js
 * Manages encrypted local storage for user data.
 */

const Vault = {
    sessionPassword: null,

    setSessionPassword(password) {
        this.sessionPassword = password;
    },

    getSessionPassword() {
        return this.sessionPassword;
    },

    // Basic get from chrome.storage.local
    async get(key) {
        return new Promise((resolve) => {
            chrome.storage.local.get([key], (result) => {
                resolve(result[key]);
            });
        });
    },

    // Basic set to chrome.storage.local
    async set(key, value) {
        return new Promise((resolve) => {
            chrome.storage.local.set({ [key]: value }, () => {
                resolve();
            });
        });
    },

    // Get all vault data
    async getAll() {
        return this.get('formcat_vault') || {};
    },

    // Save/Update vault data
    async save(data) {
        const currentVault = await this.getAll() || {};
        const updatedVault = { ...currentVault, ...data };
        await this.set('formcat_vault', updatedVault);
        return updatedVault;
    }
};

// Export for use in popup and content scripts
if (typeof module !== 'undefined') {
    module.exports = Vault;
} else {
    window.Vault = Vault;
}
