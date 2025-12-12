"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { TaskCard } from "./task-card";
import { Badge } from "@/components/ui/badge";

interface BoardColumnProps {
    column: {
        id: string;
        title: string;
    };
    tasks: any[];
    onTaskClick: (task: any) => void;
}

export const BoardColumn = ({ column, tasks, onTaskClick }: BoardColumnProps) => {
    const { setNodeRef } = useDroppable({
        id: column.id,
        data: {
            type: "Column",
            column,
        },
    });

    return (
        <div
            ref={setNodeRef}
            className="bg-secondary/50 w-[300px] h-full rounded-md p-4 flex flex-col gap-4"
        >
            <div className="flex items-center justify-between font-semibold">
                {column.title}
                <Badge variant="outline">{tasks.length}</Badge>
            </div>
            <div className="flex flex-col gap-2 h-full overflow-y-auto">
                <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                    {tasks.map((task) => (
                        <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task)} />
                    ))}
                </SortableContext>
            </div>
        </div>
    );
};
