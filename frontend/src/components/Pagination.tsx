import type { PaginationInfo } from "../types/product";

type PaginationProps = {
    pagination: PaginationInfo;
    onPageChange: (page: number) => void;
};

function Pagination({ pagination, onPageChange }: PaginationProps) {
    return (
        <div>
            <h2>Page {pagination.page} of {pagination.totalPages}</h2>

            <button disabled={!pagination.hasPreviousPage} onClick={() => onPageChange(pagination.page - 1)}>Previous</button>
            <button disabled={!pagination.hasNextPage } onClick={() => onPageChange(pagination.page + 1)}>Next</button>
        </div>
    );
}

export default Pagination;