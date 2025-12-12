"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Task } from "@/types";
import { Badge } from "@/components/ui/badge";
import { CommentSection } from "./comment-section";
import { useState, useTransition } from "react";
import { CreateSubtaskSchema } from "@/schemas";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createSubtask } from "@/actions/create-subtask";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TaskDetailSheetProps {
    task: Task | null;
    isOpen: boolean;
    onClose: () => void;
    subtasks: any[];
    comments: any[];
}

export const TaskDetailSheet = ({ task, isOpen, onClose, subtasks = [], comments = [] }: TaskDetailSheetProps) => {
    const [isPending, startTransition] = useTransition();

    const form = useForm<z.infer<typeof CreateSubtaskSchema>>({
        resolver: zodResolver(CreateSubtaskSchema),
        defaultValues: {
            title: "",
            taskId: task?.id || "",
        },
    });

    const onSubmitSubtask = (values: z.infer<typeof CreateSubtaskSchema>) => {
        startTransition(() => {
            createSubtask({ ...values, taskId: task!.id }).then(() => {
                form.reset();
            });
        });
    };

    if (!task) return null;

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="w-[400px] sm:w-[540px]">
                <SheetHeader>
                    <div className="flex items-center gap-2">
                        <Badge variant={(task.priority === "URGENT" ? "destructive" : "secondary") as any} className="pointer-events-none">
                            {task.priority}
                        </Badge>
                        <Badge variant={"outline" as any} className="pointer-events-none">{task.status}</Badge>
                    </div>
                    <SheetTitle>{task.title}</SheetTitle>
                    <SheetDescription>
                        {task.description || "No description provided."}
                    </SheetDescription>
                </SheetHeader>

                <div className="mt-8 space-y-6">
                    <div>
                        <h3 className="font-medium mb-4">Subtasks</h3>
                        <ScrollArea className="h-[200px] w-full rounded-md border p-4">
                            <div className="space-y-2">
                                {subtasks.map((subtask) => (
                                    <div key={subtask.id} className="flex items-center space-x-2">
                                        <Checkbox id={subtask.id} checked={subtask.completed} />
                                        <label
                                            htmlFor={subtask.id}
                                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                        >
                                            {subtask.title}
                                        </label>
                                    </div>
                                ))}
                                {subtasks.length === 0 && <p className="text-sm text-muted-foreground">No subtasks yet.</p>}
                            </div>
                        </ScrollArea>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmitSubtask)} className="flex gap-2 mt-4">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem className="flex-1">
                                            <FormControl>
                                                <Input disabled={isPending} {...field} placeholder="Add a subtask..." />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <Button type="submit" size="sm" disabled={isPending}>Add</Button>
                            </form>
                        </Form>
                    </div>

                    <div className="pt-4 border-t">
                        <CommentSection taskId={task.id} comments={comments} />
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};
