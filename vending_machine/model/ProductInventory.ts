import { Product } from "./Product"

export class ProductInventory {
  constructor(
    private inventoryId: string
  ){}

    private products: Map<string, Product> = new Map();

    public addProduct(product: Product): void {
        this.products.set(product.getProductId(), product);
    }

    public removeProduct(productId: string): void {
        this.products.delete(productId);
    }

    public getProduct(productId: string): Product {
        let product = this.products.get(productId);
        if(!product) throw new Error(`Product ${productId} Not Found!`)
        return product;
    }

    public updateQuantity(productId: string, quantity: number): void {
        let product = this.products.get(productId);
        if(!product) throw new Error(`Product ${productId} Not Found!`)
        product.updateProductQuanity(quantity);
    }

    public getProductQuanity(productId: string): number {
        let product = this.products.get(productId);
        if(!product) throw new Error(`Product ${productId} Not Found!`);
        return product.getProductQuanity();
    }
}