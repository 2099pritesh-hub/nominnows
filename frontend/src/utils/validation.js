// utils/validation.js
import { z } from "zod";




// registration form validation 
export const registerSchema = z.object({
    userName: z
      .string()
      .min(1, { message: "Username is required." })
      .max(50, { message: "Username must be less than 50 characters." }),
  
    email: z
      .string()
      .min(1, { message: "Email is required." })
      .email({ message: "Invalid email address." }),
  
    phone_number: z
      .string()
      .min(10, { message: "Phone number must be at least 10 digits." })
      .max(15, { message: "Phone number must be less than 15 digits." })
      .regex(/^[0-9]+$/, { message: "Phone number must contain only numbers." }),
  
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long." }),
  
    role: z
      .string()
      .min(1, { message: "Role is required." })
  });



//   login form validation
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required." })
    .email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});


// company profile schema 
export const companyProfileSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  industry: z.string().min(1, "Industry is required"),
  company_size: z.string().min(1, "Company size is required"),
  founded_year: z
    .string()
    .optional()
    .refine(val => !val || /^\d{4}$/.test(val), {
      message: "Founded year must be a 4-digit year",
    }),
  description: z.string().optional(),
  contact_person: z.string().min(1, "Contact person is required"),
  phone_number: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .max(15),
  email: z.string().email("Invalid email address").optional(),
  website: z.string().url("Invalid website URL").optional(),
  location: z.string().min(1, "Location is required"),
  social_links: z.object({
    linkedin: z.string().url("Invalid LinkedIn URL").optional(),
    twitter: z.string().url("Invalid Twitter URL").optional(),
    facebook: z.string().url("Invalid Facebook URL").optional(),
  }),
  verified: z.boolean().optional(),
  subscription_plan: z.string().optional(),
  logo_url: z.string().url("Invalid logo URL").nullable().optional(),
});



// validation for agency
export const agencyProfileSchema = z.object({
  agency_name: z.string().min(1, "Agency name is required"),
  industry: z.string().optional(),
  agency_size: z.string().optional(),
  founded_year: z
    .string()
    .optional()
    .refine(val => !val || /^\d{4}$/.test(val), {
      message: "Founded year must be a 4-digit year",
    }),
  rating_score: z.number().nonnegative().default(0),
  description: z.string().optional(),
  contact_person: z.string().optional(),
  phone_number: z
  .string()
  .min(10, "Phone number must be at least 10 digits")
  .max(15),
  email: z.string().email("Invalid email").optional(),
  website: z.string().url("Invalid website URL").optional(),
  location: z.string().optional(),
  social_links: z.object({
    linkedin: z.string().url("Invalid LinkedIn URL").optional(),
    twitter: z.string().url("Invalid Twitter URL").optional(),
    facebook: z.string().url("Invalid Facebook URL").optional(),
  }).optional(),
  verified: z.boolean().default(false),
  subscription_plan: z.string().optional(),
  logo_url: z.string().url("Invalid Logo URL").nullable().optional(),
});




// schema for project 
export const projectSchema = z.object({
  projectName: z.string().min(3, "Project name must be at least 3 characters."),
  description: z.string().min(10, "Project description is required."),
  timeline: z
  .number()
  .min(1, { message: "Timeline must be at least 1 week." }),
  minBudget: z.coerce.number().gt(5000, {
    message: "Minimum budget must be greater than 5000.",
  }),


  maxBudget: z.coerce.number().gt(5000, {
    message: "Maximum budget must be greater than 5000.",
  }),
  status: z
    .enum([
      "draft",
      "active",
      "paused",
      "under_review",
      "completed",
      "cancelled",
      "archived",
    ])
    .optional(),
  region: z.string().min(2, "Region is required."),
  techStack: z
    .array(z.string())
    .min(1, "At least one tech stack is required."),
});