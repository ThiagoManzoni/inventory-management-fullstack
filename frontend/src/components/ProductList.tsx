import type { Product } from "../types/product";
import ProductCard from "./ProductCard";

type ProductListProps = {
    products: Product[];
    onProductUpdated: () => void
    onProductDeleted: () => void;
};

function ProductList({ products, onProductUpdated, onProductDeleted }: ProductListProps) {
    return (
        <div>
            {products.map((product) => (

                <ProductCard key={product.id} product={product} onProductUpdated={onProductUpdated} onProductDeleted={onProductDeleted}></ProductCard>

            ))}
            {products.length === 0 && (
                <p>No products found</p>
            )}
        </div>
    );
}

export default ProductList;