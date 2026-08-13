export const PLANS = {
  COMMON: {
    name: 'COMMON',
    requestLimitPerMonth: 1000,
    rateLimit: {
      windowMs: 60 * 1000, 
      maxRequests: 30       
    }
  },
  PRO: {
    name: 'PRO',
    requestLimitPerMonth: 10000,
    rateLimit: {
      windowMs: 60 * 1000,
      maxRequests: 120
    }
  },
  ENTERPRISE: {
    name: 'ENTERPRISE',
    requestLimitPerMonth: 100000,
    rateLimit: {
      windowMs: 60 * 1000,
      maxRequests: 500
    }
  }
};
