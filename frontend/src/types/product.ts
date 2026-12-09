export type Product = {
    id: number;
    name: string;
    price: string;
};

export type PaginationInfo = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
};

export type ProductsResponse = {
    data: Product[];
    pagination: PaginationInfo;
};

export type CreateProductInput = {
    name : string ;
    price : number;
}
export type ProductEditFormProps = {
    product: Product;
    onProductUpdated: () => void;
};

export type ProductFormProps = {
    onProductCreated: () => void;
};