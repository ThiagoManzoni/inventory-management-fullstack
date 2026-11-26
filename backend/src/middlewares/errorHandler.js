const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500
    let message = "Internal server error"
    if (err.isOperational === true) {
        message = err.message
    }
    
    res.status(statusCode).json({ error : message})
};

module.exports = errorHandler;