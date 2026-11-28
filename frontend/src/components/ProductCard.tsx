import type { Product } from "../types/product";

type ProductCardProps = {
    product: Product;
};

function ProductCard({ product }: ProductCardProps) {
    return (
        <div>
            <h2>Product name : {product.name}</h2>
            <p>Price : {product.price}</p>
            <p>Id : {product.id}</p>
        </div>
    );
}

export default ProductCard;