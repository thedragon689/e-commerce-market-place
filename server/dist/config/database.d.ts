import { Pool } from 'pg';
export declare const initializeDatabase: () => Promise<Pool>;
export default initializeDatabase;
export declare const query: (text: string, params?: any[]) => Promise<import("pg").QueryResult<any> | {
    rows: never[];
    rowCount: number;
}>;
//# sourceMappingURL=database.d.ts.map