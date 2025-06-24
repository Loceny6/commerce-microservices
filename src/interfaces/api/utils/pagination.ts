import {Pagination} from "../types/api-response.type.ts";

export function buildPaginationMeta(
    currentPage: number,
    itemsByPage: number,
    totalItems: number
) :Pagination {
    const totalPages = Math.ceil(totalItems / itemsByPage)
    const previousPage = currentPage > 1 ? currentPage - 1 : null
    const nextPage = currentPage < totalPages ? currentPage + 1 : null

    return {
        totalItems,
        totalPages,
        itemsByPage,
        currentPage,
        nextPage,
        previousPage
    }
}
