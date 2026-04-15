/**
 * FormCat - vault/encryption.js
 * Wrapper for CryptoJS to provide simple encrypt/decrypt functions.
 */

const VaultEncryption = {
    /**
     * Encrypts a string or object using a master password.
     * @param {string|object} data - The data to encrypt.
     * @param {string} password - The master password.
     * @returns {string} - The encrypted string (Base64).
     */
    encrypt(data, password) {
        if (typeof data === 'object') {
            data = JSON.stringify(data);
        }
        return CryptoJS.AES.encrypt(data, password).toString();
    },

    /**
     * Decrypts an encrypted string using a master password.
     * @param {string} encryptedData - The encrypted string.
     * @param {string} password - The master password.
     * @returns {string|null} - The decrypted string, or null if decryption fails.
     */
    decrypt(encryptedData, password) {
        try {
            const bytes = CryptoJS.AES.decrypt(encryptedData, password);
            const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
            if (!decryptedData) return null;
            return decryptedData;
        } catch (e) {
            console.error("Decryption failed:", e);
            return null;
        }
    },

    /**
     * Decrypts and parses as JSON.
     * @param {string} encryptedData 
     * @param {string} password 
     * @returns {object|null}
     */
    decryptJSON(encryptedData, password) {
        const decrypted = this.decrypt(encryptedData, password);
        if (!decrypted) return null;
        try {
            return JSON.parse(decrypted);
        } catch (e) {
            console.error("JSON parse failed after decryption:", e);
            return null;
        }
    }
};

if (typeof module !== 'undefined') {
    module.exports = VaultEncryption;
} else {
    window.VaultEncryption = VaultEncryption;
}
