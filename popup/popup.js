/**
 * FormCat - popup/popup.js
 * Handles the profile form in the extension popup using Vault API.
 */

document.addEventListener('DOMContentLoaded', async () => {
    const statusDiv = document.getElementById('status');
    const container = document.createElement('div');
    container.id = 'popup-container';
    
    container.innerHTML = `
        <div class="field">
            <label>Master Password (to encrypt/decrypt)</label>
            <input type="password" id="master-password" placeholder="••••••••">
        </div>
        <hr style="margin: 15px 0; border: 0; border-top: 1px solid #eee;">
        <form id="vault-form">
            <div class="field">
                <label>First Name</label>
                <input type="text" id="personal-firstName" placeholder="Mohammad">
            </div>
            <div class="field">
                <label>Last Name</label>
                <input type="text" id="personal-lastName" placeholder="Tanvir">
            </div>
            <div class="field">
                <label>Email</label>
                <input type="email" id="contact-email-primary" placeholder="tanvir@example.com">
            </div>
            <div class="field">
                <label>Phone</label>
                <input type="text" id="contact-phone-primary" placeholder="017XXXXXXXX">
            </div>
            <button type="submit" style="margin-top: 10px; width: 100%;">Save to Vault</button>
        </form>
    `;
    document.body.appendChild(container);

    const form = document.getElementById('vault-form');
    const passwordInput = document.getElementById('master-password');

    // Helper to map schema path to ID
    const pathToId = (path) => path.replace(/\./g, '-');
    const idToPath = (id) => id.replace(/-/g, '.');

    // Load existing data
    async function loadData() {
        const password = passwordInput.value;
        const vault = await Vault.get('formcat_vault');
        
        if (vault) {
            let data = vault.data;
            
            // If encrypted, try to decrypt
            if (vault.isEncrypted) {
                if (!password) {
                    statusDiv.innerText = '🔑 Enter password to view data';
                    return;
                }
                data = VaultEncryption.decryptJSON(vault.data, password);
                if (!data) {
                    statusDiv.innerText = '❌ Wrong password!';
                    return;
                }
            }

            if (data) {
                document.getElementById('personal-firstName').value = data.personal?.firstName || '';
                document.getElementById('personal-lastName').value = data.personal?.lastName || '';
                document.getElementById('contact-email-primary').value = data.contact?.email?.primary || '';
                document.getElementById('contact-phone-primary').value = data.contact?.phone?.primary || '';
                statusDiv.innerText = '✅ Data loaded';
                setTimeout(() => { statusDiv.innerText = ''; }, 2000);
            }
        }
    }

    // Reload when password changes
    passwordInput.addEventListener('change', loadData);
    
    // Initial load (attempt with empty password if not encrypted)
    loadData();

    // Save data on submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const password = passwordInput.value;
        
        const rawData = {
            personal: {
                firstName: document.getElementById('personal-firstName').value,
                lastName: document.getElementById('personal-lastName').value
            },
            contact: {
                email: { primary: document.getElementById('contact-email-primary').value },
                phone: { primary: document.getElementById('contact-phone-primary').value }
            }
        };

        let dataToSave = rawData;
        let isEncrypted = false;

        if (password) {
            dataToSave = VaultEncryption.encrypt(rawData, password);
            isEncrypted = true;
        }

        await Vault.set('formcat_vault', {
            data: dataToSave,
            isEncrypted: isEncrypted,
            updatedAt: Date.now()
        });

        statusDiv.innerText = '✅ Saved to Vault!';
        setTimeout(() => { statusDiv.innerText = ''; }, 2000);
    });
});
