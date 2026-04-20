import * as THREE from 'three';
import { gsap, Power4, Back, Power2, Power1 } from 'gsap';

// Materials
export const blackMat = new THREE.MeshPhongMaterial({
  color: 0x100707,
  flatShading: true,
});

export const brownMat = new THREE.MeshPhongMaterial({
  color: 0xb44b39,
  shininess: 0,
  flatShading: true,
});

export const greenMat = new THREE.MeshPhongMaterial({
  color: 0x7abf8e,
  shininess: 0,
  flatShading: true,
});

export const pinkMat = new THREE.MeshPhongMaterial({
  color: 0xdc5f45,
  shininess: 0,
  flatShading: true,
});

export const lightBrownMat = new THREE.MeshPhongMaterial({
  color: 0xe07a57,
  flatShading: true,
});

export const whiteMat = new THREE.MeshPhongMaterial({
  color: 0xa49789,
  flatShading: true,
});

export const skinMat = new THREE.MeshPhongMaterial({
  color: 0xff9ea5,
  flatShading: true,
});

export class Hero {
  status: string = "running";
  runningCycle: number = 0;
  mesh: THREE.Group;
  body: THREE.Group;
  torso: THREE.Mesh;
  pants: THREE.Mesh;
  tail: THREE.Mesh;
  head: THREE.Mesh;
  cheekR: THREE.Mesh;
  cheekL: THREE.Mesh;
  nose: THREE.Mesh;
  mouth: THREE.Mesh;
  pawFR: THREE.Mesh;
  pawFL: THREE.Mesh;
  pawBL: THREE.Mesh;
  pawBR: THREE.Mesh;
  earL: THREE.Mesh;
  earR: THREE.Mesh;
  eyeL: THREE.Mesh;
  eyeR: THREE.Mesh;
  iris: THREE.Mesh;

