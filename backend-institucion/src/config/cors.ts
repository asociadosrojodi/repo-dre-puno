// const production = JSON.parse(process.env.APP_PRODUCTION);

// const allowDomainsProd = [
// ];

const AllowedHeaders = `X-Requested-With, X-HTTP-Method-Override, Content-Type, Accept, Observe, x-access-token,Authorization`;

const Methods = `GET,PUT,POST,DELETE,UPDATE,OPTIONS`;

export const CorsConfig = {
  // origin: production ? allowDomainsProd : '*',
  origin: '*',
  allowedHeaders: AllowedHeaders,
  methods: Methods,
  credentials: true,
};