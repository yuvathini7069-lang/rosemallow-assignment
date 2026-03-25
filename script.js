// 1. Core Variables
let scene, camera, renderer;
const objects = [];
const targets = { table: [], sphere: [], helix: [], grid: [] };

// 2. The Initialization Function
function initThreeJS(data) {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 1, 10000);
    camera.position.z = 3000;

    // 3. Create the 3D Objects (Tiles)
    for (let i = 0; i < data.length; i++) {
        const row = data[i]; 

        // --- MAPPING YOUR CSV COLUMNS ---
        const name = row[0];        // Column A: Name
        const age = row[2];         // Column C: Age (Big number)
        const netWorthStr = row[5];  // Column F: Net Worth

        const element = document.createElement('div');
        element.className = 'element';

        // --- COLOR LOGIC BASED ON COLUMN 5 ---
        const rawValue = netWorthStr ? netWorthStr.toString() : "0";
        // Clean currency symbols and commas
        const netWorth = parseFloat(rawValue.replace(/[^0-9.-]+/g, "")); 

        if (netWorth < 100000) {
            element.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';    // Red
        } else if (netWorth >= 100000 && netWorth <= 200000) {
            element.style.backgroundColor = 'rgba(255, 165, 0, 0.7)'; // Orange
        } else {
            element.style.backgroundColor = 'rgba(0, 128, 0, 0.7)';   // Green
        }

        // Center Big Number
        const symbol = document.createElement('div');
        symbol.className = 'symbol';
        symbol.textContent = age; 
        element.appendChild(symbol);

        // Name and Net Worth Labels
        const details = document.createElement('div');
        details.className = 'details';
        details.innerHTML = `<strong>${name}</strong><br>${netWorthStr}`;
        element.appendChild(details);

        const object = new THREE.CSS3DObject(element);
        // Start random for fly-in effect
        object.position.x = Math.random() * 4000 - 2000;
        object.position.y = Math.random() * 4000 - 2000;
        object.position.z = Math.random() * 4000 - 2000;
        scene.add(object);
        objects.push(object);

        // --- DEFINE LAYOUTS ---
        // A. Table (20x10)
        const objTable = new THREE.Object3D();
        objTable.position.x = (i % 20) * 160 - 1500;
        objTable.position.y = -(Math.floor(i / 20) * 200) + 800;
        targets.table.push(objTable);
    }

    // B. Sphere Layout
    const vector = new THREE.Vector3();
    for (let i = 0, l = objects.length; i < l; i++) {
        const phi = Math.acos(-1 + (2 * i) / l);
        const theta = Math.sqrt(l * Math.PI) * phi;
        const objSphere = new THREE.Object3D();
        objSphere.position.setFromSphericalCoords(800, phi, theta);
        vector.copy(objSphere.position).multiplyScalar(2);
        objSphere.lookAt(vector);
        targets.sphere.push(objSphere);
    }

    // C. Double Helix Layout
    for (let i = 0, l = objects.length; i < l; i++) {
        const theta = i * 0.175 + Math.PI;
        const y = -(i * 8) + 450;
        const objHelix = new THREE.Object3D();
        const radius = 900;
        if (i % 2 === 0) {
            objHelix.position.setFromCylindricalCoords(radius, theta, y);
        } else {
            objHelix.position.setFromCylindricalCoords(radius, theta + Math.PI, y);
        }
        vector.x = objHelix.position.x * 2;
        vector.y = objHelix.position.y;
        vector.z = objHelix.position.z * 2;
        objHelix.lookAt(vector);
        targets.helix.push(objHelix);
    }

    // D. Grid Layout (5x4x10)
    for (let i = 0; i < objects.length; i++) {
        const objGrid = new THREE.Object3D();
        objGrid.position.x = ((i % 5) * 400) - 800;
        objGrid.position.y = (-(Math.floor(i / 5) % 4) * 400) + 800;
        objGrid.position.z = (Math.floor(i / 20)) * -800;
        targets.grid.push(objGrid);
    }

    renderer = new THREE.CSS3DRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    transform(targets.table, 2000);
    window.addEventListener('resize', onWindowResize, false);
    animate();
}

function transform(target, duration) {
    TWEEN.removeAll();
    for (let i = 0; i < objects.length; i++) {
        const object = objects[i];
        const targetObj = target[i];
        new TWEEN.Tween(object.position)
            .to({ x: targetObj.position.x, y: targetObj.position.y, z: targetObj.position.z }, Math.random() * duration + duration)
            .easing(TWEEN.Easing.Exponential.InOut).start();
        new TWEEN.Tween(object.rotation)
            .to({ x: targetObj.rotation.x, y: targetObj.rotation.y, z: targetObj.rotation.z }, Math.random() * duration + duration)
            .easing(TWEEN.Easing.Exponential.InOut).start();
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    TWEEN.update();
    renderer.render(scene, camera);
}

// Listeners for Menu Buttons
document.getElementById('table').addEventListener('click', () => transform(targets.table, 2000));
document.getElementById('sphere').addEventListener('click', () => transform(targets.sphere, 2000));
document.getElementById('helix').addEventListener('click', () => transform(targets.helix, 2000));
document.getElementById('grid').addEventListener('click', () => transform(targets.grid, 2000));

// Execution on Load
window.onload = function() {
    const rawData = sessionStorage.getItem('sheetData');
    if (rawData) {
        initThreeJS(JSON.parse(rawData)); 
    } else {
        alert("Please login first!");
        window.location.href = "index.html";
    }
};