  constructor() {
    this.mesh = new THREE.Group();
    this.body = new THREE.Group();
    this.mesh.add(this.body);

    const torsoGeom = new THREE.BoxGeometry(7, 7, 10, 1);
    this.torso = new THREE.Mesh(torsoGeom, brownMat);
    this.torso.position.z = 0;
    this.torso.position.y = 7;
    this.torso.castShadow = true;
    this.body.add(this.torso);

    const pantsGeom = new THREE.BoxGeometry(9, 9, 5, 1);
    this.pants = new THREE.Mesh(pantsGeom, whiteMat);
    this.pants.position.z = -3;
    this.pants.position.y = 0;
    this.pants.castShadow = true;
    this.torso.add(this.pants);

    const tailGeom = new THREE.BoxGeometry(3, 3, 3, 1);
    tailGeom.translate(0, 0, -2);
    this.tail = new THREE.Mesh(tailGeom, lightBrownMat);
    this.tail.position.z = -4;
    this.tail.position.y = 5;
    this.tail.castShadow = true;
    this.torso.add(this.tail);

    this.torso.rotation.x = -Math.PI / 8;

    const headGeom = new THREE.BoxGeometry(10, 10, 13, 1);
    headGeom.translate(0, 0, 7.5);
    this.head = new THREE.Mesh(headGeom, brownMat);
    this.head.position.z = 2;
    this.head.position.y = 11;
    this.head.castShadow = true;
    this.body.add(this.head);

    const cheekGeom = new THREE.BoxGeometry(1, 4, 4, 1);
    this.cheekR = new THREE.Mesh(cheekGeom, pinkMat);
    this.cheekR.position.x = -5;
    this.cheekR.position.z = 7;
    this.cheekR.position.y = -2.5;
    this.cheekR.castShadow = true;
    this.head.add(this.cheekR);

    this.cheekL = this.cheekR.clone();
    this.cheekL.position.x = -this.cheekR.position.x;
    this.head.add(this.cheekL);

    const noseGeom = new THREE.BoxGeometry(6, 6, 3, 1);
    this.nose = new THREE.Mesh(noseGeom, lightBrownMat);
    this.nose.position.z = 13.5;
    this.nose.position.y = 2.6;
    this.nose.castShadow = true;
    this.head.add(this.nose);

    const mouthGeom = new THREE.BoxGeometry(4, 2, 4, 1);
    mouthGeom.translate(0, 0, 3);
    mouthGeom.rotateX(Math.PI / 12);
    this.mouth = new THREE.Mesh(mouthGeom, brownMat);
    this.mouth.position.z = 8;
    this.mouth.position.y = -4;
    this.mouth.castShadow = true;
    this.head.add(this.mouth);

    const pawFGeom = new THREE.BoxGeometry(3, 3, 3, 1);
    this.pawFR = new THREE.Mesh(pawFGeom, lightBrownMat);
    this.pawFR.position.x = -2;
    this.pawFR.position.z = 6;
    this.pawFR.position.y = 1.5;
    this.pawFR.castShadow = true;
    this.body.add(this.pawFR);

    this.pawFL = this.pawFR.clone();
    this.pawFL.position.x = -this.pawFR.position.x;
    this.body.add(this.pawFL);

    const pawBGeom = new THREE.BoxGeometry(3, 3, 6, 1);
    this.pawBL = new THREE.Mesh(pawBGeom, lightBrownMat);
    this.pawBL.position.y = 1.5;
    this.pawBL.position.z = 0;
    this.pawBL.position.x = 5;
    this.pawBL.castShadow = true;
    this.body.add(this.pawBL);

    this.pawBR = this.pawBL.clone();
    this.pawBR.position.x = -this.pawBL.position.x;
    this.body.add(this.pawBR);

    const earGeom = new THREE.BoxGeometry(7, 18, 2, 1);
    const posAttribute = earGeom.getAttribute('position') as THREE.BufferAttribute;
    
    // Manual vertex manipulation in BufferGeometry is complex, 
    // switching to a slightly simpler shape or using standard translate/rotate
    // Original code used Geometry (removed in Three.js R125+)
    // We'll approximate the ear taper using scaling
    earGeom.translate(0, 9, 0);

    this.earL = new THREE.Mesh(earGeom, brownMat);
    this.earL.position.x = 2;
    this.earL.position.z = 2.5;
    this.earL.position.y = 5;
    this.earL.rotation.z = -Math.PI / 12;
    this.earL.castShadow = true;
    this.head.add(this.earL);

    this.earR = this.earL.clone();
    this.earR.position.x = -this.earL.position.x;
    this.earR.rotation.z = -this.earL.rotation.z;
    this.head.add(this.earR);

    const eyeGeom = new THREE.BoxGeometry(2, 4, 4);
    this.eyeL = new THREE.Mesh(eyeGeom, whiteMat);
    this.eyeL.position.x = 5;
    this.eyeL.position.z = 5.5;
    this.eyeL.position.y = 2.9;
    this.eyeL.castShadow = true;
    this.head.add(this.eyeL);

    const irisGeom = new THREE.BoxGeometry(0.6, 2, 2);
    this.iris = new THREE.Mesh(irisGeom, blackMat);
    this.iris.position.x = 1.2;
    this.iris.position.y = 1;
    this.iris.position.z = 1;
    this.eyeL.add(this.iris);

    this.eyeR = this.eyeL.clone();
    this.eyeR.children[0].position.x = -this.iris.position.x;
    this.eyeR.position.x = -this.eyeL.position.x;
    this.head.add(this.eyeR);

    this.body.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    this.mesh.rotation.y = Math.PI / 2;
  }

