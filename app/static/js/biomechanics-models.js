/**
 * BiomechanicsLab - 3D Models
 * Unified biomechanics visualization combining anatomy and force concepts
 */

// ============================================
// Color Palette
// ============================================
const COLORS = {
    bone: 0xf5e6d3,
    boneHighlight: 0xfff8f0,
    cartilage: 0xd0e7ff,
    ligament: 0xc4a57b,
    muscle: 0xff6b6b,
    tendon: 0xffa726,
    forceBody: 0xff4444,
    forceMuscle: 0x44ff88,
    forceJoint: 0xffcc00,
    background: 0x1a2332
};

// ============================================
// Base Model Class
// ============================================
class BiomechanicsModel {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error('Container not found:', containerId);
            return;
        }

        this.width = this.container.clientWidth || 600;
        this.height = this.container.clientHeight || 500;

        if (this.width < 100 || this.height < 100) {
            setTimeout(() => this.init(), 200);
            return;
        }

        this.init();
    }

    init() {
        this.width = this.container.clientWidth || 600;
        this.height = this.container.clientHeight || 500;

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(COLORS.background);

        // Camera
        this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 2000);
        this.camera.position.set(350, 200, 400);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        // Controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 100;
        this.controls.maxDistance = 800;

        // Lighting
        this.setupLighting();

        // Start animation
        this.animate();

        // Resize handler
        window.addEventListener('resize', () => this.onResize());
    }

    setupLighting() {
        // Ambient
        const ambient = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambient);

        // Key light
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
        keyLight.position.set(300, 400, 300);
        keyLight.castShadow = true;
        this.scene.add(keyLight);

        // Fill light
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
        fillLight.position.set(-200, 150, -200);
        this.scene.add(fillLight);

        // Back light
        const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
        backLight.position.set(0, 200, -300);
        this.scene.add(backLight);

        // Hemisphere
        const hemi = new THREE.HemisphereLight(0xffffff, 0x8d8d8d, 0.5);
        this.scene.add(hemi);
    }

    createBoneMaterial() {
        return new THREE.MeshStandardMaterial({
            color: COLORS.bone,
            roughness: 0.6,
            metalness: 0.1,
            emissive: 0x221100,
            emissiveIntensity: 0.05
        });
    }

    createCartilageMaterial() {
        return new THREE.MeshPhysicalMaterial({
            color: COLORS.cartilage,
            transparent: true,
            opacity: 0.6,
            roughness: 0.3,
            metalness: 0,
            transmission: 0.3
        });
    }

    createLigamentMaterial() {
        return new THREE.MeshStandardMaterial({
            color: COLORS.ligament,
            roughness: 0.8,
            metalness: 0
        });
    }

    createForceArrow(origin, direction, length, color) {
        const group = new THREE.Group();

        // Shaft
        const shaftGeom = new THREE.CylinderGeometry(2, 2, length * 0.8, 8);
        const shaftMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2 });
        const shaft = new THREE.Mesh(shaftGeom, shaftMat);

        // Head
        const headGeom = new THREE.ConeGeometry(5, length * 0.2, 8);
        const head = new THREE.Mesh(headGeom, shaftMat);
        head.position.y = length * 0.5;

        const arrow = new THREE.Group();
        arrow.add(shaft);
        arrow.add(head);

        // Orient arrow
        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
        arrow.quaternion.copy(quaternion);
        arrow.position.copy(origin);
        arrow.translateOnAxis(direction.clone().normalize(), length / 2);

        group.add(arrow);
        return group;
    }

    onResize() {
        this.width = this.container.clientWidth || 600;
        this.height = this.container.clientHeight || 500;

        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        this.renderer.dispose();
        if (this.container.contains(this.renderer.domElement)) {
            this.container.removeChild(this.renderer.domElement);
        }
    }
}

// ============================================
// Hip Model - Forces and Anatomy
// ============================================
class HipModel extends BiomechanicsModel {
    constructor(containerId) {
        super(containerId);
        if (this.scene) {
            this.createAnatomy();
            this.createForces();
        }
    }

