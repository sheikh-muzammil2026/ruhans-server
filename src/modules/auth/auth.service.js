const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./auth.model");
const env = require("../../config/env");
const ApiError = require("../../utils/ApiError");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizePhone(rawPhone) {
  const cleaned = String(rawPhone || "")
    .trim()
    .replace(/[\s\-().]/g, "");
  return cleaned;
}

function serializeUser(userDoc) {
  return {
    id: userDoc._id.toString(),
    fullName: userDoc.name,
    name: userDoc.name,
    email: userDoc.email,
    phone: userDoc.phone || "",
    role: userDoc.role,
    lastLoginAt: userDoc.lastLoginAt || null,
  };
}

function signAuthToken(userDoc) {
  return jwt.sign(
    {
      sub: userDoc._id.toString(),
      email: userDoc.email,
      role: userDoc.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

async function ensureDefaultAdmin() {
  const existingAdmin = await User.findOne({ role: "admin" }).lean();
  if (existingAdmin) {
    return null;
  }

  const passwordHash = await bcrypt.hash(env.adminSeed.password, 12);
  const admin = await User.create({
    name: env.adminSeed.name,
    email: env.adminSeed.email,
    phone: normalizePhone(env.adminSeed.phone) || undefined,
    passwordHash,
    role: "admin",
  });

  console.log(`[Seed] Created initial admin account: ${admin.email}`);
  return admin;
}

async function registerUser({
  fullName,
  name,
  email,
  phone,
  password,
  confirmPassword,
}) {
  const resolvedName = String(fullName || name || "").trim();
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const normalizedPhone = normalizePhone(phone);
  const plainPassword = String(password || "");

  if (resolvedName.length < 2) {
    throw new ApiError(400, "Full name must be at least 2 characters.");
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new ApiError(400, "Please provide a valid email address.");
  }

  if (
    !normalizedPhone ||
    !/^\+?\d{8,15}$/.test(normalizedPhone)
  ) {
    throw new ApiError(
      400,
      "Please enter a valid phone number (8 to 15 digits)."
    );
  }

  if (plainPassword.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters long.");
  }

  if (confirmPassword !== undefined && plainPassword !== String(confirmPassword)) {
    throw new ApiError(400, "Passwords do not match.");
  }

  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
  }).lean();

  if (existing) {
    if (existing.email === normalizedEmail) {
      throw new ApiError(409, "An account with this email already exists.");
    }
    throw new ApiError(409, "An account with this phone number already exists.");
  }

  const passwordHash = await bcrypt.hash(plainPassword, 12);

  const user = await User.create({
    name: resolvedName,
    email: normalizedEmail,
    phone: normalizedPhone,
    passwordHash,
    role: "student",
    lastLoginAt: new Date(),
  });

  const token = signAuthToken(user);

  return {
    token,
    user: serializeUser(user),
  };
}

async function loginUser({ identifier, email, phone, password }) {
  const rawIdentifier = String(identifier || email || phone || "").trim();
  const plainPassword = String(password || "");

  if (!rawIdentifier || !plainPassword) {
    throw new ApiError(400, "Email or phone number and password are required.");
  }

  const isEmailInput = rawIdentifier.includes("@");
  let user = null;

  if (isEmailInput) {
    user = await User.findOne({ email: rawIdentifier.toLowerCase() });
  } else {
    const normalizedPhone = normalizePhone(rawIdentifier);
    user = await User.findOne({
      $or: [
        { phone: normalizedPhone },
        { email: rawIdentifier.toLowerCase() },
      ],
    });
  }

  if (!user) {
    throw new ApiError(401, "Invalid email/phone or password.");
  }

  const isValid = await bcrypt.compare(plainPassword, user.passwordHash);
  if (!isValid) {
    throw new ApiError(401, "Invalid email/phone or password.");
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  const serialized = serializeUser(user);

  return {
    token,
    user: serialized,
    admin: serialized,
  };
}

module.exports = {
  normalizePhone,
  serializeUser,
  ensureDefaultAdmin,
  registerUser,
  loginUser,
  loginAdmin: loginUser,
};