  run(delta: number, speed: number, maxSpeed: number) {
    this.status = "running";
    const s = Math.min(speed, maxSpeed);
    this.runningCycle += delta * s * 0.7;
    this.runningCycle = this.runningCycle % (Math.PI * 2);
    const t = this.runningCycle;

    const amp = 4;

    this.body.position.y = 6 + Math.sin(t - Math.PI / 2) * amp;
    this.body.rotation.x = 0.2 + Math.sin(t - Math.PI / 2) * amp * 0.1;
    this.torso.rotation.x = Math.sin(t - Math.PI / 2) * amp * 0.1;
    this.torso.position.y = 7 + Math.sin(t - Math.PI / 2) * amp * 0.5;
    this.mouth.rotation.x = Math.PI / 16 + Math.cos(t) * amp * 0.05;
    this.head.position.z = 2 + Math.sin(t - Math.PI / 2) * amp * 0.5;
    this.head.position.y = 8 + Math.cos(t - Math.PI / 2) * amp * 0.7;
    this.head.rotation.x = -0.2 + Math.sin(t + Math.PI) * amp * 0.1;
    this.earL.rotation.x = Math.cos(-Math.PI / 2 + t) * (amp * 0.2);
    this.earR.rotation.x = Math.cos(-Math.PI / 2 + 0.2 + t) * (amp * 0.3);
    this.eyeR.scale.y = this.eyeL.scale.y = 0.7 + Math.abs(Math.cos(-Math.PI / 4 + t * 0.5)) * 0.6;
    this.tail.rotation.x = Math.cos(Math.PI / 2 + t) * amp * 0.3;
    this.pawFR.position.y = 1.5 + Math.sin(t) * amp;
    this.pawFR.rotation.x = Math.cos(t) * Math.PI / 4;
    this.pawFR.position.z = 6 - Math.cos(t) * amp * 2;
    this.pawFL.position.y = 1.5 + Math.sin(0.2 + t) * amp;
    this.pawFL.rotation.x = Math.cos(t) * Math.PI / 4;
    this.pawFL.position.z = 6 - Math.cos(0.2 + t) * amp * 2;
    this.pawBR.position.y = 1.5 + Math.sin(Math.PI + t) * amp;
    this.pawBR.rotation.x = Math.cos(t + Math.PI * 1.5) * Math.PI / 3;
    this.pawBR.position.z = -Math.cos(Math.PI + t) * amp;
    this.pawBL.position.y = 1.5 + Math.sin(Math.PI + t) * amp;
    this.pawBL.rotation.x = Math.cos(t + Math.PI * 1.5) * Math.PI / 3;
    this.pawBL.position.z = -Math.cos(Math.PI + t) * amp;
  }

  jump(speed: number) {
    if (this.status == "jumping") return;
    this.status = "jumping";
    const totalSpeed = 10 / speed;
    const jumpHeight = 45;

    gsap.to(this.earL.rotation, { duration: totalSpeed, x: "+=.3", ease: Back.easeOut });
    gsap.to(this.earR.rotation, { duration: totalSpeed, x: "-=.3", ease: Back.easeOut });
    gsap.to(this.pawFL.rotation, { duration: totalSpeed, x: "+=.7", ease: Back.easeOut });
    gsap.to(this.pawFR.rotation, { duration: totalSpeed, x: "-=.7", ease: Back.easeOut });
    gsap.to(this.pawBL.rotation, { duration: totalSpeed, x: "+=.7", ease: Back.easeOut });
    gsap.to(this.pawBR.rotation, { duration: totalSpeed, x: "-=.7", ease: Back.easeOut });
    gsap.to(this.tail.rotation, { duration: totalSpeed, x: "+=1", ease: Back.easeOut });
    gsap.to(this.mouth.rotation, { duration: totalSpeed, x: 0.5, ease: Back.easeOut });

    gsap.to(this.mesh.position, {
      duration: totalSpeed / 2,
      y: jumpHeight,
      ease: Power2.easeOut,
      onComplete: () => {
        gsap.to(this.mesh.position, {
          duration: totalSpeed / 2,
          y: 0,
          ease: Power4.easeIn,
          onComplete: () => {
            this.status = "running";
          }
        });
      }
    });
  }

