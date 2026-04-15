/**
 * FormCat - ai/patterns.js
 * Regex patterns for matching form fields to Vault Schema keys.
 */

const FieldPatterns = {
  // Mapping of [Vault Schema Path] to [Regex Patterns]
  "personal.firstName": [
    /\bfirst\s*name\b/i,
    /\bfname\b/i,
    /\bgiven\s*name\b/i
  ],
  "personal.lastName": [
    /\blast\s*name\b/i,
    /\blname\b/i,
    /\bsurname\b/i,
    /\bfamily\s*name\b/i
  ],
  "personal.middleName": [
    /\bmiddle\s*name\b/i,
    /\bmname\b/i
  ],
  "personal.dob": [
    /\bbirthday\b/i,
    /\bdob\b/i,
    /\bdate\s*of\s*birth\b/i,
    /\bbirth\s*date\b/i
  ],
  "personal.gender": [
    /\bgender\b/i,
    /\bsex\b/i
  ],
  "contact.email.primary": [
    /\bemail\b/i,
    /\be-mail\b/i,
    /\bemail\s*address\b/i
  ],
  "contact.phone.primary": [
    /\bphone\b/i,
    /\bmobile\b/i,
    /\bcell\b/i,
    /\btelephone\b/i,
    /\bcontact\s*number\b/i
  ],
  "contact.address.current.street": [
    /\bstreet\b/i,
    /\baddress\s*line\s*1\b/i,
    /\baddress\b/i
  ],
  "contact.address.current.city": [
    /\bcity\b/i,
    /\btown\b/i
  ],
  "contact.address.current.state": [
    /\bstate\b/i,
    /\bprovince\b/i,
    /\bregion\b/i
  ],
  "contact.address.current.zip": [
    /\bzip\b/i,
    /\bpostal\s*code\b/i,
    /\bpincode\b/i
  ],
  "contact.address.current.country": [
    /\bcountry\b/i,
    /\bnation\b/i
  ],
  "contact.social.linkedin": [
    /\blinkedin\b/i,
    /\blinkedin\s*profile\b/i
  ],
  "contact.social.github": [
    /\bgithub\b/i,
    /\bgithub\s*profile\b/i
  ],
  "professional.currentRole": [
    /\bcurrent\s*designation\b/i,
    /\bcurrent\s*role\b/i,
    /\bjob\s*title\b/i
  ],
  "professional.skills": [
    /\bskills\b/i,
    /\bkey\s*skills\b/i,
    /\bexpertise\b/i
  ],
  "financial.mobileBanking.bkash": [
    /\bbkash\b/i
  ],
  "financial.mobileBanking.nagad": [
    /\bnagad\b/i
  ]
};

if (typeof module !== 'undefined') {
  module.exports = FieldPatterns;
} else {
  window.FieldPatterns = FieldPatterns;
}
