const Code = require('../models/Code');

// Middleware to check and mark expired codes
const checkExpiredCodes = async (req, res, next) => {
  try {
    // Find all expired codes that are still pending
    const expiredCodes = await Code.findExpiredCodes();
    
    // Mark them as expired
    for (const code of expiredCodes) {
      await Code.markExpired(code.id);
    }
    
    next();
  } catch (error) {
    console.error('Error checking expired codes:', error);
    next(); // Continue even if expiry check fails
  }
};

// Scheduled job to clean up expired codes (can be called periodically)
const cleanupExpiredCodes = async () => {
  try {
    const expiredCodes = await Code.findExpiredCodes();
    
    for (const code of expiredCodes) {
      await Code.markExpired(code.id);
      console.log(`Marked code ${code.id} as expired`);
    }
    
    return expiredCodes.length;
  } catch (error) {
    console.error('Error in cleanup job:', error);
    return 0;
  }
};

module.exports = {
  checkExpiredCodes,
  cleanupExpiredCodes
};

