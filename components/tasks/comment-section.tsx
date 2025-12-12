"use client";

import { useState, useTransition } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CreateCommentSchema } from "@/schemas";
import { createComment } from "@/actions/create-comment";
import { formatDistanceToNow } from "date-fns";

interface Comment {
    id: string;
    text: string;
    createdAt: Date | null;
    userId: string;
    // user: { name: string | null; image: string | null }; // Ideally join user data
}

interface CommentSectionProps {
    taskId: string;
    comments?: Comment[];
}

export const CommentSection = ({ taskId, comments = [] }: CommentSectionProps) => {
    const [isPending, startTransition] = useTransition();

    const form = useForm<z.infer<typeof CreateCommentSchema>>({
        resolver: zodResolver(CreateCommentSchema),
        defaultValues: {
            text: "",
            taskId,
        },
    });

    const onSubmit = (values: z.infer<typeof CreateCommentSchema>) => {
        startTransition(() => {
            createComment({ ...values, taskId }).then(() => {
                form.reset();
            });
        });
    };

    return (
        <div className="space-y-4">
            <h3 className="font-medium">Comments</h3>
            <ScrollArea className="h-[200px] w-full rounded-md border p-4">
                <div className="space-y-4">
                    {comments.map((comment) => (
                        <div key={comment.id} className="flex items-start gap-2">
                            <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">U</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                                <div className="text-xs text-muted-foreground flex items-center gap-2">
                                    <span className="font-semibold text-foreground">User</span>
                                    <span>{comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true }) : ""}</span>
                                </div>
                                <p className="text-sm">{comment.text}</p>
                            </div>
                        </div>
                    ))}
                    {comments.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
                </div>
            </ScrollArea>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2">
                    <FormField
                        control={form.control}
                        name="text"
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormControl>
                                    <Input disabled={isPending} {...field} placeholder="Write a comment..." />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" size="sm" disabled={isPending}>Post</Button>
                </form>
            </Form>
        </div>
    );
};
