"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import { RegisterSchema } from "@/schemas";
import { eq } from "drizzle-orm";
import { authRateLimiter, checkRateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

export const register = async (values: z.infer<typeof RegisterSchema>) => {
    // Rate limiting check
    const headersList = headers();
    const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";

    if (authRateLimiter) {
        const { success } = await checkRateLimit(`register:${ip}`, authRateLimiter);
        if (!success) {
            return { error: "Too many registration attempts. Please try again later." };
        }
    }

    const validatedFields = RegisterSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    const { email, password, name } = validatedFields.data;

    const existingUser = await db.query.users.findFirst({
        where: eq(users.email, email),
    });

    if (existingUser) {
        return { error: "Email already in use!" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.insert(users).values({
        name,
        email,
        password: hashedPassword,
    });

    return { success: "User created!" };
};