  nod() {
    const sp = 0.5 + Math.random();
    const tHeadRotY = -Math.PI / 6 + Math.random() * Math.PI / 3;
    gsap.to(this.head.rotation, {
      duration: sp,
      y: tHeadRotY,
      ease: Power4.easeInOut,
      onComplete: () => { this.nod(); }
    });

    const tEarLRotX = Math.PI / 4 + Math.random() * Math.PI / 6;
    const tEarRRotX = Math.PI / 4 + Math.random() * Math.PI / 6;
    gsap.to(this.earL.rotation, { duration: sp, x: tEarLRotX, ease: Power4.easeInOut });
    gsap.to(this.earR.rotation, { duration: sp, x: tEarRRotX, ease: Power4.easeInOut });
  }

  hang() {
    const sp = 1;
    const ease = Power4.easeOut;
    gsap.killTweensOf(this.eyeL.scale);
    gsap.killTweensOf(this.eyeR.scale);
    this.body.rotation.x = 0;
    this.torso.rotation.x = 0;
    this.body.position.y = 0;
    this.torso.position.y = 7;
    gsap.to(this.mesh.rotation, { duration: sp, y: 0, ease: ease });
    gsap.to(this.mesh.position, { duration: sp, y: -7, z: 6, ease: ease });
    gsap.to(this.head.rotation, { duration: sp, x: Math.PI / 6, ease: ease });
    gsap.to(this.earL.rotation, { duration: sp, x: Math.PI / 3, ease: ease });
    gsap.to(this.earR.rotation, { duration: sp, x: Math.PI / 3, ease: ease });
    gsap.to(this.pawFL.position, { duration: sp, y: -1, z: 3, ease: ease });
    gsap.to(this.pawFR.position, { duration: sp, y: -1, z: 3, ease: ease });
    gsap.to(this.pawBL.position, { duration: sp, y: -2, z: -3, ease: ease });
    gsap.to(this.pawBR.position, { duration: sp, y: -2, z: -3, ease: ease });
    gsap.to(this.eyeL.scale, { duration: sp, y: 1, ease: ease });
    gsap.to(this.eyeR.scale, { duration: sp, y: 1, ease: ease });
  }
}

export class Monster {
  runningCycle: number = 0;
  mesh: THREE.Group;
  body: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  mouth: THREE.Mesh;
  heroHolder: THREE.Group;
  tongue: THREE.Mesh;
  nose: THREE.Mesh;
  eyeL: THREE.Mesh;
  eyeR: THREE.Mesh;
  iris: THREE.Mesh;
  earL: THREE.Mesh;
  earR: THREE.Mesh;
  tail: THREE.Mesh;
  pawFL: THREE.Mesh;
  pawFR: THREE.Mesh;
  pawBL: THREE.Mesh;
  pawBR: THREE.Mesh;

