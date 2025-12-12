import Link from "next/link";
import { Plus } from "lucide-react";

import { db } from "@/db";
import { projects } from "@/db/schema";
import { auth } from "@/auth";
import { eq, desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateProjectModal } from "@/components/projects/create-project-modal";

const ProjectsPage = async () => {
    const session = await auth();

    if (!session?.user?.id) {
        return <div>Unauthorized</div>;
    }

    const userProjects = await db.query.projects.findMany({
        where: eq(projects.ownerId, session.user.id),
        orderBy: [desc(projects.createdAt)],
    });

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Projects</h1>
                <CreateProjectModal>
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        New Project
                    </Button>
                </CreateProjectModal>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {userProjects.map((project) => (
                    <Card key={project.id}>
                        <CardHeader>
                            <CardTitle>{project.name}</CardTitle>
                            <CardDescription>
                                {project.description || "No description"}
                            </CardDescription>
                        </CardHeader>
                        <CardFooter>
                            <Button asChild variant="secondary" className="w-full">
                                <Link href={`/projects/${project.id}`}>Open Project</Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
                {userProjects.length === 0 && (
                    <div className="col-span-full text-center text-muted-foreground py-10">
                        No projects found. Create one to get started.
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectsPage;
