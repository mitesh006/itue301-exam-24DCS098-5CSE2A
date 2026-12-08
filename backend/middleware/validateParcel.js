const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string',
    });
  }

  const isInvalidType =
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    typeof weightKg === 'boolean';
  const parsedWeight = Number(weightKg);

  if (isInvalidType || !Number.isFinite(parsedWeight)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number',
    });
  }

  if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'",
    });
  }

  req.body.weightKg = parsedWeight;
  req.body.destinationCity = destinationCity.trim();
  return next();
}

module.exports = validateParcel;
