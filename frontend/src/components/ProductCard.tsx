import type { Product } from "../types/product";
import { useState } from "react";
import { ProductEditForm } from "./ProductEditForm";

type ProductCardProps = {
    product: Product;
    onProductUpdated: () => void;
};

function ProductCard({ product, onProductUpdated }: ProductCardProps) {

    const [isEditing, setIsEditing] = useState(false);

    const handleProductUpdated = () => {
        onProductUpdated();
        setIsEditing(false);
    };



    return (
        <div>
            <h2>Product name : {product.name}</h2>
            <p>Price : {product.price}</p>
            <p>Id : {product.id}</p>
            {!isEditing && (
                <button onClick={() => setIsEditing(true)}>
                    Edit Price
                </button>
            )}
            {isEditing && (
                <div>
                    <ProductEditForm product={product} onProductUpdated={handleProductUpdated}></ProductEditForm>
                    <button onClick={() => setIsEditing(false)}>Cancel</button>
                </div>
            )}
        </div>
    );
}

export default ProductCard;