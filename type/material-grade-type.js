class MaterialGradeType {
    /**
     * @param {string} name - Grade name (e.g., 'MGP10')
     * @param {number} e - Modulus of Elasticity parallel to grain (MPa)
     * @param {number} e90 - Modulus of Elasticity perpendicular (MPa)
     * @param {number} g - Shear Modulus parallel to grain (MPa)
     * @param {number} g90 - Shear Modulus perpendicular (MPa)
     */
    constructor(name, e, e90, g, g90) {
        this.name = name;
        this.E = e;
        this.E90 = e90;
        this.G = g;
        this.G90 = g90;
    }
}