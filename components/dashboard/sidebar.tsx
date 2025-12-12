"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart,
    CheckSquare,
    Layout,
    Settings,
    Folder
} from "lucide-react";

import { cn } from "@/lib/utils";
import { SidebarItem } from "./sidebar-item";
import { CreateProjectModal } from "@/components/projects/create-project-modal";

const routes = [
    {
        label: "Dashboard",
        icon: Layout,
        href: "/dashboard",
    },
    {
        label: "Projects",
        icon: Folder,
        href: "/projects",
    },
    {
        label: "My Tasks",
        icon: CheckSquare,
        href: "/tasks",
    },
    {
        label: "Analytics",
        icon: BarChart,
        href: "/analytics",
    },
    {
        label: "Settings",
        icon: Settings,
        href: "/settings",
    },
];

export const Sidebar = () => {
    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-slate-100 text-slate-900 border-r">
            <div className="px-3 py-2 flex-1">
                <Link href="/dashboard" className="flex items-center pl-3 mb-14">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">
                        TaskFlow Pro
                    </h1>
                </Link>
                <div className="space-y-1">
                    {routes.map((route) => (
                        <SidebarItem
                            key={route.href}
                            icon={route.icon}
                            label={route.label}
                            href={route.href}
                        />
                    ))}
                </div>
            </div>
            <div className="mt-auto p-4">
                <CreateProjectModal>
                    <div role="button" className="flex items-center gap-x-2 text-sm text-slate-500 hover:text-slate-900 transition cursor-pointer">
                        <span>+ Create Project</span>
                    </div>
                </CreateProjectModal>
            </div>
        </div>
    );
};
