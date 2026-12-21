import { useState, useRef } from "react";

export type AsyncSubmitState = {
    isSubmitting: boolean;
    error: string | null;
    isSuccess: boolean;
};

type AsyncAction<T> = (data: T) => Promise<void>;

export const useAsyncSubmit = <T,>(action: AsyncAction<T>) => {

    const submittingRef = useRef(false)

    const [isSuccess, setIsSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)


    const submit = async (data: T) => {


        if (submittingRef.current) return;

        setIsSubmitting(true)
        setError(null)
        setIsSuccess(false)

        submittingRef.current = true 
        try {

            await action(data)

            setIsSuccess(true)
        } catch (error) {

            if (error instanceof Error) {

                setError(error.message)

            } else {
                setError("An unexpected error occurred")
            }

        } finally {

            setIsSubmitting(false)

            submittingRef.current = false
        }
    }

    const resetStatus = () => {
        if (submittingRef.current) {
            return ;
        }
       
        setIsSuccess(false)
        setError(null)
    }

    return {
        isSuccess,
        isSubmitting,
        error,
        resetStatus,
        submit,
    }
};