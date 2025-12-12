"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface TaskCardProps {
    task: any;
    onClick?: () => void;
}

export const TaskCard = ({ task, onClick }: TaskCardProps) => {
    const {
        setNodeRef,
        attributes,
        listeners,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: task.id,
        data: {
            type: "Task",
            task,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    if (isDragging) {
        return (
            <Card
                ref={setNodeRef}
                style={style}
                className="opacity-50 ring-2 ring-sky-500 rotate-2"
            >
                <CardHeader className="p-4">
                    <CardTitle className="text-sm">{task.title}</CardTitle>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={onClick}
            className={cn("cursor-grab hover:ring-2 hover:ring-sky-500/50 transition", isDragging && "ring-2 ring-sky-500")}
        >
            <CardHeader className="p-4 py-2">
                <CardTitle className="text-sm font-medium">{task.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-xs text-muted-foreground">
                {task.description}
            </CardContent>
        </Card>
    );
};
