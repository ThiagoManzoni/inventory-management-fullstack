import { useAsyncData } from "../hook/useAsyncData";
import { getProducts } from "../services/productService";
type Product = {
    id: number;
    name: string;
    price: number;
};

const fetchCatalogProducts = async (): Promise<Product[]> => {
    const controller = new AbortController();

    const response = await getProducts("", 1, 10, controller.signal);

    return response.data.map((product) => ({
        id: product.id,
        name: product.name,
        price: Number(product.price)
    }));
};

export const ProductCatalog = () => {


    const { data, loading, error } = useAsyncData(fetchCatalogProducts);

    if (loading) {
        return <p>Loading products...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!data || data.length === 0) {
        return <p>No products available</p>;
    }

    return (
        <div>

            {data.map((product) => (
                <div key={product.id}>
                    <p>Name: {product.name}</p>
                    <p>Price: {product.price}</p>
                </div>
            ))}
        </div>
    );
};