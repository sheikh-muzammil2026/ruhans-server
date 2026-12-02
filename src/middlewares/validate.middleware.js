const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");

function validateObjectId(paramName = "id") {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new ApiError(400, `Invalid identifier for ${paramName}.`));
    }
    return next();
  };
}

function requireFields(fields = []) {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || String(value).trim() === "";
    });

    if (missing.length > 0) {
      return next(
        new ApiError(400, `Missing required fields: ${missing.join(", ")}.`)
      );
    }

    return next();
  };
}

module.exports = {
  validateObjectId,
  requireFields,
};
