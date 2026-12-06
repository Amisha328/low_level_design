export class Product {
    constructor(
        private productId: string,
        private productName: string,
        private quantity: number = 0,
        private price: number
    ){}

    public updateProductPrice(price: number): void {
        this.price = price
    }

    public getProductPrice(): number {
        return this.price;
    }

    public getProductId(): string {
        return this.productId;
    }

    public getProductName(): string {
        return this.productName;
    }

    public getProductQuanity(): number {
        return this.quantity;
    }

    public updateProductQuanity(quantity: number){
        this.quantity += quantity;
    }
}