/**
 * FormCat - popup/popup.js
 * Handles the profile form in the extension popup.
 */

document.addEventListener('DOMContentLoaded', async () => {
    const statusDiv = document.getElementById('status');
    const form = document.createElement('form');
    form.id = 'profile-form';
    form.innerHTML = `
        <div class="field">
            <label>Full Name</label>
            <input type="text" id="name" placeholder="Mohammad Tanvir">
        </div>
        <div class="field">
            <label>Email</label>
            <input type="email" id="email" placeholder="tanvir@example.com">
        </div>
        <div class="field">
            <label>Phone</label>
            <input type="text" id="phone" placeholder="017XXXXXXXX">
        </div>
        <button type="submit" style="margin-top: 10px; width: 100%;">Save Profile</button>
    `;
    document.body.appendChild(form);

    // Load existing data
    const vaultData = await chrome.storage.local.get(['profile']);
    if (vaultData.profile) {
        document.getElementById('name').value = vaultData.profile.name || '';
        document.getElementById('email').value = vaultData.profile.email || '';
        document.getElementById('phone').value = vaultData.profile.phone || '';
    }

    // Save data on submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const profile = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
        };

        await chrome.storage.local.set({ profile });
        statusDiv.innerText = '✅ Saved locally!';
        setTimeout(() => { statusDiv.innerText = ''; }, 2000);
    });
});
