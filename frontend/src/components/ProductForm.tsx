import { ErrorMessage } from "./ErrorMessage";
import { Button } from "../components/Button";
import { useProductForm } from "../hook/useProductForm";
import type { ProductFormProps } from "../types/product";

export const ProductForm = ({ onProductCreated }: ProductFormProps) => {
   
    const {
        handleSubmit,
        changeName,
        changePrice,
        name,
        price,
        nameError,
        priceError,
        error,
        isSubmitting,
    } = useProductForm({onProductCreated})

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <div>
                    <input
                        type="text"
                        value={name}
                        onChange={(event) => changeName(event.target.value)}
                        placeholder="Product name"
                    />
                    {nameError && <p>{nameError}</p>}
                </div>

                <div>
                    <input
                        type="number"
                        value={price}
                        onChange={(event) => changePrice(event.target.value)}
                        placeholder="Product price"
                    />
                    {priceError && <p>{priceError}</p>}
                </div>

                <Button type = "submit" disabled = {isSubmitting} isLoading = {isSubmitting} label = "Create Product" loadingLabel = "Creating product..."></Button>

                {error && <ErrorMessage message={error}></ErrorMessage>}
            </form>
        </div>
    );
};
