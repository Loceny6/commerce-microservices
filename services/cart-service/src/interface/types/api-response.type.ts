export interface ApiResponseType<T> {
    status: number,
    success: boolean,
    message: string
    data?: T
    error?: string
    timestamp: string
    path: string
    pagination?: Pagination
}

export interface Pagination {
    totalItems: number
    totalPages: number
    itemsByPage: number
    currentPage: number
    nextPage:  number | null
    previousPage:  number | null
}
