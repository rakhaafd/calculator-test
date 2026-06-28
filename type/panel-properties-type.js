class PanelPropertiesType {
    constructor() {
        // Output results
        this.layers = []; // Original CLTLayupType layers
        this.layerProperties = []; // Array of CLTLayerPropertiesType
        this.methodUsed = ''; // 'Shear Analogy' or 'Gamma'
        this.effectiveBendingStiffness = 0; // EI_eff
        this.messages = []; // For any calculation messages/warnings
    }
}