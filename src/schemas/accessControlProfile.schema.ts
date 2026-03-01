import { z } from 'zod';

// Profile validation schema
export const accessControlProfileSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(128, 'Name must be 128 characters or less')
    .trim(),

  systemName: z
    .string()
    .max(128, 'System name must be 128 characters or less')
    .trim()
    .optional()
    .or(z.literal('')),

  description: z
    .string()
    .max(1024, 'Description must be 1024 characters or less')
    .trim()
    .optional()
    .or(z.literal('')),

  isDefault: z.boolean().default(false),

  rules: z.array(z.any()).default([]), // Simplified for now, can be expanded
});

export type AccessControlProfileFormSchema = z.infer<typeof accessControlProfileSchema>;

// Rule condition schemas
export const authenticatedConditionSchema = z.object({
  type: z.literal('authenticated'),
  not: z.boolean().optional(),
  description: z.string().optional(),
  privileges: z.array(z.string()).optional(),
});

export const countryConditionSchema = z.object({
  type: z.literal('country'),
  not: z.boolean().optional(),
  description: z.string().optional(),
  geoCoderType: z.string().optional(),
  countries: z.string().optional(), // Comma-separated country codes
});

export const ipAddressConditionSchema = z.object({
  type: z.literal('ipAddress'),
  not: z.boolean().optional(),
  description: z.string().optional(),
  ranges: z.string().optional(),
  httpHeader: z.string().optional(),
  acceptInternalIps: z.boolean().optional(),
});

export const siteConditionSchema = z.object({
  type: z.literal('site'),
  not: z.boolean().optional(),
  description: z.string().optional(),
  domains: z.string().optional(),
});

export const userAgentConditionSchema = z.object({
  type: z.literal('userAgent'),
  not: z.boolean().optional(),
  description: z.string().optional(),
  userAgentRegexList: z.string().optional(),
});

export const scheduledConditionSchema = z.object({
  type: z.literal('scheduled'),
  not: z.boolean().optional(),
  description: z.string().optional(),
  fromDate: z.number().optional(),
  toDate: z.number().optional(),
});

export const deliveryProfileConditionSchema = z.object({
  type: z.literal('deliveryProfile'),
  not: z.boolean().optional(),
  description: z.string().optional(),
  deliveryProfileIds: z.string().optional(), // Comma-separated delivery profile IDs
});

export const activeEdgeConditionSchema = z.object({
  type: z.literal('activeEdge'),
  not: z.boolean().optional(),
  description: z.string().optional(),
  edgeServerIds: z.string().optional(), // Comma-separated edge server IDs
});

// Rule action schemas
export const blockActionSchema = z.object({
  type: z.literal('block'),
});

export const previewActionSchema = z.object({
  type: z.literal('preview'),
  limit: z.number().positive().optional(),
});

export const limitFlavorsActionSchema = z.object({
  type: z.literal('limitFlavors'),
  flavorParamsIds: z.string().optional(),
  isBlockedList: z.boolean().optional(),
});

export const limitDeliveryProfilesActionSchema = z.object({
  type: z.literal('limitDeliveryProfiles'),
  deliveryProfileIds: z.string().optional(),
  isBlockedList: z.boolean().optional(),
});

// Complete rule schema
export const ruleSchema = z.object({
  id: z.string().optional(),
  description: z.string().optional(),
  code: z.string().optional(),
  message: z.string().optional(),
  actions: z.array(z.any()).optional(),
  conditions: z.array(z.any()).optional(),
  contexts: z.array(z.string()).optional(),
  stopProcessing: z.boolean().optional(),
  forceAdminValidation: z.boolean().optional(),
  disableCache: z.boolean().optional(),
});
