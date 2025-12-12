"use client";

import { usePomodoro } from "@/hooks/use-pomodoro";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, Pause, RotateCcw } from "lucide-react";

export const PomodoroTimer = () => {
    const {
        timeLeft,
        isActive,
        mode,
        toggleTimer,
        resetTimer,
        setTimerMode,
        formatTime,
    } = usePomodoro();

    return (
        <Card className="w-full max-w-sm mx-auto">
            <CardHeader>
                <CardTitle className="text-center">Pomodoro Timer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex justify-center gap-2">
                    <Button
                        variant={mode === "WORK" ? "default" : "outline"}
                        onClick={() => setTimerMode("WORK")}
                        size="sm"
                    >
                        Work
                    </Button>
                    <Button
                        variant={mode === "SHORT_BREAK" ? "default" : "outline"}
                        onClick={() => setTimerMode("SHORT_BREAK")}
                        size="sm"
                    >
                        Short
                    </Button>
                    <Button
                        variant={mode === "LONG_BREAK" ? "default" : "outline"}
                        onClick={() => setTimerMode("LONG_BREAK")}
                        size="sm"
                    >
                        Long
                    </Button>
                </div>

                <div className="text-6xl font-bold text-center tabular-nums">
                    {formatTime(timeLeft)}
                </div>

                <div className="flex justify-center gap-4">
                    <Button onClick={toggleTimer} size="lg" className="w-32">
                        {isActive ? (
                            <>
                                <Pause className="mr-2 h-4 w-4" /> Pause
                            </>
                        ) : (
                            <>
                                <Play className="mr-2 h-4 w-4" /> Start
                            </>
                        )}
                    </Button>
                    <Button onClick={resetTimer} variant="outline" size="icon">
                        <RotateCcw className="h-4 w-4" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};
