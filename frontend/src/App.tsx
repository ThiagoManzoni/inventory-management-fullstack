import { useEffect, useState } from "react";
import Pagination from "./components/Pagination";
import type { Product, ProductsResponse, PaginationInfo } from "./types/product";
import ProductList from "./components/ProductList"
import ProductSearch from "./components/ProductSearch";
import { ProductForm } from "./components/ProductForm";

function App() {

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleProductUpdated = () => {
    setRefreshKey((previous) => previous + 1)
  }

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    const loadProducts = async () => {
      try {
        const response = await fetch(
          `http://localhost:3001/products?search=${encodeURIComponent(debouncedSearch)}&page=${page}&limit=2`,
          {
            signal: controller.signal
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const result: ProductsResponse = await response.json();

        if (page > result.pagination.totalPages) {
          const lastPage = Math.max(1, result.pagination.totalPages)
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

  const handleProductCreated = () => {
    setPage(1);
    setRefreshKey((previous) => previous + 1)
  }

  const handleProductDeleted = () => {
    setRefreshKey((previous) => previous + 1)
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [search]);

  return (
    <main>
      <h1>Inventory Management</h1>

      <ProductSearch
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1)
        }}
      />

      {loading && <p>Loading products...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && (
        <div>

          <ProductList products={products} onProductUpdated={handleProductUpdated} onProductDeleted={handleProductDeleted}></ProductList>

          {pagination && (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      <ProductForm onProductCreated={handleProductCreated}></ProductForm>

    </main>
  );
}

export default App;