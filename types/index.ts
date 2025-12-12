export interface Subtask {
    id: string;
    title: string;
    completed: boolean;
    taskId: string;
}

export interface Comment {
    id: string;
    text: string;
    createdAt: Date | null;
    userId: string;
}

export interface Task {
    id: string;
    title: string;
    description: string | null;
    status: "TODO" | "IN_PROGRESS" | "DONE" | "BACKLOG" | "CANCELED";
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    position: number;
    projectId: string;
    subtasks?: Subtask[];
    comments?: Comment[];
}

export interface Column {
    id: string;
    title: string;
}
