class CLTLayerType {
    /**
     * @param {string} name - e.g., 'Layer 1'
     * @param {number} thickness - Layer thickness in mm
     * @param {number} angle - Orientation angle (0 or 90 degrees)
     * @param {number} e - Modulus of Elasticity (MPa)
     * @param {number} g - Shear Modulus (MPa)
     */
    constructor(name, thickness, angle, e, g) {
        this.name = name;
        this.thickness = thickness;
        this.angle = angle;
        this.E = e;
        this.G = g;
    }
} class CLTLayupType {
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
}class PanelPropertiesType {
    constructor() {
        // Output results
        this.layers = [];
        this.methodUsed = ''; // 'Shear Analogy' or 'Gamma'
        this.effectiveBendingStiffness = 0; // EI_eff
        this.messages = []; // For any calculation messages/warnings
    }
}/**
 * Class Panel Properties is used to calculate the properties of panel CLT Layup.
 * Panel properties can calculate
 *  - Shear Analogy Method
 *  - Gamma Method
 * 
 * How to use : 
 * calculate(CLTLayup) => PanelProperties
 */

// Base class for panel properties
class PanelProperties {
    calculate(cltLayup) {
        
    }
}

class ShearAnalogyMethod extends PanelProperties {
    calculate(cltLayup) {
        const result = new PanelPropertiesType();
        result.methodUsed = 'Shear Analogy';
        result.layers = cltLayup.getLayers();

        const count = cltLayup.getLayerCount();
        if (count < 3 || count > 9) {
            result.messages.push("Error: Shear Analogy method requires 3 to 9 layers.");
            return result;
        }
        if (!cltLayup.isSymmetric()) {
            result.messages.push("Error: Shear Analogy method requires a symmetric layup.");
            return result;
        }

        const beff = 1000; // mm
        let totalThickness = result.layers.reduce((sum, layer) => sum + layer.thickness, 0);
        let neutralAxis = totalThickness / 2;
        
        let EI_eff = 0;
        let currentY = 0; // distance from bottom

        // Calculate from bottom to top
        for (let i = result.layers.length - 1; i >= 0; i--) {
            let layer = result.layers[i];
            let center_y = currentY + layer.thickness / 2;
            let z_i = center_y - neutralAxis;
            
            let I_i = (beff * Math.pow(layer.thickness, 3)) / 12;
            let A_i = beff * layer.thickness;
            let E_xx = (layer.angle === 0) ? layer.E : 0;
            
            let EI_layer = (E_xx * I_i) + (E_xx * A_i * Math.pow(z_i, 2));
            EI_eff += EI_layer;
            
            currentY += layer.thickness;
        }

        result.effectiveBendingStiffness = EI_eff;
        return result;
    }
}

class GammaMethod extends PanelProperties {
    calculate(cltLayup) {
        const result = new PanelPropertiesType();
        result.methodUsed = 'Gamma Method';
        result.layers = cltLayup.getLayers();

        const count = cltLayup.getLayerCount();
        if (count !== 3 && count !== 5) {
            result.messages.push("Error: Gamma method requires exactly 3 or 5 layers.");
            return result;
        }

        const beff = 1000; // mm
        const Lref = 5000; // default span in mm

        let totalThickness = result.layers.reduce((sum, layer) => sum + layer.thickness, 0);
        let neutralAxis = totalThickness / 2;
        let currentY = 0;
        
        // Find longitudinal and transverse layers
        let longLayers = [];
        let transLayers = [];
        
        for (let i = result.layers.length - 1; i >= 0; i--) {
            let layer = result.layers[i];
            let center_y = currentY + layer.thickness / 2;
            let z_i = center_y - neutralAxis;
            
            if (layer.angle === 0) {
                longLayers.push({ layer, z_i, center_y, I: beff * Math.pow(layer.thickness, 3) / 12, A: beff * layer.thickness });
            } else {
                transLayers.push({ layer, thickness: layer.thickness });
            }
            currentY += layer.thickness;
        }

        let EI_eff = 0;
        
        // Reference middle layer is gamma = 1.0. For symmetric 3-layer, it's layer 2 (long index 1). For 5-layer, it's layer 3 (long index 1).
        // Since layers are 0-indexed in our longLayers array.
        let middleIndex = Math.floor(longLayers.length / 2);
        
        for (let i = 0; i < longLayers.length; i++) {
            let ll = longLayers[i];
            let gamma = 1.0;
            
            if (i !== middleIndex) {
                // Determine the transverse layer between this layer and the middle layer
                // For a 5 layer (long0, trans0, long1, trans1, long2), long1 is middle.
                // long0 is separated from long1 by trans0.
                let transLayerIndex = (i < middleIndex) ? i : i - 1;
                let transLayer = transLayers[transLayerIndex];
                
                if (transLayer) {
                    let G_R = transLayer.layer.G;
                    let d = transLayer.thickness;
                    gamma = 1 / (1 + (Math.pow(Math.PI, 2) * ll.layer.E * ll.A * d) / (Math.pow(Lref, 2) * G_R * beff));
                }
            }
            
            EI_eff += (ll.layer.E * ll.I) + (gamma * ll.layer.E * ll.A * Math.pow(ll.z_i, 2));
        }

        result.effectiveBendingStiffness = EI_eff;
        return result;
    }
}

const layup = new CLTLayupType();
layup.addLayer(new CLTLayerType('L1', 35, 0, 1100, 687.5));
layup.addLayer(new CLTLayerType('L2', 35, 90, 0, 62.5));
layup.addLayer(new CLTLayerType('L3', 35, 0, 1100, 687.5));
layup.addLayer(new CLTLayerType('L4', 35, 90, 0, 62.5));
layup.addLayer(new CLTLayerType('L5', 35, 0, 1100, 687.5));

const sa = new ShearAnalogyMethod();
const saRes = sa.calculate(layup);
console.log('Shear Analogy EI_eff:', saRes.effectiveBendingStiffness);

const gm = new GammaMethod();
const gmRes = gm.calculate(layup);
console.log('Gamma Method EI_eff:', gmRes.effectiveBendingStiffness);
