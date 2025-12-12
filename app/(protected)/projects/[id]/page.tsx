import { db } from "@/db";
import { projects, tasks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { BoardView } from "@/components/tasks/board-view";
import { Button } from "@/components/ui/button";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { InviteMemberModal } from "@/components/projects/invite-member-modal";
import { Plus } from "lucide-react";

interface ProjectIdPageProps {
    params: {
        id: string;
    };
}

const ProjectIdPage = async ({ params }: ProjectIdPageProps) => {
    const project = await db.query.projects.findFirst({
        where: eq(projects.id, params.id),
        with: {
            tasks: {
                orderBy: (taskTable, { asc }) => [asc(taskTable.position)],
                with: {
                    subtasks: true,
                    comments: {
                        orderBy: (commentTable, { desc }) => [desc(commentTable.createdAt)],
                    }
                }
            },
        }
    });

    if (!project) {
        notFound();
    }

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">{project.name}</h1>
                <div className="flex items-center gap-2">
                    <InviteMemberModal projectId={project.id}>
                        <Button variant="outline">
                            Invite
                        </Button>
                    </InviteMemberModal>
                    <CreateTaskModal projectId={project.id}>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Task
                        </Button>
                    </CreateTaskModal>
                </div>
            </div>
            <div className="flex-1 h-full overflow-hidden">
                <BoardView initialTasks={project.tasks} projectId={project.id} />
            </div>
        </div>
    );
};

export default ProjectIdPage;