  constructor() {
    this.mesh = new THREE.Group();
    this.body = new THREE.Group();

    const torsoGeom = new THREE.BoxGeometry(15, 15, 20, 1);
    this.torso = new THREE.Mesh(torsoGeom, blackMat);

    const headGeom = new THREE.BoxGeometry(20, 20, 40, 1);
    headGeom.translate(0, 0, 20);
    this.head = new THREE.Mesh(headGeom, blackMat);
    this.head.position.z = 12;
    this.head.position.y = 2;

    const mouthGeom = new THREE.BoxGeometry(10, 4, 20, 1);
    mouthGeom.translate(0, -2, 10);
    this.mouth = new THREE.Mesh(mouthGeom, blackMat);
    this.mouth.position.y = -8;
    this.mouth.rotation.x = 0.4;
    this.mouth.position.z = 4;

    this.heroHolder = new THREE.Group();
    this.heroHolder.position.z = 20;
    this.mouth.add(this.heroHolder);

    const toothGeom = new THREE.BoxGeometry(2, 2, 1, 1);
    for (let i = 0; i < 3; i++) {
      const toothf = new THREE.Mesh(toothGeom, whiteMat);
      toothf.position.x = -2.8 + i * 2.5;
      toothf.position.y = 1;
      toothf.position.z = 19;
      this.mouth.add(toothf);
    }

    const tongueGeometry = new THREE.BoxGeometry(6, 1, 14);
    tongueGeometry.translate(0, 0, 7);
    this.tongue = new THREE.Mesh(tongueGeometry, pinkMat);
    this.tongue.position.z = 2;
    this.tongue.rotation.x = -0.2;
    this.mouth.add(this.tongue);

    const noseGeom = new THREE.BoxGeometry(4, 4, 4, 1);
    this.nose = new THREE.Mesh(noseGeom, pinkMat);
    this.nose.position.z = 39.5;
    this.nose.position.y = 9;
    this.head.add(this.nose);
    this.head.add(this.mouth);

    const eyeGeom = new THREE.BoxGeometry(2, 3, 3);
    this.eyeL = new THREE.Mesh(eyeGeom, whiteMat);
    this.eyeL.position.x = 10;
    this.eyeL.position.z = 5;
    this.eyeL.position.y = 5;
    this.head.add(this.eyeL);

    const irisGeom = new THREE.BoxGeometry(0.6, 1, 1);
    this.iris = new THREE.Mesh(irisGeom, blackMat);
    this.iris.position.x = 1.2;
    this.iris.position.y = -1;
    this.iris.position.z = 1;
    this.eyeL.add(this.iris);

    this.eyeR = this.eyeL.clone();
    this.eyeR.children[0].position.x = -this.iris.position.x;
    this.eyeR.position.x = -this.eyeL.position.x;
    this.head.add(this.eyeR);

    const earGeom = new THREE.BoxGeometry(8, 6, 2, 1);
    earGeom.translate(0, 3, 0);
    this.earL = new THREE.Mesh(earGeom, blackMat);
    this.earL.position.x = 6;
    this.earL.position.z = 1;
    this.earL.position.y = 10;
    this.head.add(this.earL);

    this.earR = this.earL.clone();
    this.earR.position.x = -this.earL.position.x;
    this.head.add(this.earR);

    const tailGeom = new THREE.CylinderGeometry(5, 2, 20, 4, 1);
    tailGeom.translate(0, 10, 0);
    tailGeom.rotateX(-Math.PI / 2);
    tailGeom.rotateZ(Math.PI / 4);
    this.tail = new THREE.Mesh(tailGeom, blackMat);
    this.tail.position.z = -10;
    this.tail.position.y = 4;
    this.torso.add(this.tail);

    const pawGeom = new THREE.CylinderGeometry(1.5, 0, 10);
    pawGeom.translate(0, -5, 0);
    this.pawFL = new THREE.Mesh(pawGeom, blackMat);
    this.pawFL.position.y = -7.5;
    this.pawFL.position.z = 8.5;
    this.pawFL.position.x = 5.5;
    this.torso.add(this.pawFL);

    this.pawFR = this.pawFL.clone();
    this.pawFR.position.x = -this.pawFL.position.x;
    this.torso.add(this.pawFR);

    this.pawBR = this.pawFR.clone();
    this.pawBR.position.z = -this.pawFL.position.z;
    this.torso.add(this.pawBR);

    this.pawBL = this.pawBR.clone();
    this.pawBL.position.x = this.pawFL.position.x;
    this.torso.add(this.pawBL);

    this.mesh.add(this.body);
    this.torso.add(this.head);
    this.body.add(this.torso);
    this.body.rotation.y = Math.PI / 2;

    this.mesh.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  run(delta: number, speed: number, maxSpeed: number) {
    const s = Math.min(speed, maxSpeed);
    this.runningCycle += delta * s * 0.7;
    this.runningCycle = this.runningCycle % (Math.PI * 2);
    const t = this.runningCycle;

    this.pawFR.rotation.x = Math.sin(t) * Math.PI / 4;
    this.pawFR.position.y = -5.5 - Math.sin(t);
    this.pawFR.position.z = 7.5 + Math.cos(t);
    this.pawFL.rotation.x = Math.sin(t + 0.4) * Math.PI / 4;
    this.pawFL.position.y = -5.5 - Math.sin(t + 0.4);
    this.pawFL.position.z = 7.5 + Math.cos(t + 0.4);
    this.pawBL.rotation.x = Math.sin(t + 2) * Math.PI / 4;
    this.pawBL.position.y = -5.5 - Math.sin(t + 3.8);
    this.pawBL.position.z = -7.5 + Math.cos(t + 3.8);
    this.pawBR.rotation.x = Math.sin(t + 2.4) * Math.PI / 4;
    this.pawBR.position.y = -5.5 - Math.sin(t + 3.4);
    this.pawBR.position.z = -7.5 + Math.cos(t + 3.4);
    this.torso.rotation.x = Math.sin(t) * Math.PI / 8;
    this.torso.position.y = 3 - Math.sin(t + Math.PI / 2) * 3;
    this.head.rotation.x = -0.1 + Math.sin(-t - 1) * 0.4;
    this.mouth.rotation.x = 0.2 + Math.sin(t + Math.PI + 0.3) * 0.4;
    this.tail.rotation.x = 0.2 + Math.sin(t - Math.PI / 2);
    this.eyeR.scale.y = 0.5 + Math.sin(t + Math.PI) * 0.5;
  }

  sit(onReady: () => void) {
    const sp = 1.2;
    const ease = Power4.easeOut;
    gsap.to(this.torso.rotation, { duration: sp, x: -1.3, ease: ease });
    gsap.to(this.torso.position, { duration: sp, y: -5, ease: ease, onComplete: onReady });
    gsap.to(this.head.rotation, { duration: sp, x: Math.PI / 3, y: -Math.PI / 3, ease: ease });
    gsap.to(this.tail.rotation, { duration: sp, x: 2, y: Math.PI / 4, ease: ease });
    gsap.to(this.pawBL.rotation, { duration: sp, x: -0.1, ease: ease });
    gsap.to(this.pawBR.rotation, { duration: sp, x: -0.1, ease: ease });
    gsap.to(this.pawFL.rotation, { duration: sp, x: 1, ease: ease });
    gsap.to(this.pawFR.rotation, { duration: sp, x: 1, ease: ease });
    gsap.to(this.mouth.rotation, { duration: sp, x: 0.3, ease: ease });
    gsap.to(this.eyeL.scale, { duration: sp, y: 1, ease: ease });
    gsap.to(this.eyeR.scale, { duration: sp, y: 1, ease: ease });
  }

  nod() {
    const sp = 1 + Math.random() * 2;
    const tHeadRotY = -Math.PI / 3 + Math.random() * 0.5;
    const tHeadRotX = Math.PI / 3 - 0.2 + Math.random() * 0.4;
    gsap.to(this.head.rotation, {
      duration: sp,
      x: tHeadRotX,
      y: tHeadRotY,
      ease: Power4.easeInOut,
      onComplete: () => { this.nod(); }
    });
    const tTailRotY = -Math.PI / 4;
    gsap.to(this.tail.rotation, { duration: sp / 8, y: tTailRotY, ease: Power1.easeInOut, yoyo: true, repeat: 8 });
    gsap.to([this.eyeR.scale, this.eyeL.scale], { duration: sp / 20, y: 0, ease: Power1.easeInOut, yoyo: true, repeat: 1 });
  }
}

export class Carrot {
  angle: number = 0;
  mesh: THREE.Group;
  body: THREE.Mesh;
  leaf1: THREE.Mesh;
  leaf2: THREE.Mesh;

