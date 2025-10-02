export type AccountType = 'LDAP' | 'Локальная';

export interface Account {
    id: string;
    labels: string[];
    type: AccountType;
    login: string;
    password: string | null;
}