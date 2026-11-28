import type { Product } from "../types/product";
import ProductCard from "./ProductCard";

type ProductListProps = {
    products: Product[];
};

function ProductList({ products }: ProductListProps) {
    return (
        <div>
            {products.map((product) => (

                <ProductCard key={product.id} product={product}></ProductCard>

            ))}
            {products.length === 0 && (
                <p>No products found</p>
            )}
        </div>
    );
}

export default ProductList;