  constructor() {
    this.mesh = new THREE.Group();
    const bodyGeom = new THREE.CylinderGeometry(5, 3, 10, 4, 1);
    this.body = new THREE.Mesh(bodyGeom, pinkMat);

    const leafGeom = new THREE.BoxGeometry(5, 10, 1, 1);
    leafGeom.translate(0, 5, 0);
    this.leaf1 = new THREE.Mesh(leafGeom, greenMat);
    this.leaf1.position.y = 7;
    this.leaf1.rotation.z = 0.3;
    this.leaf1.rotation.x = 0.2;
    this.leaf2 = this.leaf1.clone();
    this.leaf2.scale.set(1, 1.3, 1);
    this.leaf2.position.y = 7;
    this.leaf2.rotation.z = -0.3;
    this.leaf2.rotation.y = -0.2;

    this.mesh.add(this.body);
    this.mesh.add(this.leaf1);
    this.mesh.add(this.leaf2);

    this.mesh.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }
}

export class Hedgehog {
  angle: number = 0;
  status: string = "ready";
  mesh: THREE.Group;
  body: THREE.Mesh;
  head: THREE.Mesh;
  nose: THREE.Mesh;
  eyeL: THREE.Mesh;
  eyeR: THREE.Mesh;
  iris: THREE.Mesh;
  earL: THREE.Mesh;
  earR: THREE.Mesh;
  mouth: THREE.Mesh;

