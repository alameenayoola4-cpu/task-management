import { LoginSchema, RegisterSchema, ProjectSchema, CreateTaskSchema } from '@/schemas';

describe('Validation Schemas', () => {
    describe('LoginSchema', () => {
        it('validates correct login data', () => {
            const result = LoginSchema.safeParse({
                email: 'test@example.com',
                password: 'password123',
            });
            expect(result.success).toBe(true);
        });

        it('fails with invalid email', () => {
            const result = LoginSchema.safeParse({
                email: 'invalid-email',
                password: 'password123',
            });
            expect(result.success).toBe(false);
        });

        it('fails with empty password', () => {
            const result = LoginSchema.safeParse({
                email: 'test@example.com',
                password: '',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('RegisterSchema', () => {
        it('validates correct registration data', () => {
            const result = RegisterSchema.safeParse({
                email: 'newuser@example.com',
                password: 'securepassword',
                name: 'John Doe',
            });
            expect(result.success).toBe(true);
        });

        it('fails with short password', () => {
            const result = RegisterSchema.safeParse({
                email: 'newuser@example.com',
                password: '12345', // Less than 6 chars
                name: 'John Doe',
            });
            expect(result.success).toBe(false);
        });

        it('fails with missing name', () => {
            const result = RegisterSchema.safeParse({
                email: 'newuser@example.com',
                password: 'securepassword',
                name: '',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('ProjectSchema', () => {
        it('validates correct project data', () => {
            const result = ProjectSchema.safeParse({
                name: 'My Project',
                description: 'A test project',
            });
            expect(result.success).toBe(true);
        });

        it('allows optional description', () => {
            const result = ProjectSchema.safeParse({
                name: 'My Project',
            });
            expect(result.success).toBe(true);
        });

        it('fails with empty name', () => {
            const result = ProjectSchema.safeParse({
                name: '',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('CreateTaskSchema', () => {
        it('validates correct task data', () => {
            const result = CreateTaskSchema.safeParse({
                title: 'New Task',
                projectId: 'project-123',
                priority: 'HIGH',
            });
            expect(result.success).toBe(true);
        });

        it('defaults priority to MEDIUM', () => {
            const result = CreateTaskSchema.safeParse({
                title: 'New Task',
                projectId: 'project-123',
            });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.priority).toBe('MEDIUM');
            }
        });

        it('fails with invalid priority', () => {
            const result = CreateTaskSchema.safeParse({
                title: 'New Task',
                projectId: 'project-123',
                priority: 'INVALID',
            });
            expect(result.success).toBe(false);
        });
    });
});
