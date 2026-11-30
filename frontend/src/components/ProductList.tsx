import type { Product } from "../types/product";
import ProductCard from "./ProductCard";

type ProductListProps = {
    products: Product[];
    onProductUpdated: () => void
};

function ProductList({ products , onProductUpdated }: ProductListProps) {
    return (
        <div>
            {products.map((product) => (

                <ProductCard key={product.id} product={product} onProductUpdated={onProductUpdated}></ProductCard>

            ))}
            {products.length === 0 && (
                <p>No products found</p>
            )}
        </div>
    );
}

export default ProductList;