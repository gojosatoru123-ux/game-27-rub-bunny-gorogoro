import * as THREE from 'three';
import { gsap, Power4 } from 'gsap';
import { Hero, Monster, Carrot, Hedgehog, Tree, BonusParticles } from './Models';

export interface GameState {
    distance: number;
    gameStatus: 'play' | 'gameOver' | 'preparingToReplay' | 'readyToReplay';
}

export class GameEngine {
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    clock: THREE.Clock;
    
    // Game variables
    floorRadius = 200;
    speed = 6;
    initSpeed = 5;
    maxSpeed = 48;
    distance = 0;
    monsterPos = 0.65;
    monsterPosTarget = 0.65;
    floorRotation = 0;
    monsterAcceleration = 0.004;
    
    // Objects
    hero: Hero;
    monster: Monster;
    floor: THREE.Group;
    carrot: Carrot;
    obstacle: Hedgehog;
    bonusParticles: BonusParticles;
    
    // Callbacks
    onStateUpdate: (state: GameState) => void;

    container: HTMLElement;
    gameStatus: GameState['gameStatus'] = 'play';

    audio: HTMLAudioElement;
    isMuted: boolean = false;

    constructor(container: HTMLElement, onStateUpdate: (state: GameState) => void) {
        this.container = container;
        this.onStateUpdate = onStateUpdate;
        this.audio = new Audio('https://s3-us-west-2.amazonaws.com/s.cdpn.io/264161/Antonio-Vivaldi-Summer_01.mp3');
        this.audio.loop = true;
        
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0xd6eae6, 160, 350);
        
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        this.camera = new THREE.PerspectiveCamera(50, width / height, 1, 2000);
        this.camera.position.set(0, 30, 160);
        this.camera.lookAt(new THREE.Vector3(0, 30, 0));

        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(width, height);
        this.renderer.shadowMap.enabled = true;
        container.appendChild(this.renderer.domElement);

        this.clock = new THREE.Clock();
        
        this.createLights();
        this.createFloor();
        
        this.hero = new Hero();
        this.scene.add(this.hero.mesh);
        this.hero.nod();

        this.monster = new Monster();
        this.monster.mesh.position.z = 20;
        this.scene.add(this.monster.mesh);
        
        this.createFirs();
        
        this.carrot = new Carrot();
        this.scene.add(this.carrot.mesh);
        
        this.obstacle = new Hedgehog();
        this.obstacle.body.rotation.y = -Math.PI / 2;
        this.obstacle.mesh.scale.set(1.1, 1.1, 1.1);
        this.obstacle.mesh.position.y = this.floorRadius + 4;
        this.obstacle.nod();
        this.scene.add(this.obstacle.mesh);
        
        this.bonusParticles = new BonusParticles();
        this.bonusParticles.mesh.visible = false;
        this.scene.add(this.bonusParticles.mesh);

