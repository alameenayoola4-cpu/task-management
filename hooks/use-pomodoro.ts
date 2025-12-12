"use client";

import { useState, useEffect, useCallback } from "react";

type TimerMode = "WORK" | "SHORT_BREAK" | "LONG_BREAK";

export const usePomodoro = () => {
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState<TimerMode>("WORK");

    const toggleTimer = useCallback(() => {
        setIsActive(!isActive);
    }, [isActive]);

    const resetTimer = useCallback(() => {
        setIsActive(false);
        if (mode === "WORK") setTimeLeft(25 * 60);
        if (mode === "SHORT_BREAK") setTimeLeft(5 * 60);
        if (mode === "LONG_BREAK") setTimeLeft(15 * 60);
    }, [mode]);

    const setTimerMode = useCallback((newMode: TimerMode) => {
        setMode(newMode);
        setIsActive(false);
        if (newMode === "WORK") setTimeLeft(25 * 60);
        if (newMode === "SHORT_BREAK") setTimeLeft(5 * 60);
        if (newMode === "LONG_BREAK") setTimeLeft(15 * 60);
    }, []);

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;

        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((time) => time - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            // Optional: Play sound or notification
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isActive, timeLeft]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    return {
        timeLeft,
        isActive,
        mode,
        toggleTimer,
        resetTimer,
        setTimerMode,
        formatTime,
    };
};
