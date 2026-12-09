import { ErrorMessage } from "../components/ErrorMessage";
import { Button } from "../components/Button";
import type { ProductEditFormProps } from "../types/product";
import { useProductEditForm } from "../hook/useProductEditForm";

export const ProductEditForm = ({ product, onProductUpdated }: ProductEditFormProps) => {

    const {
        handleSubmit,
        changeNewPrice,
        newPrice,
        priceError,
        error,
        isSubmitting,
    } = useProductEditForm ({product, onProductUpdated})

    return (
        <div>
            <form onSubmit={handleSubmit}>

                <h2>{product.name}</h2>
                <input type="text" value={newPrice} onChange={(event) => changeNewPrice(event.target.value)} />

                {priceError && (<p>{priceError}</p>)}
                <Button type="submit" disabled={isSubmitting} isLoading={isSubmitting} label="Save Changes" loadingLabel="Saving..."></Button>
            </form>

            {error && (<ErrorMessage message={error}></ErrorMessage>)}
        </div>
    );
};