"use client";

import { useEffect, useState } from "react";
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";

import { BoardColumn } from "./board-column";
import { TaskCard } from "./task-card";
import { Task } from "@/types";
import { TaskDetailSheet } from "./task-detail-sheet";

const columns = [
    { id: "TODO", title: "To Do" },
    { id: "IN_PROGRESS", title: "In Progress" },
    { id: "DONE", title: "Done" },
];

interface BoardViewProps {
    initialTasks: any[]; // Replace with typed schema
    projectId: string;
}

export const BoardView = ({ initialTasks, projectId }: BoardViewProps) => {
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [openedTask, setOpenedTask] = useState<Task | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        setTasks(initialTasks);
    }, [initialTasks]);

    const onDragStart = (event: DragStartEvent) => {
        if (event.active.data.current?.type === "Task") {
            setActiveTask(event.active.data.current.task);
            return;
        }
    };

    const onDragEnd = (event: DragEndEvent) => {
        setActiveTask(null);
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        const isActiveTask = active.data.current?.type === "Task";
        const isOverTask = over.data.current?.type === "Task";

        if (!isActiveTask) return;

        const activeColumnId = active.data.current?.task.status;
        const overColumnId = over.data.current?.column?.id || over.data.current?.task.status;

        if (activeColumnId !== overColumnId) {
            import("@/actions/update-task-status").then((mod) => {
                mod.updateTaskStatus({
                    id: activeId as string,
                    status: overColumnId as "TODO" | "IN_PROGRESS" | "DONE" | "BACKLOG" | "CANCELED",
                });
            });
        }
    };

    const onDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const isActiveTask = active.data.current?.type === "Task";
        const isOverTask = over.data.current?.type === "Task";

        if (!isActiveTask) return;

        // Implemenet drag over logic to move task between columns optimistically
        if (isActiveTask && isOverTask) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                const overIndex = tasks.findIndex((t) => t.id === overId);

                if (tasks[activeIndex].status !== tasks[overIndex].status) {
                    tasks[activeIndex].status = tasks[overIndex].status;
                    return arrayMove(tasks, activeIndex, overIndex - 1); // logic is complex
                }
                return arrayMove(tasks, activeIndex, overIndex);
            });
        }

        const isOverColumn = over.data.current?.type === "Column";
        if (isActiveTask && isOverColumn) {
            setTasks((tasks) => {
                const activeIndex = tasks.findIndex((t) => t.id === activeId);
                tasks[activeIndex].status = overId as "TODO" | "IN_PROGRESS" | "DONE" | "BACKLOG" | "CANCELED"; // column id is status
                return arrayMove(tasks, activeIndex, activeIndex);
            });
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
        >
            <>
                <div className="flex gap-4 h-full overflow-x-auto p-4">
                    {columns.map((col) => (
                        <BoardColumn
                            key={col.id}
                            column={col}
                            tasks={tasks.filter((task) => task.status === col.id)}
                            onTaskClick={setOpenedTask}
                        />
                    ))}
                </div>
                <DragOverlay>
                    {activeTask && <TaskCard task={activeTask} />}
                </DragOverlay>

                <TaskDetailSheet
                    task={openedTask}
                    isOpen={!!openedTask}
                    onClose={() => setOpenedTask(null)}
                    subtasks={openedTask?.subtasks || []}
                    comments={openedTask?.comments || []}
                />
            </>
        </DndContext>
    );
};
