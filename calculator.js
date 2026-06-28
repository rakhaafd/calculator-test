/**
 * Calculator Panel UI Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const methodSelect = document.getElementById('methodSelect');
    const layerCountInput = document.getElementById('layerCount');
    const layerHelpText = document.getElementById('layerHelpText');
    const layersContainer = document.getElementById('layersContainer');
    const calculateBtn = document.getElementById('calculateBtn');
    const calculatorForm = document.getElementById('calculatorForm');
    
    const resultContainer = document.getElementById('resultContainer');
    const eiOutput = document.getElementById('eiOutput');
    const methodBadge = document.getElementById('methodBadge');
    const errorContainer = document.getElementById('errorContainer');
    const emptyState = document.getElementById('emptyState');

    // Handle Method Selection
    methodSelect.addEventListener('change', (e) => {
        const method = e.target.value;
        layerCountInput.disabled = false;
        
        if (method === 'ShearAnalogy') {
            layerCountInput.min = 3;
            layerCountInput.max = 9;
            layerHelpText.textContent = "Shear Analogy supports 3 to 9 symmetric layers.";
            layerCountInput.value = 5; // default
        } else if (method === 'Gamma') {
            layerCountInput.min = 3;
            layerCountInput.max = 5;
            layerCountInput.step = 2; // to encourage 3 or 5
            layerHelpText.textContent = "Gamma method supports exactly 3 or 5 layers.";
            layerCountInput.value = 5; // default
        }
        
        renderLayerInputs(parseInt(layerCountInput.value));
        calculateBtn.disabled = false;
    });

    // Handle Layer Count Change
    layerCountInput.addEventListener('change', (e) => {
        let count = parseInt(e.target.value);
        const method = methodSelect.value;
        
        // Enforce limits
        if (method === 'Gamma' && count !== 3 && count !== 5) {
            count = count > 4 ? 5 : 3;
            layerCountInput.value = count;
        } else if (method === 'ShearAnalogy') {
            if (count < 3) count = 3;
            if (count > 9) count = 9;
            layerCountInput.value = count;
        }
        
        renderLayerInputs(count);
    });

    // Dynamically render layer input fields
    function renderLayerInputs(count) {
        layersContainer.innerHTML = '<h5 class="mb-3 text-accent">Layer Properties (Top to Bottom)</h5>';
        
        for (let i = 1; i <= count; i++) {
            // Determine default orientation: alternate 0 and 90. Top layer is usually 0.
            const defaultAngle = (i % 2 !== 0) ? 0 : 90;
            const defaultE = defaultAngle === 0 ? 1100 : 0;
            const defaultG = defaultAngle === 0 ? 687.5 : 62.5;

            const layerHtml = `
                <div class="row g-2 mb-3 layer-row align-items-end border-bottom border-secondary pb-3">
                    <div class="col-md-2">
                        <label class="form-label small">Layer ${i}</label>
                        <input type="text" class="form-control form-control-sm text-center" value="L${i}" disabled>
                    </div>
                    <div class="col-md-2">
                        <label class="form-label small">Thickness (mm)</label>
                        <input type="number" class="form-control form-control-sm layer-thickness" value="35" required>
                    </div>
                    <div class="col-md-2">
                        <label class="form-label small">Angle (°)</label>
                        <select class="form-select form-select-sm layer-angle">
                            <option value="0" ${defaultAngle === 0 ? 'selected' : ''}>0° (Long.)</option>
                            <option value="90" ${defaultAngle === 90 ? 'selected' : ''}>90° (Trans.)</option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label small">Modulus E (MPa)</label>
                        <input type="number" class="form-control form-control-sm layer-e" value="${defaultE}" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label small">Modulus G (MPa)</label>
                        <input type="number" class="form-control form-control-sm layer-g" value="${defaultG}" required>
                    </div>
                </div>
            `;
            layersContainer.insertAdjacentHTML('beforeend', layerHtml);
        }
    }

    // Format number with commas
    const formatNumber = (num) => {
        return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(num);
    };

    // Form Submission
    calculatorForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Hide previous errors
        errorContainer.classList.add('d-none');
        errorContainer.innerHTML = '';
        
        // Build the CLTLayup
        const layup = new CLTLayupType();
        const layerRows = document.querySelectorAll('.layer-row');
        
        layerRows.forEach((row, index) => {
            const thickness = parseFloat(row.querySelector('.layer-thickness').value);
            const angle = parseInt(row.querySelector('.layer-angle').value);
            const eMod = parseFloat(row.querySelector('.layer-e').value);
            const gMod = parseFloat(row.querySelector('.layer-g').value);
            
            // Build the Material Grade (Using E90=0 and G90=62.5 or whatever the user inputs based on angle logic)
            // For simplicity, we assume the input is for the active angle.
            let e = angle === 0 ? eMod : 0;
            let e90 = angle === 90 ? eMod : 0;
            let g = angle === 0 ? gMod : 0;
            let g90 = angle === 90 ? gMod : 0;
            const materialGrade = new MaterialGradeType(`Grade ${index+1}`, e, e90, g, g90);
            
            const layer = new CLTLayerType(`Layer ${index + 1}`, thickness, angle, materialGrade);
            layup.addLayer(layer);
        });
        
        // Determine method and calculate
        const method = methodSelect.value;
        let calculator;
        if (method === 'ShearAnalogy') {
            calculator = new ShearAnalogyMethod();
        } else {
            calculator = new GammaMethod();
        }
        
        const properties = calculator.calculate(layup);
        
        // Check for errors
        if (properties.messages && properties.messages.length > 0) {
            errorContainer.innerHTML = properties.messages.join('<br>');
            errorContainer.classList.remove('d-none');
            resultContainer.classList.add('d-none');
            emptyState.classList.add('d-none');
        } else {
            // Show success result
            eiOutput.textContent = formatNumber(properties.effectiveBendingStiffness);
            methodBadge.textContent = properties.methodUsed;
            
            emptyState.classList.add('d-none');
            resultContainer.classList.remove('d-none');
        }
    });
});