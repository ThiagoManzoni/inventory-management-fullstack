import type { Product } from "../types/product";
import { useState } from "react";
import { ProductEditForm } from "./ProductEditForm";
import { deleteProduct } from "../services/productService";

type ProductCardProps = {
    product: Product;
    onProductUpdated: () => void;
    onProductDeleted: () => void;
};

function ProductCard({ product, onProductUpdated, onProductDeleted }: ProductCardProps) {

    const [isEditing, setIsEditing] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSubmittingDelete, setIsSubmittingDelete] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const handleDelete = async () => {
        setDeleteError(null);

        if (!Number.isInteger(product.id) || product.id <= 0) {
            setDeleteError("Invalid id");
            return
        }

        setIsSubmittingDelete(true)

        try {
            
            await deleteProduct(product.id)

            console.log("Product deleted successfully");

            onProductDeleted();
        } catch (error) {
            setDeleteError (
                error instanceof Error
                ? error.message
                : "An unexpected error occurred "
            )
        } finally {
            setIsSubmittingDelete(false);
        }
    }

    const handleProductUpdated = () => {
        onProductUpdated();
        setIsEditing(false);
    };



    return (
        <div>
            <h2>Product name : {product.name}</h2>
            <p>Price : {product.price}</p>
            <p>Id : {product.id}</p>
            {!isEditing && !isDeleting && (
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
            {!isEditing && !isDeleting && (
                <button onClick={() => setIsDeleting(true)}>
                    Delete Product
                </button>
            )}

            {isDeleting && (
                <div>
                    <h3>Delete {product.name} ?</h3>

                    <p>Are you sure you want to delete this product</p>
                    <button onClick={() => handleDelete()} disabled = {isSubmittingDelete}>{isSubmittingDelete ? "Deleting..." : "Confirm Delete"}</button>

                    <button onClick={() => setIsDeleting(false)} disabled = {isSubmittingDelete}>Cancel</button>

                </div>
            )}

            {deleteError && <p>{deleteError}</p>}
        </div>
    );
}

export default ProductCard;