    createAnatomy() {
        const bone = this.createBoneMaterial();

        // Pelvis
        const pelvisGeom = new THREE.BoxGeometry(140, 55, 80);
        const pelvis = new THREE.Mesh(pelvisGeom, bone);
        pelvis.position.set(0, 100, 0);
        pelvis.castShadow = true;
        this.scene.add(pelvis);

        // Iliac crest
        const iliacGeom = new THREE.BoxGeometry(150, 15, 85);
        const iliac = new THREE.Mesh(iliacGeom, bone);
        iliac.position.set(0, 125, 0);
        iliac.castShadow = true;
        this.scene.add(iliac);

        // Acetabulum (socket)
        const socketGeom = new THREE.SphereGeometry(28, 32, 32, 0, Math.PI * 1.5, 0, Math.PI * 0.75);
        const socket = new THREE.Mesh(socketGeom, bone);
        socket.position.set(-45, 82, 0);
        socket.rotation.set(0.3, -0.4, 0.3);
        socket.castShadow = true;
        this.scene.add(socket);

        // Femoral head
        const headGeom = new THREE.SphereGeometry(26, 32, 32);
        const head = new THREE.Mesh(headGeom, bone);
        head.position.set(-45, 82, 0);
        head.castShadow = true;
        this.scene.add(head);
        this.femoralHead = head;

        // Femoral neck
        const neckGeom = new THREE.CylinderGeometry(12, 15, 55, 20);
        const neck = new THREE.Mesh(neckGeom, bone);
        neck.position.set(-25, 62, 0);
        neck.rotation.z = Math.PI / 6;
        neck.castShadow = true;
        this.scene.add(neck);

        // Greater trochanter
        const trochGeom = new THREE.BoxGeometry(18, 25, 18);
        const troch = new THREE.Mesh(trochGeom, bone);
        troch.position.set(-8, 75, 0);
        troch.castShadow = true;
        this.scene.add(troch);
        this.greaterTrochanter = troch;

        // Femoral shaft
        const shaftGeom = new THREE.CylinderGeometry(17, 14, 200, 24);
        const shaft = new THREE.Mesh(shaftGeom, bone);
        shaft.position.set(0, -20, 0);
        shaft.rotation.z = 0.05;
        shaft.castShadow = true;
        this.scene.add(shaft);

        // Joint capsule
        const capsuleMat = this.createCartilageMaterial();
        const capsuleGeom = new THREE.SphereGeometry(27, 32, 32);
        const capsule = new THREE.Mesh(capsuleGeom, capsuleMat);
        capsule.position.set(-45, 82, 0);
        this.scene.add(capsule);

        // Camera position for hip
        this.camera.position.set(400, 200, 500);
        this.controls.target.set(0, 60, 0);
    }

    createForces() {
        this.forceGroup = new THREE.Group();

        // Body weight arrow (down)
        this.bodyWeightArrow = this.createForceArrow(
            new THREE.Vector3(0, 150, 0),
            new THREE.Vector3(0, -1, 0),
            60,
            COLORS.forceBody
        );
        this.forceGroup.add(this.bodyWeightArrow);

        // Abductor force arrow (up and out from trochanter)
        this.abductorArrow = this.createForceArrow(
            new THREE.Vector3(-8, 75, 0),
            new THREE.Vector3(0.3, 1, 0),
            50,
            COLORS.forceMuscle
        );
        this.forceGroup.add(this.abductorArrow);

        // Joint reaction force arrow
        this.jrfArrow = this.createForceArrow(
            new THREE.Vector3(-45, 82, 0),
            new THREE.Vector3(-0.2, -1, 0),
            70,
            COLORS.forceJoint
        );
        this.forceGroup.add(this.jrfArrow);

        this.scene.add(this.forceGroup);
    }

    updateForces(jrfMultiple, abductorForce) {
        // Scale arrows based on force values
        const jrfScale = Math.max(0.5, Math.min(2, jrfMultiple / 3.5));
        const abductorScale = Math.max(0.5, Math.min(2, abductorForce / 2000));

        if (this.jrfArrow) this.jrfArrow.scale.setScalar(jrfScale);
        if (this.abductorArrow) this.abductorArrow.scale.setScalar(abductorScale);
    }
}

// ============================================
// Knee Model - Detailed Anatomy
// ============================================
class KneeModel extends BiomechanicsModel {
    constructor(containerId) {
        super(containerId);
        if (this.scene) {
            this.createAnatomy();
        }
    }

