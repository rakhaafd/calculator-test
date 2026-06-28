class CLTLayerPropertiesType {
    constructor(layer, z_i, I_i, A_i, EI_layer) {
        this.layer = layer;
        this.z_i = z_i;       // distance to neutral axis
        this.I_i = I_i;       // Moment of inertia
        this.A_i = A_i;       // Area
        this.EI_layer = EI_layer; // Effective stiffness contribution
    }
}