
import { useMemo } from "react";
import type { Product } from "../types/product";

export type ProductSummaryProps = {
    products: Product[];
};

export const ProductSummary = ({ products }: ProductSummaryProps) => {

    const { totalProducts, totalPrice, averagePrice, mostExpensiveProduct } = useMemo(() => {

        const totalProducts = products.length;

        const totalPrice = products.reduce((total, product) => {
            return total + Number(product.price);
        }, 0);

        const averagePrice = totalProducts > 0 ? totalPrice / totalProducts : 0;

        const mostExpensiveProduct = products.reduce<Product | null>((mostExpensive, product) => {
            
            if (mostExpensive === null || Number(product.price) > Number(mostExpensive.price)) {
                return product;
            }

            return mostExpensive;
        },
            null
        );

        return {
            totalProducts,
            totalPrice,
            averagePrice,
            mostExpensiveProduct
        };
    }, [products]);

    return (
        <section>
            <h2>Product Summary</h2>

            <p>Total products: {totalProducts}</p>

            <p>Total value: {totalPrice.toFixed(2)}</p>

            <p>Average price: {averagePrice.toFixed(2)}</p>

            <p>
                Most expensive:{" "}
                {mostExpensiveProduct
                    ? mostExpensiveProduct.name
                    : "No products available"}
            </p>
        </section>
    );
};