        this.resetGame();
        this.loop();
    }

    createLights() {
        const globalLight = new THREE.AmbientLight(0xffffff, 0.9);
        const shadowLight = new THREE.DirectionalLight(0xffffff, 1);
        shadowLight.position.set(-30, 40, 20);
        shadowLight.castShadow = true;
        shadowLight.shadow.camera.left = -400;
        shadowLight.shadow.camera.right = 400;
        shadowLight.shadow.camera.top = 400;
        shadowLight.shadow.camera.bottom = -400;
        shadowLight.shadow.mapSize.width = 2048;
        shadowLight.shadow.mapSize.height = 2048;
        this.scene.add(globalLight);
        this.scene.add(shadowLight);
    }

    createFloor() {
        this.floor = new THREE.Group();
        this.floor.position.y = -this.floorRadius;
        
        const floorShadow = new THREE.Mesh(
            new THREE.SphereGeometry(this.floorRadius, 50, 50),
            new THREE.MeshPhongMaterial({
                color: 0x7abf8e,
                specular: 0x000000,
                shininess: 1,
                transparent: true,
                opacity: 0.5
            })
        );
        floorShadow.receiveShadow = true;
        
        const floorGrass = new THREE.Mesh(
            new THREE.SphereGeometry(this.floorRadius - 0.5, 50, 50),
            new THREE.MeshBasicMaterial({ color: 0x7abf8e })
        );
        
        this.floor.add(floorShadow);
        this.floor.add(floorGrass);
        this.scene.add(this.floor);
    }

    createFirs() {
        const nTrees = 100;
        for (let i = 0; i < nTrees; i++) {
            const phi = i * (Math.PI * 2) / nTrees;
            let theta = Math.PI / 2;
            theta += (Math.random() > 0.05) ? 0.25 + Math.random() * 0.3 : -0.35 - Math.random() * 0.1;
            
            const tree = new Tree();
            tree.mesh.position.x = Math.sin(theta) * Math.cos(phi) * this.floorRadius;
            tree.mesh.position.y = Math.sin(theta) * Math.sin(phi) * (this.floorRadius - 10);
            tree.mesh.position.z = Math.cos(theta) * this.floorRadius;
            
            const vec = tree.mesh.position.clone();
            const axis = new THREE.Vector3(0, 1, 0);
            tree.mesh.quaternion.setFromUnitVectors(axis, vec.clone().normalize());
            this.floor.add(tree.mesh);
        }
    }

    setMute(muted: boolean) {
        this.isMuted = muted;
        if (muted) {
            this.audio.pause();
        } else if (this.gameStatus === 'play') {
            this.audio.play().catch(() => {});
        }
    }

    resetGame() {
        this.hero.mesh.rotation.y = Math.PI / 2;
        this.hero.mesh.position.set(0, 0, 0);
        this.monsterPos = 0.56;
        this.monsterPosTarget = 0.65;
        this.speed = this.initSpeed;
        this.distance = 0;
        this.carrot.mesh.visible = true;
        this.obstacle.mesh.visible = true;
        this.gameStatus = 'play';
        this.onStateUpdate({ distance: 0, gameStatus: 'play' });
        this.hero.status = 'running';
        this.hero.nod();
        this.speed = this.initSpeed; // Ensure speed is reset exactly
        gsap.killTweensOf(this); // Kill any active speed tweens from gameOver
        
        if (!this.isMuted) {
            this.audio.play().catch(() => {
                console.log('Audio autoplay blocked. Requires user interaction.');
            });
        }
        this.updateLevelInterval();
    }

    levelUpdateInterval: any;
    updateLevelInterval() {
        if (this.levelUpdateInterval) clearInterval(this.levelUpdateInterval);
        this.levelUpdateInterval = setInterval(() => {
            if (this.speed < this.maxSpeed && this.gameStatus === 'play') {
                this.speed += 2;
            }
        }, 3000);
    }

    loop = () => {
        let delta = this.clock.getDelta();
        if (delta > 0.1) delta = 0.1; // Cap delta to prevent huge jumps on lag spikes or tab focus
        
        if (this.gameStatus === 'play') {
            this.updateFloorRotation(delta);
            this.hero.run(delta, this.speed, this.maxSpeed);
            this.updateMonsterPosition(delta);
            this.updateCarrotPosition(delta);
            this.updateObstaclePosition();
            this.checkCollision();
            this.distance += delta * this.speed;
            this.onStateUpdate({ distance: Math.floor(this.distance / 2), gameStatus: 'play' });
        }
        
        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(this.loop);
    }

    updateFloorRotation(delta: number) {
        this.floorRotation += delta * 0.03 * this.speed;
        this.floorRotation = this.floorRotation % (Math.PI * 2);
        this.floor.rotation.z = this.floorRotation;
    }

    updateMonsterPosition(delta: number) {
        this.monster.run(delta, this.speed, this.maxSpeed);
        this.monsterPosTarget -= delta * this.monsterAcceleration;
        this.monsterPos += (this.monsterPosTarget - this.monsterPos) * delta;
        
        if (this.monsterPos < 0.56) {
            this.gameOver();
        }
        
        const angle = Math.PI * this.monsterPos;
        this.monster.mesh.position.y = -this.floorRadius + Math.sin(angle) * (this.floorRadius + 12);
        this.monster.mesh.position.x = Math.cos(angle) * (this.floorRadius + 15);
        this.monster.mesh.rotation.z = -Math.PI / 2 + angle;
    }

    updateCarrotPosition(delta: number) {
        this.carrot.mesh.rotation.y += delta * 6;
        this.carrot.mesh.rotation.z = Math.PI / 2 - (this.floorRotation + this.carrot.angle);
        this.carrot.mesh.position.y = -this.floorRadius + Math.sin(this.floorRotation + this.carrot.angle) * (this.floorRadius + 50);
        this.carrot.mesh.position.x = Math.cos(this.floorRotation + this.carrot.angle) * (this.floorRadius + 50);
    }

    updateObstaclePosition() {
        if (this.obstacle.status === "flying") return;
        
        if (this.floorRotation + this.obstacle.angle > 2.5) {
            this.obstacle.angle = -this.floorRotation + Math.random() * 0.3;
            this.obstacle.body.rotation.y = Math.random() * Math.PI * 2;
        }
        
        this.obstacle.mesh.rotation.z = this.floorRotation + this.obstacle.angle - Math.PI / 2;
        this.obstacle.mesh.position.y = -this.floorRadius + Math.sin(this.floorRotation + this.obstacle.angle) * (this.floorRadius + 3);
        this.obstacle.mesh.position.x = Math.cos(this.floorRotation + this.obstacle.angle) * (this.floorRadius + 3);
    }

    checkCollision() {
        const db = this.hero.mesh.position.distanceTo(this.carrot.mesh.position);
        const dm = this.hero.mesh.position.distanceTo(this.obstacle.mesh.position);
        
        if (db < 20) {
            this.getBonus();
        }
        
        if (dm < 10 && this.obstacle.status !== "flying") {
            this.getMalus();
        }
    }

    getBonus() {
        this.bonusParticles.explose(this.carrot.mesh.position);
        this.carrot.angle += Math.PI / 2;
        this.monsterPosTarget += 0.025;
    }

    getMalus() {
        this.obstacle.status = "flying";
        const tx = (Math.random() > 0.5) ? -20 - Math.random() * 10 : 20 + Math.random() * 5;
        gsap.to(this.obstacle.mesh.position, {
            duration: 4,
            x: tx,
            y: Math.random() * 50,
            z: 350,
            ease: Power4.easeOut,
            onComplete: () => {
                this.obstacle.status = "ready";
                this.obstacle.body.rotation.y = Math.random() * Math.PI * 2;
                this.obstacle.angle = -this.floorRotation - Math.random() * 0.4;
                this.obstacle.angle = this.obstacle.angle % (Math.PI * 2);
                this.obstacle.mesh.rotation.set(0, 0, 0);
                this.obstacle.mesh.position.z = 0;
            }
        });
        this.monsterPosTarget -= 0.04;
    }

    gameOver() {
        this.gameStatus = 'gameOver';
        this.onStateUpdate({ distance: Math.floor(this.distance / 2), gameStatus: 'gameOver' });
        this.monster.sit(() => {
            this.gameStatus = 'readyToReplay';
            this.onStateUpdate({ distance: Math.floor(this.distance / 2), gameStatus: 'readyToReplay' });
        });
        this.hero.hang();
        this.monster.heroHolder.add(this.hero.mesh);
        gsap.to(this, { duration: 1, speed: 0 });
        gsap.to(this.camera.position, { duration: 3, z: 260, y: 60, x: -30 });
        this.carrot.mesh.visible = false;
        this.obstacle.mesh.visible = false;
        if (this.levelUpdateInterval) clearInterval(this.levelUpdateInterval);
    }

    handleInteraction() {
        if (this.gameStatus === 'play') {
            this.hero.jump(this.speed);
        } else if (this.gameStatus === 'readyToReplay') {
            this.replay();
        }
    }

    replay() {
        this.gameStatus = 'preparingToReplay';
        this.onStateUpdate({ distance: Math.floor(this.distance / 2), gameStatus: 'preparingToReplay' });
        
        gsap.killTweensOf(this); // Kill speed tween immediately
        gsap.killTweensOf(this.monster.pawFL.position);
        gsap.killTweensOf(this.monster.pawFR.position);
        gsap.killTweensOf(this.monster.pawBL.position);
        gsap.killTweensOf(this.monster.pawBR.position);
        gsap.killTweensOf(this.monster.pawFL.rotation);
        gsap.killTweensOf(this.monster.pawFR.rotation);
        gsap.killTweensOf(this.monster.pawBL.rotation);
        gsap.killTweensOf(this.monster.pawBR.rotation);
        gsap.killTweensOf(this.monster.tail.rotation);
        gsap.killTweensOf(this.monster.head.rotation);
        gsap.killTweensOf(this.monster.eyeL.scale);
        gsap.killTweensOf(this.monster.eyeR.scale);
        
        this.monster.tail.rotation.y = 0;
        this.scene.add(this.hero.mesh); // Remove from monster's mouth

        gsap.to(this.camera.position, { duration: 3, z: 160, x: 0, y: 30, ease: Power4.easeInOut });
        gsap.to(this.monster.torso.rotation, { duration: 2, x: 0, ease: Power4.easeInOut });
        gsap.to(this.monster.torso.position, { duration: 2, y: 0, ease: Power4.easeInOut });
        gsap.to(this.monster.pawFL.rotation, { duration: 2, x: 0, ease: Power4.easeInOut });
        gsap.to(this.monster.pawFR.rotation, { duration: 2, x: 0, ease: Power4.easeInOut });
        
        gsap.to(this.hero.mesh.position, { duration: 2, x: 20, y: 0, z: 0, ease: Power4.easeInOut });
        gsap.to(this.hero.head.rotation, { duration: 2, x: 0, y: 0, ease: Power4.easeInOut });

        gsap.to(this.monster.mouth.rotation, { 
            duration: 2, 
            x: 0.4, 
            ease: Power4.easeIn, 
            delay: 1, 
            onComplete: () => {
                this.resetGame();
            }
        });
    }

    handleResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        this.renderer.setSize(width, height);
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }

    dispose() {
        if (this.levelUpdateInterval) clearInterval(this.levelUpdateInterval);
        this.audio.pause();
        this.renderer.dispose();
    }
}
