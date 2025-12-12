import * as z from "zod";

export const LoginSchema = z.object({
    email: z.string().email({
        message: "Email is required",
    }),
    password: z.string().min(1, {
        message: "Password is required",
    }),
});

export const RegisterSchema = z.object({
    email: z.string().email({
        message: "Email is required",
    }),
    password: z.string().min(6, {
        message: "Minimum 6 characters required",
    }),
    name: z.string().min(1, {
        message: "Name is required",
    }),
});

export const ProjectSchema = z.object({
    name: z.string().min(1, {
        message: "Name is required",
    }),
    description: z.string().optional(),
});

export const CreateTaskSchema = z.object({
    title: z.string().min(1, {
        message: "Title is required",
    }),
    description: z.string().optional(),
    projectId: z.string(),
    priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
});

export const CreateSubtaskSchema = z.object({
    title: z.string().min(1, {
        message: "Title is required",
    }),
    taskId: z.string(),
});

export const InviteMemberSchema = z.object({
    email: z.string().email({
        message: "Email is required",
    }),
    projectId: z.string(),
});

export const CreateCommentSchema = z.object({
    text: z.string().min(1, {
        message: "Comment is required",
    }),
    taskId: z.string(),
});
