import { WebPlugin } from '@capacitor/core';
import type { AppTransaction, NativePurchasesPlugin, Product, PURCHASE_TYPE, SubscriptionReplacementMode, Transaction } from './definitions';
export declare class NativePurchasesWeb extends WebPlugin implements NativePurchasesPlugin {
    configure(options?: {
        autoFinishTransactions?: boolean;
    }): Promise<void>;
    getUnfinishedTransactions(options?: {
        includeUnverified?: boolean;
    }): Promise<{
        transactions: Transaction[];
    }>;
    finishTransaction(options: {
        transactionId: string;
        allowUnverified?: boolean;
    }): Promise<void>;
    restorePurchases(): Promise<void>;
    getProducts(options: {
        productIdentifiers: string[];
        productType?: PURCHASE_TYPE;
    }): Promise<{
        products: Product[];
    }>;
    getProduct(options: {
        productIdentifier: string;
        productType?: PURCHASE_TYPE;
    }): Promise<{
        product: Product;
    }>;
    purchaseProduct(options: {
        productIdentifier: string;
        planIdentifier?: string;
        offerToken?: string;
        productType?: PURCHASE_TYPE;
        quantity?: number;
        billingPlanType?: 'monthly' | 'upFront';
        appAccountToken?: string;
        isConsumable?: boolean;
        autoAcknowledgePurchases?: boolean;
        oldPurchaseToken?: string;
        oldProductIdentifier?: string;
        replacementMode?: SubscriptionReplacementMode;
    }): Promise<Transaction>;
    isSubscriptionReplacementSupported(): Promise<{
        supported: boolean;
    }>;
    isBillingSupported(): Promise<{
        isBillingSupported: boolean;
    }>;
    getPluginVersion(): Promise<{
        version: string;
    }>;
    getPurchases(options?: {
        productType?: PURCHASE_TYPE;
        appAccountToken?: string;
        onlyCurrentEntitlements?: boolean;
    }): Promise<{
        purchases: Transaction[];
    }>;
    manageSubscriptions(): Promise<void>;
    presentOfferCodeRedeemSheet(): Promise<void>;
    acknowledgePurchase(options: {
        purchaseToken: string;
    }): Promise<void>;
    consumePurchase(options: {
        purchaseToken: string;
    }): Promise<void>;
    getStorefront(): Promise<{
        countryCode: string;
        storefrontId?: string;
    }>;
    getAppTransaction(): Promise<{
        appTransaction: AppTransaction;
    }>;
    isEntitledToOldBusinessModel(options: {
        targetVersion?: string;
        targetBuildNumber?: string;
    }): Promise<{
        isOlderVersion: boolean;
        originalAppVersion: string;
    }>;
}
