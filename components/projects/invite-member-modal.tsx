"use client";

import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { InviteMemberSchema } from "@/schemas";
import { inviteMember } from "@/actions/invite-member";
import { FormError } from "@/components/form-error";
import { FormSuccess } from "@/components/form-success";

interface InviteMemberModalProps {
    children: React.ReactNode;
    projectId: string;
}

export const InviteMemberModal = ({ children, projectId }: InviteMemberModalProps) => {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();

    const form = useForm<z.infer<typeof InviteMemberSchema>>({
        resolver: zodResolver(InviteMemberSchema),
        defaultValues: {
            email: "",
            projectId,
        },
    });

    const onSubmit = (values: z.infer<typeof InviteMemberSchema>) => {
        setError("");
        setSuccess("");

        startTransition(() => {
            inviteMember(values).then((data) => {
                if (data?.error) {
                    setError(data.error);
                } else {
                    setSuccess(data.success);
                    form.reset();
                    // Keep modal open to show success or close it? 
                    // Let's close it after a slight delay or just keep showing success
                    // setOpen(false); 
                    router.refresh();
                }
            });
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite Member</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email Address</FormLabel>
                                    <FormControl>
                                        <Input disabled={isPending} {...field} placeholder="user@example.com" type="email" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormError message={error} />
                        <FormSuccess message={success} />
                        <Button disabled={isPending} type="submit" className="w-full">
                            Invite
                        </Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
};
