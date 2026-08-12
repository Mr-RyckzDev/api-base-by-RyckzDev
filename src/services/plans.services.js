import { addMonths } from '../utils/date.utils.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';

const PLANS_CONFIG = {
  COMMON: {
    durationMonths: 1,
    requestLimit: 15000
  },
  PRO: {
    durationMonths: 1,
    requestLimit: 20000
  },
  PREMIUM: {
    durationMonths: 1,
    requestLimit: 50000
  },
  CREATOR: {
    durationMonths: null,
    requestLimit: null
  }
};

export const getPlanConfig = (planName) => {
  const config = PLANS_CONFIG[planName];

  if (!config) {
    throw new AppError('Invalid plan selected', ERRORS.INVALID_PLAN, STATUS.BAD_REQUEST);
  }

  const expiresAt = config.durationMonths 
    ? addMonths(new Date(), config.durationMonths) 
    : null;

  return {
    expiresAt,
    requestLimit: config.requestLimit
  };
};
