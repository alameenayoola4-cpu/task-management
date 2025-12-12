"use server";

import * as z from "zod";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { ProjectSchema } from "@/schemas";
import { auth } from "@/auth";

export const createProject = async (values: z.infer<typeof ProjectSchema>) => {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    const validatedFields = ProjectSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    const { name, description } = validatedFields.data;

    try {
        await db.insert(projects).values({
            name,
            description,
            ownerId: session.user.id,
        }); // TODO: Return the created project or revalidate path
    } catch (error) {
        return { error: "Something went wrong!" };
    }

    return { success: "Project created!" };
};
