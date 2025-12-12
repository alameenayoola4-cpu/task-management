"use server";

import * as z from "zod";
import { db } from "@/db";
import { tasks, projects, members } from "@/db/schema";
import { eq, or, and } from "drizzle-orm";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

const UpdateTaskSchema = z.object({
    id: z.string(),
    status: z.enum(["TODO", "IN_PROGRESS", "DONE", "BACKLOG", "CANCELED"]),
    position: z.number().optional(),
});

export const updateTaskStatus = async (values: z.infer<typeof UpdateTaskSchema>) => {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    const { id, status, position } = values;

    try {
        // Get task with project info
        const task = await db.query.tasks.findFirst({
            where: eq(tasks.id, id),
        });

        if (!task) {
            return { error: "Task not found" };
        }

        // Check if user owns the project or is a member
        const project = await db.query.projects.findFirst({
            where: eq(projects.id, task.projectId),
        });

        if (!project) {
            return { error: "Project not found" };
        }

        const isOwner = project.ownerId === session.user.id;

        // Check if user is a member
        const membership = await db.query.members.findFirst({
            where: and(
                eq(members.projectId, task.projectId),
                eq(members.userId, session.user.id)
            ),
        });

        if (!isOwner && !membership) {
            return { error: "Access denied" };
        }

        await db.update(tasks)
            .set({ status, position, updatedAt: new Date() })
            .where(eq(tasks.id, id));

        revalidatePath(`/projects/${task.projectId}`);
        return { success: "Task updated!" };
    } catch (error) {
        return { error: "Something went wrong!" };
    }
};
