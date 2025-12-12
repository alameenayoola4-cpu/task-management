"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
    icon: React.ElementType; // Use ElementType for react-icons or lucide
    label: string;
    href: string;
}

export const SidebarItem = ({
    icon: Icon,
    label,
    href,
}: SidebarItemProps) => {
    const pathname = usePathname();
    const isActive = (pathname === "/" && href === "/") || pathname === href || pathname?.startsWith(`${href}/`);

    const onClick = () => { };

    return (
        <Button
            onClick={onClick}
            asChild
            variant={isActive ? "secondary" : "ghost"}
            className={cn(
                "justify-start h-10 mb-1",
                isActive && "bg-sky-500/10 text-sky-700"
            )}
        >
            <Link href={href} className="flex items-center gap-x-2 w-full">
                <Icon className={cn("text-slate-500", isActive && "text-sky-700")} />
                {label}
            </Link>
        </Button>
    );
};
