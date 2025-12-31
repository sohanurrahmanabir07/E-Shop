const userService = require('../services/UserService');
const AppError = require('../utils/AppError');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401);
    }

    const token = authHeader.substring(7);
    const decoded = userService.verifyToken(token);
    
    req.userId = decoded.userId;
    next();
  } catch (error) {
    next(error);
  }
};

const authorize = (...roles) => {
  return async (req, res, next) => {
    try {
      if (!req.userId) {
        throw new AppError('Authentication required', 401);
      }

      const user = await userService.findById(req.userId);
      
      if (!roles.includes(user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  authenticate,
  authorize
};


