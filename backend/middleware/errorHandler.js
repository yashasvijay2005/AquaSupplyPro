// AquaSupply Pro - Global Error Handler Middleware

/**
 * Centralized error handling middleware.
 * Catches all errors passed via next(error) and returns a consistent JSON response.
 */
const errorHandler = (err, req, res, next) => {
    console.error('❌ Error:', err.message);

    // MySQL duplicate entry error
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            error: 'Duplicate entry. This record already exists.',
        });
    }

    // MySQL foreign key constraint error
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({
            error: 'Cannot perform this operation due to related records.',
        });
    }

    // Validation errors from express-validator
    if (err.type === 'validation') {
        return res.status(400).json({
            error: 'Validation failed',
            details: err.errors,
        });
    }

    // Default server error
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        error: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

module.exports = errorHandler;
