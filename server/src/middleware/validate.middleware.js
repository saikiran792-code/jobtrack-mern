const validate = (schema, source) => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map(({ path, message }) => ({ path: path.join("."), message }))
    });
  }

  req.validated = req.validated || {};
  req.validated[source] = result.data;
  next();
};

module.exports = validate;
