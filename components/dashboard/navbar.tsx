"use client";

import { UserButton } from "@/components/dashboard/user-button";
import { ModeToggle } from "@/components/mode-toggle";

export const Navbar = () => {
    return (
        <nav className="bg-secondary flex justify-between items-center p-4 rounded-xl w-full shadow-sm">
            <div className="bg-transparent flex-1">
                {/* Breadcrumbs or Title could go here */}
                <p className="sr-only">Navbar</p>
            </div>
            <div className="flex items-center gap-x-2">
                <ModeToggle />
                <UserButton />
            </div>
        </nav>
    );
};
