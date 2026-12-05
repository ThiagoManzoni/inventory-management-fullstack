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

      {products.length === 0 && !loading && !error && (
        <p>No products found</p>
      )}

      {loading && <p>Loading products...</p>}

      {!loading && error && (
        <div>
          <p>{error}</p>
          <button onClick={refreshProducts}>Retry</button>
        </div>
      )}

      {!loading && !error && (
        <div>

        {products.length !== 0 && (
          <div>
            <ProductList products={products} onProductUpdated={handleProductUpdated} onProductDeleted={handleProductDeleted}></ProductList>
          </div>
        )} 

          {pagination && pagination.totalPages > 0 &&(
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