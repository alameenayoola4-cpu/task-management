import { PomodoroTimer } from "@/components/pomodoro/pomodoro-timer";
import { AnalyticsChart } from "@/components/dashboard/analytics-chart";
import { MotionWrapper } from "@/components/ui/motion-wrapper";

const mockData = [
    { name: "Mon", total: 4 },
    { name: "Tue", total: 3 },
    { name: "Wed", total: 7 },
    { name: "Thu", total: 2 },
    { name: "Fri", total: 6 },
    { name: "Sat", total: 1 },
    { name: "Sun", total: 0 },
];

const DashboardPage = () => {
    return (
        <MotionWrapper>
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-semibold">Dashboard</h1>
                </div>
                <p className="text-muted-foreground">Welcome to TaskFlow Pro.</p>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <div className="col-span-1 lg:col-span-4">
                        <AnalyticsChart data={mockData} />
                    </div>
                    <div className="col-span-1 lg:col-span-3">
                        <PomodoroTimer />
                    </div>
                </div>
            </div>
        </MotionWrapper>
    );
};

export default DashboardPage;