    createAnatomy() {
        const bone = this.createBoneMaterial();

        // FEMUR
        const femurGroup = new THREE.Group();

        // Shaft
        const shaftGeom = new THREE.CylinderGeometry(16, 14, 140, 24);
        const shaft = new THREE.Mesh(shaftGeom, bone);
        shaft.position.y = 130;
        shaft.castShadow = true;
        femurGroup.add(shaft);

        // Distal widening
        const distalGeom = new THREE.CylinderGeometry(22, 16, 30, 24);
        const distal = new THREE.Mesh(distalGeom, bone);
        distal.position.y = 75;
        distal.castShadow = true;
        femurGroup.add(distal);

        // Medial condyle
        const medialGeom = new THREE.SphereGeometry(20, 24, 24);
        medialGeom.scale(1.1, 0.7, 1.4);
        const medial = new THREE.Mesh(medialGeom, bone);
        medial.position.set(-13, 55, -3);
        medial.castShadow = true;
        femurGroup.add(medial);

        // Lateral condyle
        const lateralGeom = new THREE.SphereGeometry(19, 24, 24);
        lateralGeom.scale(1.1, 0.7, 1.4);
        const lateral = new THREE.Mesh(lateralGeom, bone);
        lateral.position.set(13, 55, -3);
        lateral.castShadow = true;
        femurGroup.add(lateral);

        this.scene.add(femurGroup);

        // TIBIA
        const tibiaGroup = new THREE.Group();

        // Plateau
        const plateauGeom = new THREE.CylinderGeometry(19, 18, 10, 32);
        const plateau = new THREE.Mesh(plateauGeom, bone);
        plateau.position.y = 50;
        plateau.castShadow = true;
        tibiaGroup.add(plateau);

        // Shaft
        const tibiaShaftGeom = new THREE.CylinderGeometry(13, 11, 140, 24);
        const tibiaShaft = new THREE.Mesh(tibiaShaftGeom, bone);
        tibiaShaft.position.y = -20;
        tibiaShaft.castShadow = true;
        tibiaGroup.add(tibiaShaft);

        // Tuberosity
        const tuberosityGeom = new THREE.BoxGeometry(14, 20, 10);
        const tuberosity = new THREE.Mesh(tuberosityGeom, bone);
        tuberosity.position.set(0, 35, 18);
        tuberosity.rotation.x = -0.3;
        tuberosity.castShadow = true;
        tibiaGroup.add(tuberosity);

        this.scene.add(tibiaGroup);

        // PATELLA
        const patellaGeom = new THREE.SphereGeometry(14, 24, 24);
        patellaGeom.scale(1, 0.8, 0.6);
        const patella = new THREE.Mesh(patellaGeom, bone);
        patella.position.set(0, 65, 25);
        patella.castShadow = true;
        this.scene.add(patella);

        // MENISCI
        const meniscusMat = this.createCartilageMaterial();

        const medialMenGeom = new THREE.TorusGeometry(14, 3, 8, 24, Math.PI * 1.6);
        const medialMen = new THREE.Mesh(medialMenGeom, meniscusMat);
        medialMen.position.set(-6, 52, 0);
        medialMen.rotation.x = Math.PI / 2;
        medialMen.rotation.z = -Math.PI / 4;
        this.scene.add(medialMen);

        const lateralMenGeom = new THREE.TorusGeometry(12, 2.5, 8, 24, Math.PI * 1.8);
        const lateralMen = new THREE.Mesh(lateralMenGeom, meniscusMat);
        lateralMen.position.set(6, 52, 0);
        lateralMen.rotation.x = Math.PI / 2;
        lateralMen.rotation.z = Math.PI / 6;
        this.scene.add(lateralMen);

        // LIGAMENTS
        const ligamentMat = this.createLigamentMaterial();

        // ACL
        const aclPoints = [
            new THREE.Vector3(-8, 62, 8),
            new THREE.Vector3(-6, 57, 5),
            new THREE.Vector3(-4, 52, 0),
            new THREE.Vector3(-3, 48, -5)
        ];
        const aclCurve = new THREE.CatmullRomCurve3(aclPoints);
        const aclGeom = new THREE.TubeGeometry(aclCurve, 20, 1.8, 8, false);
        const acl = new THREE.Mesh(aclGeom, ligamentMat);
        acl.castShadow = true;
        this.scene.add(acl);

        // PCL
        const pclPoints = [
            new THREE.Vector3(8, 62, -8),
            new THREE.Vector3(6, 57, -5),
            new THREE.Vector3(4, 52, 0),
            new THREE.Vector3(3, 48, 5)
        ];
        const pclCurve = new THREE.CatmullRomCurve3(pclPoints);
        const pclGeom = new THREE.TubeGeometry(pclCurve, 20, 1.8, 8, false);
        const pcl = new THREE.Mesh(pclGeom, ligamentMat);
        pcl.castShadow = true;
        this.scene.add(pcl);

        // MCL
        const mclGeom = new THREE.BoxGeometry(3, 35, 8);
        const mcl = new THREE.Mesh(mclGeom, ligamentMat);
        mcl.position.set(-22, 52, 0);
        mcl.castShadow = true;
        this.scene.add(mcl);

        // LCL
        const lclGeom = new THREE.BoxGeometry(2.5, 30, 6);
        const lcl = new THREE.Mesh(lclGeom, ligamentMat);
        lcl.position.set(22, 52, 0);
        lcl.castShadow = true;
        this.scene.add(lcl);

        // Patellar tendon
        const ptGeom = new THREE.BoxGeometry(12, 25, 4);
        const pt = new THREE.Mesh(ptGeom, ligamentMat);
        pt.position.set(0, 47, 20);
        pt.rotation.x = -0.3;
        pt.castShadow = true;
        this.scene.add(pt);

        // Camera
        this.camera.position.set(350, 150, 450);
        this.controls.target.set(0, 50, 0);
    }
}

