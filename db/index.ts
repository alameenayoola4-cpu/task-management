import { sql } from "@vercel/postgres";
import { drizzle } from "drizzle-orm/vercel-postgres";
import * as schema from "./schema";
import { relations } from "drizzle-orm";

// Define relations for query builder
export const projectsRelations = relations(schema.projects, ({ many, one }) => ({
    tasks: many(schema.tasks),
    owner: one(schema.users, {
        fields: [schema.projects.ownerId],
        references: [schema.users.id],
    }),
    members: many(schema.members),
}));

export const tasksRelations = relations(schema.tasks, ({ one, many }) => ({
    project: one(schema.projects, {
        fields: [schema.tasks.projectId],
        references: [schema.projects.id],
    }),
    subtasks: many(schema.subtasks),
    comments: many(schema.comments),
    assignee: one(schema.users, {
        fields: [schema.tasks.assigneeId],
        references: [schema.users.id],
    }),
}));

export const subtasksRelations = relations(schema.subtasks, ({ one }) => ({
    task: one(schema.tasks, {
        fields: [schema.subtasks.taskId],
        references: [schema.tasks.id],
    }),
}));

export const commentsRelations = relations(schema.comments, ({ one }) => ({
    task: one(schema.tasks, {
        fields: [schema.comments.taskId],
        references: [schema.tasks.id],
    }),
    user: one(schema.users, {
        fields: [schema.comments.userId],
        references: [schema.users.id],
    }),
}));

export const membersRelations = relations(schema.members, ({ one }) => ({
    user: one(schema.users, {
        fields: [schema.members.userId],
        references: [schema.users.id],
    }),
    project: one(schema.projects, {
        fields: [schema.members.projectId],
        references: [schema.projects.id],
    }),
}));

export const db = drizzle(sql, {
    schema: {
        ...schema,
        projectsRelations,
        tasksRelations,
        subtasksRelations,
        commentsRelations,
        membersRelations,
    }
});
