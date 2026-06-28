class CLTLayupType {
    constructor() {
        this.name = 'CLT Layup';
        /**
         * @type {CLTLayerType[]}
         */
        this.layers = [];
    }

    addLayer(layer) {
        this.layers.push(layer);
    }

    getLayers() {
        return this.layers;
    }

    getLayerCount() {
        return this.layers.length;
    }

    isSymmetric() {
        const count = this.getLayerCount();
        if (count === 0) return true;
        
        for (let i = 0; i < Math.floor(count / 2); i++) {
            const topLayer = this.layers[i];
            const bottomLayer = this.layers[count - 1 - i];
            
            if (topLayer.thickness !== bottomLayer.thickness ||
                topLayer.angle !== bottomLayer.angle ||
                topLayer.E !== bottomLayer.E ||
                topLayer.G !== bottomLayer.G) {
                return false;
            }
        }
        return true;
    }
}