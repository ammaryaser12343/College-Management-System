const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const {
  encryptField,
  decryptField,
  blindIndex,
} = require("../../utils/fieldCrypto");

// Encrypted string field: stored as ciphertext, read back as plaintext
const encrypted = (fieldName, { required = true } = {}) => ({
  type: String,
  required,
  set: (v) => (v == null || v === "" ? v : encryptField(v, fieldName)),
  get: (v) => (v == null || v === "" ? v : decryptField(v, fieldName)),
});

const facultyDetailsSchema = new mongoose.Schema(
  {
    employeeId: { type: Number, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },

    // Encrypted at rest, searchable via the hash fields below
    email: encrypted("email"),
    emailHash: { type: String, index: true, unique: true },
    phone: encrypted("phone"),
    phoneHash: { type: String, index: true },

    profile: { type: String },
    address: encrypted("address"),
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: encrypted("pincode"),
    country: { type: String, required: true },
    gender: {
      type: String,
      required: true,
      enum: ["male", "female", "other"],
    },

    // Stored as an encrypted ISO date string, returned as a Date
    dob: {
      type: String,
      required: true,
      set: (v) => encryptField(new Date(v).toISOString(), "dob"),
      get: (v) => (v ? new Date(decryptField(v, "dob")) : v),
    },

    designation: { type: String, required: true },
    joiningDate: { type: Date, required: true },

    // Salary is financial data: stored encrypted, returned as a Number
    salary: {
      type: String,
      required: true,
      set: (v) => encryptField(String(v), "salary"),
      get: (v) => (v ? Number(decryptField(v, "salary")) : v),
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    emergencyContact: {
      name: encrypted("emergencyContact.name", { required: false }),
      relationship: String,
      phone: encrypted("emergencyContact.phone", { required: false }),
    },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    password: { type: String, required: true },

    // MFA fields (from security/tls-mfa). The TOTP secret is encrypted too:
    // anyone who could read it from the database could generate valid codes.
    totpSecret: encrypted("totpSecret", { required: false }),
    mfaEnabled: { type: Boolean, default: false },
    lastTotpStep: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    // Return plaintext in JSON responses, but never the hash fields or MFA secret
    toJSON: {
      getters: true,
      transform: (doc, ret) => {
        delete ret.emailHash;
        delete ret.phoneHash;
        delete ret.totpSecret;
        delete ret.lastTotpStep;
        return ret;
      },
    },
    toObject: { getters: true },
  }
);

// Compute blind indexes whenever email or phone is set on a document
facultyDetailsSchema.pre("validate", function () {
  if (this.isModified("email") && this.email) {
    this.emailHash = blindIndex(this.email);
  }
  if (this.isModified("phone") && this.phone) {
    this.phoneHash = blindIndex(this.phone);
  }
});

// Fixed: the original called next() and then kept going,
// so it re-hashed the password even when it had not changed.
facultyDetailsSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

const facultyDetails = mongoose.model("FacultyDetail", facultyDetailsSchema);

module.exports = facultyDetails;