// ============================================
// Shoulder Model
// ============================================
class ShoulderModel extends BiomechanicsModel {
    constructor(containerId) {
        super(containerId);
        if (this.scene) {
            this.createAnatomy();
        }
    }

    createAnatomy() {
        const bone = this.createBoneMaterial();

        // SCAPULA
        const scapulaGroup = new THREE.Group();

        const scapulaBodyGeom = new THREE.BoxGeometry(75, 95, 20);
        const scapulaBody = new THREE.Mesh(scapulaBodyGeom, bone);
        scapulaBody.position.set(0, 80, -28);
        scapulaBody.rotation.x = -0.35;
        scapulaBody.castShadow = true;
        scapulaGroup.add(scapulaBody);

        const spineGeom = new THREE.BoxGeometry(70, 12, 15);
        const spine = new THREE.Mesh(spineGeom, bone);
        spine.position.set(0, 105, -20);
        spine.rotation.x = -0.35;
        spine.castShadow = true;
        scapulaGroup.add(spine);

        const acromionGeom = new THREE.BoxGeometry(35, 10, 18);
        const acromion = new THREE.Mesh(acromionGeom, bone);
        acromion.position.set(0, 110, -5);
        acromion.castShadow = true;
        scapulaGroup.add(acromion);

        this.scene.add(scapulaGroup);

        // Glenoid
        const glenoidGeom = new THREE.SphereGeometry(24, 32, 32, 0, Math.PI, 0, Math.PI * 0.65);
        const glenoid = new THREE.Mesh(glenoidGeom, bone);
        glenoid.position.set(0, 82, -2);
        glenoid.rotation.y = Math.PI / 2;
        glenoid.castShadow = true;
        this.scene.add(glenoid);

        // Humeral head
        const humeralHeadGeom = new THREE.SphereGeometry(22, 32, 32);
        const humeralHead = new THREE.Mesh(humeralHeadGeom, bone);
        humeralHead.position.set(0, 82, 0);
        humeralHead.castShadow = true;
        this.scene.add(humeralHead);

        // Greater tuberosity
        const gtGeom = new THREE.BoxGeometry(18, 22, 16);
        const gt = new THREE.Mesh(gtGeom, bone);
        gt.position.set(-12, 75, 0);
        gt.castShadow = true;
        this.scene.add(gt);

        // Humeral shaft
        const humerusGeom = new THREE.CylinderGeometry(14, 12, 150, 24);
        const humerus = new THREE.Mesh(humerusGeom, bone);
        humerus.position.set(0, 5, 0);
        humerus.castShadow = true;
        this.scene.add(humerus);

        // Joint capsule
        const capsuleMat = this.createCartilageMaterial();
        const capsuleGeom = new THREE.SphereGeometry(23, 32, 32);
        const capsule = new THREE.Mesh(capsuleGeom, capsuleMat);
        capsule.position.set(0, 82, 0);
        this.scene.add(capsule);

        // Camera
        this.camera.position.set(350, 250, 450);
        this.controls.target.set(0, 80, 0);
    }
}

