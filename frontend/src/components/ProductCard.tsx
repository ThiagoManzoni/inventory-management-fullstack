import type { Product } from "../types/product";
import { useState } from "react";
import { ProductEditForm } from "./ProductEditForm";
import { deleteProduct } from "../services/productService";
import { ErrorMessage } from "./ErrorMessage";
import { Button } from "../components/Button";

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
            setDeleteError(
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
                <Button label="Edit Price" onClick={() => setIsEditing(true)}></Button>
            )}
            {isEditing && (
                <div>
                    <ProductEditForm product={product} onProductUpdated={handleProductUpdated}></ProductEditForm>
                    <Button onClick={() => setIsEditing(false)} label="Cancel"></Button>
                </div>
            )}
            {!isEditing && !isDeleting && (
                <Button label="Delete Product" onClick={() => setIsDeleting(true)}></Button>
            )}

            {isDeleting && (
                <div>
                    <h3>Delete {product.name} ?</h3>

                    <p>Are you sure you want to delete this product</p>

                    <Button onClick={handleDelete} disabled={isSubmittingDelete} isLoading = {isSubmittingDelete} label="Confirm Delete" loadingLabel="Deleting..."></Button>

                    <Button onClick={() => setIsDeleting(false)} disabled={isSubmittingDelete} label="Cancel"></Button>

                </div>
            )}

            {deleteError && <ErrorMessage message={deleteError}></ErrorMessage>}
        </div>
    );
}

export default ProductCard;