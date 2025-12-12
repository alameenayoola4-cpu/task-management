"use server";

import * as z from "zod";
import { db } from "@/db";
import { subtasks, tasks, projects, members } from "@/db/schema";
import { CreateSubtaskSchema } from "@/schemas";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";

export const createSubtask = async (values: z.infer<typeof CreateSubtaskSchema>) => {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    const validatedFields = CreateSubtaskSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    const { title, taskId } = validatedFields.data;

    try {
        // Verify task access
        const task = await db.query.tasks.findFirst({
            where: eq(tasks.id, taskId),
        });

        if (!task) {
            return { error: "Task not found" };
        }

        const project = await db.query.projects.findFirst({
            where: eq(projects.id, task.projectId),
        });

        if (!project) {
            return { error: "Project not found" };
        }

        const isOwner = project.ownerId === session.user.id;
        const membership = await db.query.members.findFirst({
            where: and(
                eq(members.projectId, task.projectId),
                eq(members.userId, session.user.id)
            ),
        });

        if (!isOwner && !membership) {
            return { error: "Access denied" };
        }

        await db.insert(subtasks).values({
            title,
            taskId,
            completed: false,
        });

        revalidatePath(`/projects/${task.projectId}`);
        return { success: "Subtask created!" };
    } catch (error) {
        return { error: "Something went wrong!" };
    }
};
