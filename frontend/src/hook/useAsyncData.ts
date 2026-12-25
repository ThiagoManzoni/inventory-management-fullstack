import { useState, useEffect } from "react";

type AsyncFetcher<T> = (signal: AbortSignal) => Promise<T>;

export const useAsyncData = <T,>(fetcher: AsyncFetcher<T>) => {

    const [data, setData] = useState<T | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {

        const controller = new AbortController()

        let active = true;

        setLoading(true)
        setError(null)

        const loadData = async () => {

            try {

                const result = await fetcher(controller.signal);

                if (active && !controller.signal.aborted) {
                    setData(result);
                }

            } catch (error) {

                if (controller.signal.aborted) {return ;}
                if (active) {
                    if (error instanceof Error) {
                        setError(error.message);
                    } else {
                        setError("Internal server error");
                    }
                }

            } finally {

                if (active && !controller.signal.aborted) {
                    setLoading(false);
                }

            }

        };

        void loadData()

        return () => {
            active = false;
            controller.abort()
        };

    }, [fetcher])

    return {
        error,
        data,
        loading,
    }
}