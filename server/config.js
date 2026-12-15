import dotenv from "dotenv";
dotenv.config(); //retrieve the environment variables.

// Small clean-up so a typo in .env cannot break the connection string:

const clean = (value = "") => String(value).trim();

export const PORT = process.env.PORT;
export const DB_USER = process.env.DB_USER;
export const DB_PASSWORD = process.env.DB_PASSWORD;
export const DB_NAME = clean(process.env.DB_NAME).replace(/^\/+|\/+$/g, "");
export const DB_CLUSTER = clean(process.env.DB_CLUSTER)
  .replace(/^mongodb(\+srv)?:\/\//i, "")
  .replace(/\/.*$/, "");
export const CLIENT_URL = clean(process.env.CLIENT_URL).replace(/\/+$/, "");

// Centre of the campus: only used by "npm run seed" to place the sample items on the campus.
const number = (value, fallback) =>
  value !== undefined && String(value).trim() !== "" && !isNaN(Number(value)) ? Number(value) : fallback;
export const CAMPUS_LAT = number(process.env.CAMPUS_LAT, 24.800229468674324);
export const CAMPUS_LNG = number(process.env.CAMPUS_LNG, 56.42918271173916);
