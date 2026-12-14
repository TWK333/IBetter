/**
 * NextAuth.js API route handler
 * Handles: GET /api/auth/*, POST /api/auth/*
 */

import { handlers } from '@/lib/auth';

export const { GET, POST } = handlers;
