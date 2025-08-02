/* eslint-disable @typescript-eslint/no-explicit-any */
import {Pagination} from "@/interface/types/api-response.type.ts";

export function getPagination(query: any) {
    const page = parseInt(query.page as string) || 1
    const size = parseInt(query.size as string) || 10
    const skip = (page - 1) * size
    return { page, size, skip }
}

export function buildPagination(
    currentPage: number,
    itemsByPage: number,
    totalItems: number
): Pagination {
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
