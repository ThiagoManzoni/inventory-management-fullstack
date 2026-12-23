import { useState, useEffect } from "react";
type AsyncFetcher<T> = () => Promise<T>;

export const useAsyncData = <T,>(fetcher: AsyncFetcher<T>) => {

    const [data, setData] = useState<T | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {

        let active = true;

        setLoading(true)
        setError(null)

        const loadData = async () => {

            try {

                const result = await fetcher();

                if (active) {
                    setData(result);
                }

            } catch (error) {

                if (active) {
                    if (error instanceof Error) {
                        setError(error.message);
                    } else {
                        setError("Internal server error");
                    }
                }

            } finally {

                if (active) {
                    setLoading(false);
                }

            }

        };

        void loadData()

        return () => {
            active = false;
        };

    }, [fetcher])

    return {
        error,
        data,
        loading,
    }
}