import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Create a simple in-memory rate limiter for development
// In production, use Upstash Redis with proper credentials
const isProduction = process.env.NODE_ENV === "production";

// Rate limiter for authentication endpoints (stricter)
export const authRateLimiter = isProduction && process.env.UPSTASH_REDIS_REST_URL
    ? new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(5, "60 s"), // 5 requests per minute
        analytics: true,
        prefix: "ratelimit:auth",
    })
    : null;

// Rate limiter for general API endpoints (more lenient)
export const apiRateLimiter = isProduction && process.env.UPSTASH_REDIS_REST_URL
    ? new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(100, "60 s"), // 100 requests per minute
        analytics: true,
        prefix: "ratelimit:api",
    })
    : null;

// Helper function to get client IP
export function getClientIp(request: Request): string {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
        return forwarded.split(",")[0].trim();
    }
    return "127.0.0.1"; // Fallback for local development
}

// Rate limit check function
export async function checkRateLimit(
    identifier: string,
    limiter: typeof authRateLimiter | typeof apiRateLimiter
): Promise<{ success: boolean; limit?: number; remaining?: number; reset?: number }> {
    if (!limiter) {
        // No rate limiting in development
        return { success: true };
    }

    const result = await limiter.limit(identifier);
    return {
        success: result.success,
        limit: result.limit,
        remaining: result.remaining,
        reset: result.reset,
    };
}
