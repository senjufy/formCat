/**
 * FormCat - content/content.js
 * Responsible for detecting forms and input fields on the page.
 */

const INTERACTIVE_SELECTOR = 'input, select, textarea';
const SKIP_INPUT_TYPES = new Set(['button', 'submit', 'reset', 'hidden', 'checkbox', 'radio', 'file', 'image']);
const ALLOW_PAGE_HINT_PATTERN = /sign[\s-]?up|create account|register|join|login|log[\s-]?in|checkout|billing|shipping|profile|contact|apply|application|verify|verification|otp|onboard|resume|cv|account/i;
const ALLOW_FIELD_HINT_PATTERN = /first.?name|last.?name|full.?name|name|email|mail|password|pass|phone|mobile|address|city|state|zip|postal|country|username|dob|birth|verification|otp|cardholder|company/i;
const DENY_PAGE_HINT_PATTERN = /search|filter|dashboard|console|query|sql|phpmyadmin|grafana|kibana|prometheus|logs|debug|report|analytics|settings|config|configuration|pipeline|deploy|terminal|command/i;
const DENY_FIELD_HINT_PATTERN = /search|query|filter|keyword|regex|pattern|where|sql|sort|order by|offset|limit|aggregation|api.?key|secret|token|command|script|expression/i;
const TOOLING_CONTAINER_SELECTOR = '.monaco-editor, .CodeMirror, [data-testid*="sql"], [data-testid*="query"], [data-test*="query"]';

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
    return ALLOW_FIELD_HINT_PATTERN.test(getFieldSignalText(el));
}

function getPageContextText() {
    const title = document.title || '';
    const path = window.location.pathname || '';
    const host = window.location.hostname || '';
    const heading = document.querySelector('h1, h2, [role="heading"]');
    const headingText = heading ? heading.textContent : '';

    return `${host} ${path} ${title} ${headingText}`.toLowerCase();
}

function countMatchingFields(fields, pattern) {
    return fields.reduce((count, field) => count + (pattern.test(getFieldSignalText(field)) ? 1 : 0), 0);
}

function scoreForm(form) {
    const { allFields, nonSearchFields } = collectFormFields(form);
    if (allFields.length === 0) return null;

    const pageContextText = getPageContextText();
    const formHintsText = `${form.id || ''} ${form.className || ''} ${form.getAttribute('name') || ''} ${form.getAttribute('aria-label') || ''} ${form.getAttribute('action') || ''}`.toLowerCase();
    const formAndPageText = `${formHintsText} ${pageContextText}`;
    const hasSubmit = !!form.querySelector('button[type="submit"], input[type="submit"]');
    const hasPassword = nonSearchFields.some(field => (field.type || '').toLowerCase() === 'password');
    const hasEmail = nonSearchFields.some(field => (field.type || '').toLowerCase() === 'email');
    const allowFieldMatches = countMatchingFields(nonSearchFields, ALLOW_FIELD_HINT_PATTERN);
    const denyFieldMatches = countMatchingFields(allFields, DENY_FIELD_HINT_PATTERN);
    const hasAllowPageHints = ALLOW_PAGE_HINT_PATTERN.test(formAndPageText);
    const hasDenyPageHints = DENY_PAGE_HINT_PATTERN.test(formAndPageText);
    const hasToolingAncestor = !!form.closest(TOOLING_CONTAINER_SELECTOR);

    let allowScore = 0;
    if (nonSearchFields.length >= 2) allowScore += 2;
    if (hasSubmit) allowScore += 1;
    if (hasPassword) allowScore += 3;
    if (hasEmail) allowScore += 2;
    if (hasAllowPageHints) allowScore += 2;
    allowScore += Math.min(3, allowFieldMatches);

    let denyScore = 0;
    if (nonSearchFields.length === 0) denyScore += 4;
    denyScore += Math.min(4, denyFieldMatches);
    if (hasDenyPageHints) denyScore += 3;
    if (hasToolingAncestor) denyScore += 3;

    const isRealForm =
        nonSearchFields.length > 0 &&
        allowScore >= 4 &&
        allowScore >= denyScore + 2;
    if (!isRealForm) return null;

    return {
        form,
        score: allowScore - denyScore,
        allFields,
        fillableFields: nonSearchFields,
        anchorField: nonSearchFields[0]
    };
}

function getStandaloneFlowContext() {
    const allFields = Array.from(document.querySelectorAll(INTERACTIVE_SELECTOR))
        .filter(isFillableField)
        .filter(field => !field.closest(TOOLING_CONTAINER_SELECTOR));
    const nonSearchFields = allFields.filter(field => !isSearchLikeField(field));

    if (nonSearchFields.length === 0) return null;

    const pageText = getPageContextText();
    const highConfidenceFields = nonSearchFields.filter(isHighConfidenceField);
    const allowFieldMatches = countMatchingFields(nonSearchFields, ALLOW_FIELD_HINT_PATTERN);
    const denyFieldMatches = countMatchingFields(allFields, DENY_FIELD_HINT_PATTERN);
    const hasAllowPageHints = ALLOW_PAGE_HINT_PATTERN.test(pageText);
    const hasDenyPageHints = DENY_PAGE_HINT_PATTERN.test(pageText);

    let allowScore = 0;
    if (highConfidenceFields.length >= 1) allowScore += 2;
    if (highConfidenceFields.length >= 2) allowScore += 2;
    if (hasAllowPageHints) allowScore += 2;
    allowScore += Math.min(3, allowFieldMatches);

    let denyScore = 0;
    denyScore += Math.min(4, denyFieldMatches);
    if (hasDenyPageHints) denyScore += 3;

    if (allowScore < 4 || allowScore < denyScore + 2) return null;

    const anchorField = highConfidenceFields[0] || nonSearchFields[0];
    return {
        form: null,
        score: allowScore - denyScore,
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
