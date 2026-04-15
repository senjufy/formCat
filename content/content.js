/**
 * FormCat - content/content.js
 * Responsible for detecting forms and input fields on the page.
 */

const FORM_DETECTION_THRESHOLD = 3;

function scanForForms() {
    const inputs = document.querySelectorAll('input:not([type="hidden"]), select, textarea');
    
    // Check for 3+ fields OR specifically Name + Email (common 2-field case worth handling)
    const hasEnoughFields = inputs.length >= FORM_DETECTION_THRESHOLD;
    
    const hasNameField = Array.from(inputs).some(input => 
        /name|firstname|lastname/i.test(input.name || input.id || input.placeholder)
    );
    const hasEmailField = Array.from(inputs).some(input => 
        /email/i.test(input.type || input.name || input.id || input.placeholder)
    );

    if (hasEnoughFields || (hasNameField && hasEmailField)) {
        console.log('🐱 FormCat: Form detected!', {
            fieldCount: inputs.length,
            hasName: hasNameField,
            hasEmail: hasEmailField
        });
        
        // Trigger cat appearance
        if (window.formCat) {
            window.formCat.appear();
        } else {
            window.__formCatShouldAppear = true;
        }
        return true;
    }
    return false;
}

// Initial scan
scanForForms();

// Watch for dynamically added forms (SPAs like React/Vue)
const observer = new MutationObserver((mutations) => {
    let shouldScan = false;
    for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
            shouldScan = true;
            break;
        }
    }
    if (shouldScan) {
        scanForForms();
    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});
