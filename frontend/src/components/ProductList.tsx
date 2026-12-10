import type { Product } from "../types/product";
import ProductCard from "./ProductCard";
import { useView } from "../hook/useView";

type ProductListProps = {
    products: Product[];
    onProductUpdated: () => void
    onProductDeleted: () => void;
};

function ProductList({ products, onProductUpdated, onProductDeleted }: ProductListProps) {

    const { viewMode } = useView()

    const className = viewMode === "grid" ? "product-grid" : "product-list"

    return (
        <div className= {className}>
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