/**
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
            let E_xx = layer.getE(); // getting effective E based on angle
            
            let EI_layer = (E_xx * I_i) + (E_xx * A_i * Math.pow(z_i, 2));
            EI_eff += EI_layer;
            
            // Store the individual layer properties
            result.layerProperties.push(new CLTLayerPropertiesType(layer, z_i, I_i, A_i, EI_layer));
            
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
                    let G_R = transLayer.layer.getG();
                    let d = transLayer.thickness;
                    gamma = 1 / (1 + (Math.pow(Math.PI, 2) * ll.layer.getE() * ll.A * d) / (Math.pow(Lref, 2) * G_R * beff));
                }
            }
            
            let EI_layer = (ll.layer.getE() * ll.I) + (gamma * ll.layer.getE() * ll.A * Math.pow(ll.z_i, 2));
            EI_eff += EI_layer;
            
            result.layerProperties.push(new CLTLayerPropertiesType(ll.layer, ll.z_i, ll.I, ll.A, EI_layer));
        }

        result.effectiveBendingStiffness = EI_eff;
        return result;
    }
}

