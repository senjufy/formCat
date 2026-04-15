# FormCat Phase 2 Testing Guide 🐱

This document explains how to verify the core functional and security features implemented in Phase 2.

## 1. Setup
1.  Open Chrome and go to `chrome://extensions`.
2.  Find **FormCat** and click the **Reload** icon to ensure all new scripts are loaded.
3.  Ensure you have some "test forms" ready. You can use any website with a signup form or create a local HTML file with standard inputs.

---

## 2. Vault Security & Master Password
**Goal:** Verify that user data is encrypted and requires a password to access.

1.  **Open the Popup:** Click the FormCat icon in your extension toolbar.
2.  **Set a Password:** Enter a "Master Password" (e.g., `meow123`).
3.  **Fill Data:** Fill in the First Name, Last Name, Email, and Phone fields.
4.  **Save:** Click **Save to Vault**.
    *   *Expected:* Status should show "✅ Saved to Vault!".
5.  **Verify Encryption:**
    *   Close the popup and reopen it.
    *   The fields should be empty initially, and status should say "🔑 Enter password to view data".
    *   Enter the **wrong** password -> *Expected:* "❌ Wrong password!".
    *   Enter the **correct** password -> *Expected:* Data should decrypt and populate the fields.

---

## 3. Rule-Based Autofill
**Goal:** Verify that the cat recognizes fields based on the patterns we defined.

1.  **Find a Form:** Go to a page with fields like "First Name", "Email", etc. (e.g., a Google Form or a Contact Page).
2.  **Wait for the Cat:** The cat should appear near the first field.
3.  **Trigger Fill:**
    *   Click the Cat to open the bubble menu.
    *   Click **Fill This Form**.
4.  **Password Prompt (If Locked):**
    *   If you haven't entered your password in this session, a prompt will appear: "🐱 Vault is locked! Enter Master Password:".
    *   Enter your password.
5.  **Check Results:**
    *   *Expected:* The fields that match our `ai/patterns.js` (FirstName, LastName, Email, Phone) should be instantly filled with the data you saved in the popup.
    *   *Expected:* The cat should say: "🐱 Purr-fect! Filled X fields."

---

## 4. "Teach Mode" (Manual Mapping)
**Goal:** Verify that you can manually map an unrecognized field.

1.  **Find an Unknown Field:** Find an input field that the cat *didn't* fill (e.g., a field named "Nickname" or something not in our default patterns).
2.  **Activate Teach Mode:**
    *   Click the Cat -> Click **Teach Me a Field**.
    *   *Expected:* Your mouse cursor should change to a **crosshair**.
3.  **Select the Field:** Click on the input field you want to teach.
4.  **Map it:**
    *   A small UI should appear above the field.
    *   Select a value from the dropdown (e.g., "Personal -> First Name").
    *   Click **Save**.
5.  **Verify:**
    *   *Expected:* The cat should say "🐱 Purr-fect! Mapped to personal.firstName".
    *   *Expected:* The field should automatically fill with your First Name from the vault.

---

## 5. Troubleshooting / Common Issues
*   **Cat doesn't appear:** Make sure the page has at least 3 input fields or an Email + Name field combination.
*   **Fields don't fill:** Check the popup to ensure you actually saved data into those specific fields.
*   **"No fields recognized":** The field's ID, Name, or Placeholder might not match any regex in `ai/patterns.js`. Use **Teach Mode** to fix this!
