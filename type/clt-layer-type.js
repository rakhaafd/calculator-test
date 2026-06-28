class CLTLayerType {
    /**
     * @param {string} name - e.g., 'Layer 1'
     * @param {number} thickness - Layer thickness in mm
     * @param {number} angle - Orientation angle (0 or 90 degrees)
     * @param {MaterialGradeType} materialGrade - The material grade of this layer
     */
    constructor(name, thickness, angle, materialGrade) {
        this.name = name;
        this.thickness = thickness;
        this.angle = angle;
        this.materialGrade = materialGrade;
    }

    // Helper methods to get correct Modulus based on orientation
    getE() {
        return this.angle === 0 ? this.materialGrade.E : this.materialGrade.E90;
    }

    getG() {
        return this.angle === 0 ? this.materialGrade.G : this.materialGrade.G90;
    }
} 