  constructor() {
    this.mesh = new THREE.Group();
    const bodyGeom = new THREE.BoxGeometry(6, 6, 6, 1);
    this.body = new THREE.Mesh(bodyGeom, blackMat);

    const headGeom = new THREE.BoxGeometry(5, 5, 7, 1);
    this.head = new THREE.Mesh(headGeom, lightBrownMat);
    this.head.position.z = 6;
    this.head.position.y = -0.5;

    const noseGeom = new THREE.BoxGeometry(1.5, 1.5, 1.5, 1);
    this.nose = new THREE.Mesh(noseGeom, blackMat);
    this.nose.position.z = 4;
    this.nose.position.y = 2;

    const eyeGeom = new THREE.BoxGeometry(1, 3, 3);
    this.eyeL = new THREE.Mesh(eyeGeom, whiteMat);
    this.eyeL.position.x = 2.2;
    this.eyeL.position.z = -0.5;
    this.eyeL.position.y = 0.8;
    this.head.add(this.eyeL);

    const irisGeom = new THREE.BoxGeometry(0.5, 1, 1);
    this.iris = new THREE.Mesh(irisGeom, blackMat);
    this.iris.position.x = 0.5;
    this.iris.position.y = 0.8;
    this.iris.position.z = 0.8;
    this.eyeL.add(this.iris);

    this.eyeR = this.eyeL.clone();
    this.eyeR.children[0].position.x = -this.iris.position.x;
    this.eyeR.position.x = -this.eyeL.position.x;
    this.head.add(this.eyeR);

    const spikeGeom = new THREE.BoxGeometry(0.5, 2, 0.5, 1);
    spikeGeom.translate(0, 1, 0);

    for (let i = 0; i < 9; i++) {
      const row = (i % 3);
      const col = Math.floor(i / 3);
      const sb = new THREE.Mesh(spikeGeom, blackMat);
      sb.rotation.x = -Math.PI / 2 + (Math.PI / 12 * row) - 0.5 + Math.random();
      sb.position.z = -3;
      sb.position.y = -2 + row * 2;
      sb.position.x = -2 + col * 2;
      this.body.add(sb);

      const st = new THREE.Mesh(spikeGeom, blackMat);
      st.position.y = 3;
      st.position.x = -2 + row * 2;
      st.position.z = -2 + col * 2;
      st.rotation.z = Math.PI / 6 - (Math.PI / 6 * row) - 0.5 + Math.random();
      this.body.add(st);

      const sr = new THREE.Mesh(spikeGeom, blackMat);
      sr.position.x = 3;
      sr.position.y = -2 + row * 2;
      sr.position.z = -2 + col * 2;
      sr.rotation.z = -Math.PI / 2 + (Math.PI / 12 * row) - 0.5 + Math.random();
      this.body.add(sr);

      const sl = new THREE.Mesh(spikeGeom, blackMat);
      sl.position.x = -3;
      sl.position.y = -2 + row * 2;
      sl.position.z = -2 + col * 2;
      sl.rotation.z = Math.PI / 2 - (Math.PI / 12 * row) - 0.5 + Math.random();
      this.body.add(sl);
    }

    const earGeom = new THREE.BoxGeometry(2, 2, 0.5, 1);
    this.earL = new THREE.Mesh(earGeom, lightBrownMat);
    this.earL.position.x = 2.5;
    this.earL.position.z = -2.5;
    this.earL.position.y = 2.5;
    this.earL.rotation.z = -Math.PI / 12;
    this.head.add(this.earL);

    this.earR = this.earL.clone();
    this.earR.position.x = -this.earL.position.x;
    this.earR.rotation.z = -this.earL.rotation.z;
    this.head.add(this.earR);

    const mouthGeom = new THREE.BoxGeometry(1, 1, 0.5, 1);
    this.mouth = new THREE.Mesh(mouthGeom, blackMat);
    this.mouth.position.z = 3.5;
    this.mouth.position.y = -1.5;
    this.head.add(this.mouth);

    this.mesh.add(this.body);
    this.body.add(this.head);
    this.head.add(this.nose);

    this.mesh.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  nod() {
    const speed = 0.1 + Math.random() * 0.5;
    const angle = -Math.PI / 4 + Math.random() * Math.PI / 2;
    gsap.to(this.head.rotation, {
      duration: speed,
      y: angle,
      onComplete: () => { this.nod(); }
    });
  }
}

export class Tree {
  mesh: THREE.Object3D;
  trunc: Trunc;

