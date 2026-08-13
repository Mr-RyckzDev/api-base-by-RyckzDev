import 'dotenv/config';

class Config {
  constructor() {
    this.PORT = Number(process.env.PORT) || 3000;
    this.NODE_ENV = process.env.NODE_ENV || 'development';
    this.CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
    this.DATABASE_URL = process.env.DATABASE_URL;
    this.API_NAME = process.env.API_NAME || 'NFS API';
    this.API_CREATOR = process.env.API_CREATOR || 'Ryckz Dev';
    this.API_PREFIX = '/api/nfs';

    this.JWT = {
      SECRET: process.env.JWT_SECRET || 'secret_dev_key_change_in_prod',
      EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
      REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'refresh_dev_key_change_in_prod',
      REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
    };
  }

  get isProduction() {
    return this.NODE_ENV === 'production';
  }
}

export const config = new Config();
