import { useEffect, useState } from "react";

type Product = {
  id: number;
  name: string;
  price: string;
};

type ProductsResponse = {
  data: Product[];
};

function App() {

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    const loadProducts = async () => {
      try {
        const response = await fetch(
          `http://localhost:3001/products?search=${encodeURIComponent(debouncedSearch)}`,
          {
            signal: controller.signal
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const result: ProductsResponse = await response.json();

        setProducts(result.data);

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


  }, [debouncedSearch]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [search]);

  return (
    <main>
      <h1>Inventory Management</h1>

      <input type="text" value={search} onChange={(event) => setSearch(event.target.value)}
        placeholder="Search products"
      />

      {loading && <p>Loading products...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && (
        <div>

          {products.map((product) => (

            <div key={product.id}>
              <h2>Product name : {product.name}</h2>
              <p>Product price : {product.price}</p>
            </div>

          ))}

          {products.length === 0 && <p>No products found</p>}
        </div>
      )}

    </main>
  );
}

export default App;