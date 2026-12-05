import { useState, useEffect } from "react"
import { getProducts } from "../services/productService";
import type { PaginationInfo, Product, ProductsResponse } from "../types/product";

export const useProducts = () => {

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setDebouncedSearch(search);
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [search]);


    const refreshProducts = () => {
        setRefreshKey((previous) => previous + 1)
    }

    const changePage = (newPage: number): void => {

        if (Number.isInteger(newPage) && newPage >= 1) {

            setPage(newPage);

        }
    }

    const changeSearch = (value : string) => {
        setSearch(value);
        changePage(1);
    }

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError(null);

        const loadProducts = async () => {

            try {

                const result: ProductsResponse = await getProducts(debouncedSearch, page, 2, controller.signal)

                const lastPage = Math.max(1, result.pagination.totalPages);

                if (page > lastPage) {
                    setPage(lastPage);
                    return;
                }

                setProducts(result.data);
                setPagination(result.pagination);

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                if (error instanceof Error) {
                    setError(error.message);
                } else {
                    setError("An unexpected error occurred");
                }

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadProducts();

        return () => controller.abort();


    }, [debouncedSearch, page, refreshKey]);


    return {
        products,
        loading,
        error,
        page,
        pagination,
        search,
        changeSearch,
        changePage,
        refreshProducts
    }
}
