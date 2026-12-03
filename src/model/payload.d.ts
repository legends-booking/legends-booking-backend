export interface ClassFilters{
    from_date?: Date;
    to_date?: Date;
    status?: string;
}

export interface NewClass{
    start_time: string;
    end_time: string;
    class_date: string;
    capacity: number;
    class_type: number;
}

export interface NewClassType{
    name: string;
    description: string | null;
    image: string | null;
    credit: boolean;
}

