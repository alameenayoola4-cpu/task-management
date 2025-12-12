"use server";

import * as z from "zod";
import { db } from "@/db";
import { tasks, projects, members } from "@/db/schema";
import { CreateTaskSchema } from "@/schemas";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";

export const createTask = async (values: z.infer<typeof CreateTaskSchema>) => {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    const validatedFields = CreateTaskSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    const { title, description, projectId, priority } = validatedFields.data;

    try {
        // Verify project access
        const project = await db.query.projects.findFirst({
            where: eq(projects.id, projectId),
        });

        if (!project) {
            return { error: "Project not found" };
        }

        const isOwner = project.ownerId === session.user.id;

        const membership = await db.query.members.findFirst({
            where: and(
                eq(members.projectId, projectId),
                eq(members.userId, session.user.id)
            ),
        });

        if (!isOwner && !membership) {
            return { error: "Access denied" };
        }

        // Get highest position for ordering
        const existingTasks = await db.query.tasks.findMany({
            where: eq(tasks.projectId, projectId),
        });
        const maxPosition = existingTasks.length > 0
            ? Math.max(...existingTasks.map(t => t.position ?? 0)) + 1
            : 0;

        await db.insert(tasks).values({
            title,
            description,
            projectId,
            priority,
            status: "TODO",
            position: maxPosition,
        });

        revalidatePath(`/projects/${projectId}`);
        return { success: "Task created!" };
    } catch (error) {
        return { error: "Something went wrong!" };
    }
};
