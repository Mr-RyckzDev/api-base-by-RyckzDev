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
  }

  get isProduction() {
    return this.NODE_ENV === 'production';
  }
}

export const config = new Config();
