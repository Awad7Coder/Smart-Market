export interface Paginated<T> {
    data: T[],
    meta: {
        itemPerPage: number;
        totalItems: number;
        currentPage: number;
        totalPage: number
    },
    links: {
        first: string;
        last: string;
        current: string;
        next: string | null;
        previous: string | null;
    }
}