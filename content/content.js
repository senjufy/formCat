/**
 * FormCat - content/content.js
 * Responsible for detecting forms and input fields on the page.
 */

const INTERACTIVE_SELECTOR = 'input, select, textarea';
const SKIP_INPUT_TYPES = new Set(['button', 'submit', 'reset', 'hidden', 'checkbox', 'radio', 'file', 'image']);
const FORM_HINT_PATTERN = /sign[\s-]?up|create account|register|join|login|log[\s-]?in|account|verify|verification|otp|2fa|password|email/i;
const FIELD_HINT_PATTERN = /name|first|last|full.?name|email|mail|password|pass|phone|mobile|address|city|zip|postal|username|user|otp|code|verification/i;

function isFillableField(el) {
    if (!el || !el.tagName || el.disabled || el.readOnly) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'select' || tag === 'textarea') return true;
    if (tag !== 'input') return false;
    const type = (el.type || '').toLowerCase();
    return !SKIP_INPUT_TYPES.has(type);
}

function isSearchLikeField(el) {
    if (!el) return false;
    const type = (el.type || '').toLowerCase();
    const role = (el.getAttribute('role') || '').toLowerCase();
    const id = (el.id || '').toLowerCase();
    const name = (el.name || '').toLowerCase();
    const placeholder = (el.placeholder || '').toLowerCase();
    const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase();
    const autocomplete = (el.getAttribute('autocomplete') || '').toLowerCase();
    const haystack = `${id} ${name} ${placeholder} ${ariaLabel} ${autocomplete}`;

    return (
        type === 'search' ||
        role === 'search' ||
        role === 'searchbox' ||
        name === 'q' ||
        /(^|\W)(search|query|find)(\W|$)/.test(haystack)
    );
}

function collectFormFields(form) {
    const allFields = Array.from(document.querySelectorAll(INTERACTIVE_SELECTOR))
        .filter(isFillableField)
        .filter(field => (field.form || field.closest('form')) === form);

    const nonSearchFields = allFields.filter(field => !isSearchLikeField(field));
    return { allFields, nonSearchFields };
}

function getFieldSignalText(el) {
    if (!el) return '';
    const labelText = getFieldLabel(el);
    return [
        el.id,
        el.name,
        el.placeholder,
        el.getAttribute('aria-label'),
        el.getAttribute('autocomplete'),
        labelText
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
}

function getFieldLabel(el) {
    if (!el) return '';
    if (el.id) {
        const label = document.querySelector(`label[for="${el.id}"]`);
        if (label) return label.textContent.trim();
    }
    const parentLabel = el.closest('label');
    if (parentLabel) return parentLabel.textContent.trim();
    return '';
}

function isHighConfidenceField(el) {
    const type = (el.type || '').toLowerCase();
    if (type === 'email' || type === 'password' || type === 'tel') return true;
    return FIELD_HINT_PATTERN.test(getFieldSignalText(el));
}

function getPageFormHintsText() {
    const title = document.title || '';
    const path = window.location.pathname || '';
    const host = window.location.hostname || '';
    const heading = document.querySelector('h1, h2, [role="heading"]');
    const headingText = heading ? heading.textContent : '';

    return `${host} ${path} ${title} ${headingText}`.toLowerCase();
}

function scoreForm(form) {
    const { allFields, nonSearchFields } = collectFormFields(form);
    if (allFields.length === 0) return null;

    const hasSubmit = !!form.querySelector('button[type="submit"], input[type="submit"]');
    const hasPassword = nonSearchFields.some(field => (field.type || '').toLowerCase() === 'password');
    const hasEmail = nonSearchFields.some(field => (field.type || '').toLowerCase() === 'email');
    const hasHighConfidenceField = nonSearchFields.some(isHighConfidenceField);
    const hasLargeField = nonSearchFields.some(field => {
        const tag = field.tagName.toLowerCase();
        return tag === 'textarea' || tag === 'select';
    });
    const formHintsText = `${form.id || ''} ${form.className || ''} ${form.getAttribute('name') || ''} ${form.getAttribute('aria-label') || ''} ${form.getAttribute('action') || ''}`.toLowerCase();
    const hasFormHints = FORM_HINT_PATTERN.test(formHintsText) || FORM_HINT_PATTERN.test(getPageFormHintsText());

    let score = 0;
    if (nonSearchFields.length >= 2) score += 3;
    if (hasSubmit) score += 2;
    if (hasPassword) score += 2;
    if (hasEmail) score += 1;
    if (hasHighConfidenceField) score += 1;
    if (hasLargeField) score += 1;
    if (hasFormHints) score += 2;
    if (nonSearchFields.length === 0) score -= 4;

    const isRealForm = nonSearchFields.length > 0 && score >= 3;
    if (!isRealForm) return null;

    return {
        form,
        score,
        allFields,
        fillableFields: nonSearchFields,
        anchorField: nonSearchFields[0]
    };
}

function getStandaloneFlowContext() {
    const nonSearchFields = Array.from(document.querySelectorAll(INTERACTIVE_SELECTOR))
        .filter(isFillableField)
        .filter(field => !isSearchLikeField(field));

    if (nonSearchFields.length === 0) return null;

    const highConfidenceFields = nonSearchFields.filter(isHighConfidenceField);
    const hasPageFormHints = FORM_HINT_PATTERN.test(getPageFormHintsText());

    const qualifies =
        highConfidenceFields.length >= 2 ||
        (highConfidenceFields.length >= 1 && hasPageFormHints);

    if (!qualifies) return null;

    const anchorField = highConfidenceFields[0] || nonSearchFields[0];
    return {
        form: null,
        score: highConfidenceFields.length + (hasPageFormHints ? 2 : 0),
        allFields: nonSearchFields,
        fillableFields: highConfidenceFields.length > 0 ? highConfidenceFields : nonSearchFields,
        anchorField
    };
}

function getBestFormContext() {
    const forms = Array.from(document.querySelectorAll('form'));
    const candidates = forms
        .map(scoreForm)
        .filter(Boolean)
        .sort((a, b) => b.score - a.score || b.fillableFields.length - a.fillableFields.length);

    if (candidates[0]) return candidates[0];
    return getStandaloneFlowContext();
}

function triggerCat(context) {
    if (!context) return false;

    console.log('🐱 FormCat: Real form detected!', {
        fieldCount: context.fillableFields.length,
        score: context.score
    });

    if (window.formCat) {
        const isSameAnchor = window.formCat.context && window.formCat.context.anchorField === context.anchorField;
        window.formCat.setContext(context);
        if (!(window.formCat.state === 'active' && isSameAnchor)) {
            window.formCat.appear(context);
        }
    } else {
        window.__formCatContext = context;
        window.__formCatShouldAppear = true;
    }
    return true;
}

function scanForForms() {
    const formContext = getBestFormContext();
    if (!formContext) return false;
    return triggerCat(formContext);
}

// Initial scan
scanForForms();

// Watch for dynamically added forms (SPAs like React/Vue)
const observer = new MutationObserver((mutations) => {
    let shouldScan = false;
    for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
            if (!node || node.nodeType !== Node.ELEMENT_NODE) continue;
            const el = /** @type {Element} */ (node);
            const hasRelevantNode =
                (typeof el.matches === 'function' && (el.matches('form') || el.matches(INTERACTIVE_SELECTOR))) ||
                (typeof el.querySelector === 'function' && !!el.querySelector(`form, ${INTERACTIVE_SELECTOR}`));
            if (hasRelevantNode) {
                shouldScan = true;
                break;
            }
        }
        if (shouldScan) {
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
