import * as yup from "yup";
import { CATEGORIES } from "../utils/categories";

const today = () => new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

export const itemSchemaValidation = yup.object().shape({
  title: yup.string().trim().required("Title is required").max(100, "Max 100 characters"),
  desc: yup.string().max(1000, "Max 1000 characters"),
  category: yup.string().oneOf(CATEGORIES).required("Category is required"),
  status: yup.string().oneOf(["Lost", "Found"]).required(),
  location: yup
    .string()
    .trim()
    .required("Please describe the place (e.g. Library, 2nd Floor)")
    .max(150, "Max 150 characters"),
  date: yup
    .string()
    .required("Date is required")
    .test("not-future", "Date cannot be in the future", (v) => !v || v <= today()),
  time: yup.string(),
  marks: yup.string().max(500, "Max 500 characters"),
  contact: yup
    .string()
    .email("Not valid email format")
    .required("Contact email is required"),
  held: yup.string().max(150, "Max 150 characters"),
});
