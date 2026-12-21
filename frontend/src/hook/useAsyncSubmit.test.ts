
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsyncSubmit } from "./useAsyncSubmit";

describe("useAsyncSubmit", () => {
    it("should initialize with default status", () => {
        const action = vi.fn(async (_value: string) => {});

        const { result } = renderHook(() => useAsyncSubmit(action));

        expect(result.current.isSubmitting).toBe(false);
        expect(result.current.isSuccess).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it("should execute the action with submitted data", async () => {
        const action = vi.fn(async (_value: string) => {});

        const { result } = renderHook(() => useAsyncSubmit(action));

        await act(async () => {
            await result.current.submit("Keyboard");
        });

        expect(action).toHaveBeenCalledExactlyOnceWith("Keyboard");
    });

    it("should mark successful submissions", async () => {
        const action = vi.fn(async (_value: string) => {});

        const { result } = renderHook(() => useAsyncSubmit(action));

        await act(async () => {
            await result.current.submit("Mouse");
        });

        expect(result.current.isSuccess).toBe(true);
        expect(result.current.isSubmitting).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it("should expose the submitting state while pending", async () => {
        let resolveAction!: () => void;

        const action = vi.fn(
            () => new Promise<void>((resolve) => {
                resolveAction = resolve;
            })
        );

        const { result } = renderHook(() => useAsyncSubmit(action));

        let submission!: Promise<void>;

        act(() => {
            submission = result.current.submit("Monitor");
        });

        expect(result.current.isSubmitting).toBe(true);
        expect(result.current.isSuccess).toBe(false);

        await act(async () => {
            resolveAction();
            await submission;
        });

        expect(result.current.isSubmitting).toBe(false);
        expect(result.current.isSuccess).toBe(true);
    });

    it("should prevent duplicate submissions", async () => {
        let resolveAction!: () => void;

        const action = vi.fn(
            () => new Promise<void>((resolve) => {
                resolveAction = resolve;
            })
        );

        const { result } = renderHook(() => useAsyncSubmit(action));

        let firstSubmission!: Promise<void>;

        act(() => {
            firstSubmission = result.current.submit("First");
            void result.current.submit("Second");
        });

        expect(action).toHaveBeenCalledTimes(1);
        expect(action).toHaveBeenCalledWith("First");

        await act(async () => {
            resolveAction();
            await firstSubmission;
        });
    });

    it("should capture errors from rejected actions", async () => {
        const action = vi.fn(async (_value: string) => {
            throw new Error("Network failure");
        });

        const { result } = renderHook(() => useAsyncSubmit(action));

        await act(async () => {
            await result.current.submit("Keyboard");
        });

        expect(result.current.error).toBe("Network failure");
        expect(result.current.isSuccess).toBe(false);
        expect(result.current.isSubmitting).toBe(false);
    });

    it("should handle non-Error rejections", async () => {
        const action = vi.fn(async (_value: string) => {
            throw "Unexpected failure";
        });

        const { result } = renderHook(() => useAsyncSubmit(action));

        await act(async () => {
            await result.current.submit("Mouse");
        });

        expect(result.current.error).toBe("An unexpected error occurred");
    });

    it("should release the lock after an error", async () => {
        const action = vi.fn()
            .mockRejectedValueOnce(new Error("Temporary failure"))
            .mockResolvedValueOnce(undefined);

        const { result } = renderHook(() => useAsyncSubmit<string>(action));

        await act(async () => {
            await result.current.submit("First");
        });

        await act(async () => {
            await result.current.submit("Second");
        });

        expect(action).toHaveBeenCalledTimes(2);
        expect(result.current.isSuccess).toBe(true);
        expect(result.current.error).toBeNull();
    });

    it("should clear status after resetting", async () => {
        const action = vi.fn(async (_value: string) => {});

        const { result } = renderHook(() => useAsyncSubmit(action));

        await act(async () => {
            await result.current.submit("Keyboard");
        });

        act(() => {
            result.current.resetStatus();
        });

        expect(result.current.isSuccess).toBe(false);
        expect(result.current.error).toBeNull();
        expect(result.current.isSubmitting).toBe(false);
    });

    it("should ignore resets while submitting", async () => {
        let resolveAction!: () => void;

        const action = vi.fn(
            () => new Promise<void>((resolve) => {
                resolveAction = resolve;
            })
        );

        const { result } = renderHook(() => useAsyncSubmit(action));

        let submission!: Promise<void>;

        act(() => {
            submission = result.current.submit("Keyboard");
            result.current.resetStatus();
        });

        expect(result.current.isSubmitting).toBe(true);

        await act(async () => {
            resolveAction();
            await submission;
        });

        expect(result.current.isSuccess).toBe(true);
    });
});
