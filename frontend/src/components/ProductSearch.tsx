type ProductSearchProps = {
    search: string;
    onSearchChange: (value: string) => void;
};

function ProductSearch({ search, onSearchChange }: ProductSearchProps) {
    return (
        <div>
            <input type="text" value={search} onChange={(event) => onSearchChange(event.target.value)} 
            placeholder="Search products"/>
        </div>
    );
}

export default ProductSearch;