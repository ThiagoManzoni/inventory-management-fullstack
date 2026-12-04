import Pagination from "./components/Pagination";
import ProductList from "./components/ProductList"
import ProductSearch from "./components/ProductSearch";
import { ProductForm } from "./components/ProductForm";
import { useProducts } from "./hook/useProduct";
function App() {

  const {
    products,
    loading,
    error,
    pagination,
    search,
    changeSearch,
    changePage,
    refreshProducts
  } = useProducts();

  const handleProductUpdated = () => {
    refreshProducts();
  }

  const handleProductCreated = () => {
    changePage(1);
    refreshProducts();
  }

  const handleProductDeleted = () => {
    refreshProducts();
  }

  return (
    <main>
      <h1>Inventory Management</h1>

      <ProductSearch
        search={search}
        onSearchChange={changeSearch}
      />

      {loading && <p>Loading products...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && (
        <div>

          <ProductList products={products} onProductUpdated={handleProductUpdated} onProductDeleted={handleProductDeleted}></ProductList>

          {pagination && (
            <Pagination
              pagination={pagination}
              onPageChange={changePage}
            />
          )}
        </div>
      )}

      <ProductForm onProductCreated={handleProductCreated}></ProductForm>

    </main>
  );
}

export default App;