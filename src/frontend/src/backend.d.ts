import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface GlossaryTerm {
    id: bigint;
    subject: string;
    englishTerm: string;
    teluguScript: string;
    exampleEnglish: string;
    teluguTranslit: string;
    exampleTelugu: string;
    definition: string;
}
export interface Result {
    totalQueries: bigint;
    glossaryCount: bigint;
    topTerms: Array<{
        count: bigint;
        term: string;
    }>;
    syntaxMapCount: bigint;
    silentInquiryCount: bigint;
}
export interface UserProfile {
    name: string;
}
export interface RegisterExample {
    id: bigint;
    formalText: string;
    operation: string;
    informalText: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createSession(): Promise<string>;
    getAllExamples(): Promise<Array<RegisterExample>>;
    getAllTerms(): Promise<Array<GlossaryTerm>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getTermsBySubject(subject: string): Promise<Array<GlossaryTerm>>;
    getUsageSummary(): Promise<Result>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    logUsage(feature: string, termQueried: string, sessionId: string): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchGlossary(searchQuery: string): Promise<Array<GlossaryTerm>>;
}