// ============================================
// Spine Model
// ============================================
class SpineModel extends BiomechanicsModel {
    constructor(containerId) {
        super(containerId);
        if (this.scene) {
            this.createAnatomy();
        }
    }

    createAnatomy() {
        const bone = this.createBoneMaterial();

        // Create two vertebrae
        for (let i = 0; i < 2; i++) {
            const yPos = 50 + i * 75;
            const vertebraGroup = new THREE.Group();
            vertebraGroup.position.y = yPos;

            // Body
            const bodyGeom = new THREE.CylinderGeometry(30, 30, 28, 32);
            const body = new THREE.Mesh(bodyGeom, bone);
            body.castShadow = true;
            vertebraGroup.add(body);

            // Pedicles
            const pedicleGeom = new THREE.CylinderGeometry(6, 6, 15, 16);
            const leftPedicle = new THREE.Mesh(pedicleGeom, bone);
            leftPedicle.position.set(-18, 5, -12);
            leftPedicle.rotation.x = Math.PI / 6;
            leftPedicle.castShadow = true;
            vertebraGroup.add(leftPedicle);

            const rightPedicle = leftPedicle.clone();
            rightPedicle.position.set(18, 5, -12);
            vertebraGroup.add(rightPedicle);

            // Lamina
            const laminaGeom = new THREE.BoxGeometry(40, 8, 15);
            const lamina = new THREE.Mesh(laminaGeom, bone);
            lamina.position.set(0, 8, -25);
            lamina.castShadow = true;
            vertebraGroup.add(lamina);

            // Spinous process
            const spinousGeom = new THREE.BoxGeometry(12, 42, 20);
            const spinous = new THREE.Mesh(spinousGeom, bone);
            spinous.position.set(0, 5, -42);
            spinous.rotation.x = -0.3;
            spinous.castShadow = true;
            vertebraGroup.add(spinous);

            // Transverse processes
            const transverseGeom = new THREE.BoxGeometry(22, 10, 14);
            const leftTransverse = new THREE.Mesh(transverseGeom, bone);
            leftTransverse.position.set(-32, 10, -18);
            leftTransverse.rotation.y = -0.3;
            leftTransverse.castShadow = true;
            vertebraGroup.add(leftTransverse);

            const rightTransverse = leftTransverse.clone();
            rightTransverse.position.set(32, 10, -18);
            rightTransverse.rotation.y = 0.3;
            vertebraGroup.add(rightTransverse);

            this.scene.add(vertebraGroup);
        }

        // Intervertebral disc
        const discMat = new THREE.MeshPhysicalMaterial({
            color: 0xb8c5ff,
            transparent: true,
            opacity: 0.7,
            roughness: 0.4
        });

        // Nucleus pulposus
        const nucleusGeom = new THREE.SphereGeometry(18, 24, 24);
        nucleusGeom.scale(1, 0.4, 1);
        const nucleus = new THREE.Mesh(nucleusGeom, discMat);
        nucleus.position.set(0, 87, 0);
        this.scene.add(nucleus);

        // Annulus fibrosus
        const annulusGeom = new THREE.TorusGeometry(26, 5, 12, 32);
        annulusGeom.scale(1, 0.4, 1);
        const annulus = new THREE.Mesh(annulusGeom, discMat);
        annulus.position.set(0, 87, 0);
        annulus.rotation.x = Math.PI / 2;
        this.scene.add(annulus);

        // Camera
        this.camera.position.set(300, 200, 400);
        this.controls.target.set(0, 85, 0);
    }
}

// ============================================
// Ankle Model
// ============================================
class AnkleModel extends BiomechanicsModel {
    constructor(containerId) {
        super(containerId);
        if (this.scene) {
            this.createAnatomy();
        }
    }

