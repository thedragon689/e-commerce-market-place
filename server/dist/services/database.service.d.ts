import { PoolClient } from 'pg';
declare class DatabaseService {
    private pool;
    private static instance;
    constructor();
    static getInstance(): DatabaseService;
    testConnection(): Promise<void>;
    query(text: string, params?: any[]): Promise<any>;
    getClient(): Promise<PoolClient>;
    transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T>;
    close(): Promise<void>;
}
export { DatabaseService };
declare const _default: DatabaseService;
export default _default;
//# sourceMappingURL=database.service.d.ts.map