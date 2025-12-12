"use server";

import * as z from "zod";
import { db } from "@/db";
import { comments, tasks, projects, members } from "@/db/schema";
import { CreateCommentSchema } from "@/schemas";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";

export const createComment = async (values: z.infer<typeof CreateCommentSchema>) => {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    const validatedFields = CreateCommentSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    const { text, taskId } = validatedFields.data;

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

        await db.insert(comments).values({
            text,
            taskId,
            userId: session.user.id,
        });

        revalidatePath(`/projects/${task.projectId}`);
        return { success: "Comment added!" };
    } catch (error) {
        return { error: "Something went wrong!" };
    }
};