    createAnatomy() {
        const bone = this.createBoneMaterial();

        // TIBIA
        const tibiaGroup = new THREE.Group();

        const tibialShaftGeom = new THREE.CylinderGeometry(14, 16, 130, 24);
        const tibialShaft = new THREE.Mesh(tibialShaftGeom, bone);
        tibialShaft.position.y = 115;
        tibialShaft.castShadow = true;
        tibiaGroup.add(tibialShaft);

        const medialMalleolusgGeom = new THREE.BoxGeometry(12, 28, 15);
        const medialMalleolus = new THREE.Mesh(medialMalleolusgGeom, bone);
        medialMalleolus.position.set(-10, 48, 0);
        medialMalleolus.castShadow = true;
        tibiaGroup.add(medialMalleolus);

        const distalTibiaGeom = new THREE.BoxGeometry(35, 12, 28);
        const distalTibia = new THREE.Mesh(distalTibiaGeom, bone);
        distalTibia.position.y = 56;
        distalTibia.castShadow = true;
        tibiaGroup.add(distalTibia);

        tibiaGroup.position.set(-7, 0, 0);
        this.scene.add(tibiaGroup);

        // FIBULA
        const fibulaGroup = new THREE.Group();

        const fibulaShaftGeom = new THREE.CylinderGeometry(7, 8, 130, 20);
        const fibulaShaft = new THREE.Mesh(fibulaShaftGeom, bone);
        fibulaShaft.position.y = 115;
        fibulaShaft.castShadow = true;
        fibulaGroup.add(fibulaShaft);

        const lateralMalleolusgGeom = new THREE.BoxGeometry(10, 32, 14);
        const lateralMalleolus = new THREE.Mesh(lateralMalleolusgGeom, bone);
        lateralMalleolus.position.set(0, 46, -2);
        lateralMalleolus.castShadow = true;
        fibulaGroup.add(lateralMalleolus);

        fibulaGroup.position.set(24, 0, 0);
        this.scene.add(fibulaGroup);

        // TALUS
        const talusGroup = new THREE.Group();

        const talusBodyGeom = new THREE.BoxGeometry(42, 28, 34);
        const talusBody = new THREE.Mesh(talusBodyGeom, bone);
        talusBody.castShadow = true;
        talusGroup.add(talusBody);

        const domeGeom = new THREE.SphereGeometry(22, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2);
        domeGeom.scale(1.9, 1, 1.5);
        const dome = new THREE.Mesh(domeGeom, bone);
        dome.position.y = 14;
        dome.castShadow = true;
        talusGroup.add(dome);

        talusGroup.position.set(0, 46, 0);
        this.scene.add(talusGroup);

        // CALCANEUS
        const calcaneusGroup = new THREE.Group();

        const calcaneusBodyGeom = new THREE.BoxGeometry(48, 32, 70);
        const calcaneusBody = new THREE.Mesh(calcaneusBodyGeom, bone);
        calcaneusBody.castShadow = true;
        calcaneusGroup.add(calcaneusBody);

        const tuberosityGeom = new THREE.BoxGeometry(45, 28, 25);
        const tuberosity = new THREE.Mesh(tuberosityGeom, bone);
        tuberosity.position.set(0, -3, -35);
        tuberosity.rotation.x = -0.2;
        tuberosity.castShadow = true;
        calcaneusGroup.add(tuberosity);

        calcaneusGroup.position.set(0, 18, -22);
        this.scene.add(calcaneusGroup);

        // Joint spaces
        const cartilage = this.createCartilageMaterial();

        const ankleJointGeom = new THREE.CylinderGeometry(20, 20, 6, 32);
        const ankleJoint = new THREE.Mesh(ankleJointGeom, cartilage);
        ankleJoint.position.set(0, 57, 0);
        this.scene.add(ankleJoint);

        // Ligaments
        const ligament = this.createLigamentMaterial();

        const deltoidGeom = new THREE.BoxGeometry(6, 30, 12);
        const deltoid = new THREE.Mesh(deltoidGeom, ligament);
        deltoid.position.set(-17, 45, 0);
        deltoid.rotation.z = 0.3;
        deltoid.castShadow = true;
        this.scene.add(deltoid);

        const atflGeom = new THREE.BoxGeometry(3, 15, 8);
        const atfl = new THREE.Mesh(atflGeom, ligament);
        atfl.position.set(20, 48, 8);
        atfl.rotation.set(0.3, 0, -0.3);
        atfl.castShadow = true;
        this.scene.add(atfl);

        // Camera
        this.camera.position.set(300, 150, 400);
        this.controls.target.set(0, 50, 0);
    }
}

// ============================================
// Export
// ============================================
window.BiomechanicsModel = BiomechanicsModel;
window.HipModel = HipModel;
window.KneeModel = KneeModel;
window.ShoulderModel = ShoulderModel;
window.SpineModel = SpineModel;
window.AnkleModel = AnkleModel;