  constructor() {
    this.mesh = new THREE.Object3D();
    this.trunc = new Trunc();
    this.mesh.add(this.trunc.mesh);
  }
}

class Trunc {
  mesh: THREE.Mesh;

  constructor() {
    const truncHeight = 50 + Math.random() * 150;
    const topRadius = 1 + Math.random() * 5;
    const bottomRadius = 5 + Math.random() * 5;
    const mats = [blackMat, brownMat, pinkMat, whiteMat, greenMat, lightBrownMat, pinkMat];
    const matTrunc = blackMat;
    const geom = new THREE.CylinderGeometry(topRadius, bottomRadius, truncHeight, 3, 3);
    geom.translate(0, truncHeight / 2, 0);

    this.mesh = new THREE.Mesh(geom, matTrunc);

    // BufferGeometry vertex modification is different from Geometry
    const pos = geom.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
        const noise = Math.random() * 2;
        pos.setX(i, pos.getX(i) + Math.random() * noise - noise / 2);
        pos.setY(i, pos.getY(i) + Math.random() * noise - noise / 2);
        pos.setZ(i, pos.getZ(i) + Math.random() * noise - noise / 2);
    }
    pos.needsUpdate = true;
    geom.computeVertexNormals();

    this.mesh.castShadow = true;
  }
}

export class BonusParticles {
  mesh: THREE.Group;
  parts: THREE.Mesh[] = [];

  constructor() {
    this.mesh = new THREE.Group();
    const bigParticleGeom = new THREE.BoxGeometry(10, 10, 10, 1);
    const smallParticleGeom = new THREE.BoxGeometry(5, 5, 5, 1);
    for (let i = 0; i < 10; i++) {
      const partPink = new THREE.Mesh(bigParticleGeom, pinkMat);
      const partGreen = new THREE.Mesh(smallParticleGeom, greenMat);
      partGreen.scale.set(0.5, 0.5, 0.5);
      this.parts.push(partPink);
      this.parts.push(partGreen);
      this.mesh.add(partPink);
      this.mesh.add(partGreen);
    }
  }

  explose(pos: THREE.Vector3) {
    this.mesh.position.copy(pos);
    this.mesh.visible = true;
    const explosionSpeed = 0.5;
    for (let i = 0; i < this.parts.length; i++) {
      const tx = -50 + Math.random() * 100;
      const ty = -50 + Math.random() * 100;
      const tz = -50 + Math.random() * 100;
      const p = this.parts[i];
      p.position.set(0, 0, 0);
      p.scale.set(1, 1, 1);
      p.visible = true;
      const s = explosionSpeed + Math.random() * 0.5;
      gsap.to(p.position, { duration: s, x: tx, y: ty, z: tz, ease: Power4.easeOut });
      gsap.to(p.scale, { duration: s, x: 0.01, y: 0.01, z: 0.01, ease: Power4.easeOut, onComplete: () => { p.visible = false; } });
    }
  }
}
