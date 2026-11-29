export class SimpleLock {
    private activeKeys = new Set<string>();

    public acquire(key: string): boolean{
        if(this.activeKeys.has(key)){
            return false;
        }
        this.activeKeys.add(key);
        return true;
    }

    public release(key: string){
        this.activeKeys.delete(key);
    }
}