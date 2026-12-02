import { useEffect, useState } from "react";
import Pagination from "./components/Pagination";
import ProductList from "./components/ProductList"
import ProductSearch from "./components/ProductSearch";
import { ProductForm } from "./components/ProductForm";
import { useProducts } from "./hook/useProduct";
function App() {
  
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
 
  const {
    products,
    loading,
    error,
    pagination,
    setPage,
    refreshProducts
  } = useProducts(debouncedSearch);

  const handleProductUpdated = () => {
    refreshProducts();
  }

  const handleProductCreated = () => {
    setPage(1);
    refreshProducts();
  }

  const handleProductDeleted = () => {
    refreshProducts();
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