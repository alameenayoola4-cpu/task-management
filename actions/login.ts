"use server";

import * as z from "zod";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { LoginSchema } from "@/schemas";
import { authRateLimiter, checkRateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

export const login = async (values: z.infer<typeof LoginSchema>) => {
    // Rate limiting check
    const headersList = headers();
    const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";

    if (authRateLimiter) {
        const { success, remaining } = await checkRateLimit(ip, authRateLimiter);
        if (!success) {
            return { error: "Too many login attempts. Please try again later." };
        }
    }

    const validatedFields = LoginSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    const { email, password } = validatedFields.data;

    try {
        await signIn("credentials", {
            email,
            password,
            redirectTo: "/dashboard",
        });
    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return { error: "Invalid credentials!" };
                default:
                    return { error: "Something went wrong!" };
            }
        }
        throw error;
    }
};
