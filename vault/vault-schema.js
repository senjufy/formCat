/**
 * FormCat - vault/vault-schema.js
 * The "Single Source of Truth" data structure for all form fields.
 */

const VaultSchema = {
  personal: {
    firstName: "",
    lastName: "",
    middleName: "",
    dob: "",
    gender: "",
    religion: "",
    nationality: "",
    nid: "",
    passport: "",
    tin: ""
  },
  contact: {
    phone: {
      primary: "",
      secondary: "",
      whatsapp: ""
    },
    email: {
      primary: "",
      secondary: ""
    },
    address: {
      current: {
        street: "",
        city: "",
        state: "",
        zip: "",
        country: ""
      },
      permanent: {
        street: "",
        city: "",
        state: "",
        zip: "",
        country: ""
      }
    },
    social: {
      linkedin: "",
      github: "",
      twitter: "",
      website: ""
    }
  },
  professional: {
    currentRole: "",
    experience: [], // Array of { company, role, duration, description }
    skills: [], // Array of strings
    expectedSalary: "",
    references: [] // Array of { name, contact, relation }
  },
  education: {
    ssc: {
      institution: "",
      group: "",
      result: "",
      year: ""
    },
    hsc: {
      institution: "",
      group: "",
      result: "",
      year: ""
    },
    university: {
      institution: "",
      degree: "",
      department: "",
      result: "",
      year: ""
    },
    certifications: [] // Array of { name, issuer, year }
  },
  financial: {
    bank: {
      bankName: "",
      accountName: "",
      accountNumber: "",
      routingNumber: ""
    },
    mobileBanking: {
      bkash: "",
      nagad: "",
      rocket: ""
    }
  },
  customFields: {}, // Map of { label: value }
  profiles: {
    active: "default",
    list: {
      default: {
        label: "Default Profile",
        overrides: {}
      }
    }
  }
};

if (typeof module !== 'undefined') {
  module.exports = VaultSchema;
} else {
  window.VaultSchema = VaultSchema;
}
