import Pagination from "./components/Pagination";
import ProductList from "./components/ProductList"
import ProductSearch from "./components/ProductSearch";
import { ProductForm } from "./components/ProductForm";
import { useProducts } from "./hook/useProduct";
import { ErrorMessage } from "./components/ErrorMessage";
import { Panel } from "./components/Panel";
import { Button } from "./components/Button";
import { ViewSelector } from "./components/ViewSelector";
import { ProductSummaryMemo } from "./components/ProductSummaryMemo";
import { useCallback } from "react";
import { InventoryManager } from "./components/InventoryManager";
import { ProductRegistrationForm } from "./components/ProductRegistrationForm";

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

  const handleProductUpdated = useCallback(() => {
    refreshProducts()
  }, [refreshProducts])

  const handleProductCreated = useCallback(() => {
    changePage(1);
    refreshProducts();
  }, [changePage, refreshProducts])

  const handleProductDeleted = useCallback(() => {
    refreshProducts()
  }, [refreshProducts])

  return (
    <main>
      <h1>Inventory Management</h1>

      <ProductSearch
        search={search}
        onSearchChange={changeSearch}
      />

      <ViewSelector></ViewSelector>

      {products.length === 0 && !loading && !error && (
        <p>No products found</p>
      )}

      {loading && <p>Loading products...</p>}

      {!loading && error && (
        <div>
          <ErrorMessage message={error}></ErrorMessage>
          <Button onClick={refreshProducts} label="Retry"></Button>
        </div>
      )}

      {!loading && !error && (

        <div>

          {products.length !== 0 && (
            <Panel title="Products">
              <ProductSummaryMemo products={products}></ProductSummaryMemo>
              <ProductList products={products} onProductUpdated={handleProductUpdated} onProductDeleted={handleProductDeleted}></ProductList>
              {pagination && pagination.totalPages > 0 && (
                <Pagination
                  pagination={pagination}
                  onPageChange={changePage}
                />
              )}
            </Panel>
          )}


        </div>
      )}

      <Panel title="Inventory">
        <InventoryManager />
      </Panel>
      <Panel title="Create Product">
        <ProductForm onProductCreated={handleProductCreated}></ProductForm>
      </Panel>

      <Panel title="Product Validation">
        <ProductRegistrationForm onProductCreated={handleProductCreated}/>
      </Panel>

    </main>
  );
}

export default App;