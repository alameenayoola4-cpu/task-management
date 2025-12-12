"use server";

import * as z from "zod";
import { db } from "@/db";
import { users, members, projects } from "@/db/schema";
import { InviteMemberSchema } from "@/schemas";
import { auth } from "@/auth";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const inviteMember = async (values: z.infer<typeof InviteMemberSchema>) => {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    const validatedFields = InviteMemberSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    const { email, projectId } = validatedFields.data;

    try {
        // Verify project ownership - only owners can invite
        const project = await db.query.projects.findFirst({
            where: eq(projects.id, projectId),
        });

        if (!project) {
            return { error: "Project not found" };
        }

        if (project.ownerId !== session.user.id) {
            return { error: "Only project owners can invite members" };
        }

        // Check if user exists
        const existingUser = await db.query.users.findFirst({
            where: eq(users.email, email)
        });

        if (!existingUser) {
            return { error: "User not found!" };
        }

        // Check if already a member
        const existingMember = await db.query.members.findFirst({
            where: and(
                eq(members.userId, existingUser.id),
                eq(members.projectId, projectId)
            )
        });

        if (existingMember) {
            return { error: "User is already a member!" };
        }

        // Add to members
        await db.insert(members).values({
            userId: existingUser.id,
            projectId: projectId,
            role: "MEMBER"
        });

        revalidatePath(`/projects/${projectId}`);
        return { success: "Member invited!" };
    } catch (error) {
        return { error: "Something went wrong!" };
    }
};
