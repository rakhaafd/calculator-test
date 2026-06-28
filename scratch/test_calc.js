const fs = require('fs');
eval(fs.readFileSync('type/clt-layer-type.js', 'utf8'));
eval(fs.readFileSync('type/clt-layup-type.js', 'utf8'));
eval(fs.readFileSync('type/panel-properties-type.js', 'utf8'));
eval(fs.readFileSync('calculation/panel-properties.js', 'utf8'));

const layup = new CLTLayupType();
// 5 layers, 35mm thick, alternating E=1100/0, G=687.5/62.5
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
