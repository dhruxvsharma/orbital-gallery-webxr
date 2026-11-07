import * as THREE from 'three';

export class WebXRBridge {
  constructor(scene, root, onChange, onAction) {
    this.scene = scene;
    this.renderer = scene.renderer;
    this.root = root;
    this.onChange = onChange;
    this.onAction = onAction;
    this.session = null;
    this.controllers = [];
  }

  async checkSupport() {
    const status = { secureContext: window.isSecureContext, api: Boolean(navigator.xr), immersiveVR: false, reason: null };
    if (!window.isSecureContext) return { ...status, reason: 'insecure-context' };
    if (!navigator.xr) return { ...status, reason: 'webxr-unavailable' };
    try {
      status.immersiveVR = await navigator.xr.isSessionSupported('immersive-vr');
      status.reason = status.immersiveVR ? null : 'immersive-vr-unavailable';
      return status;
    } catch (error) {
      return { ...status, reason: error?.name || 'support-check-failed' };
    }
  }

  async enter() {
    if (!navigator.xr || this.session) return false;
    const session = await navigator.xr.requestSession('immersive-vr', {
      optionalFeatures: ['local-floor', 'hand-tracking', 'bounded-floor', 'dom-overlay'],
      domOverlay: { root: this.root },
    });
    this.session = session;
    this.renderer.xr.setReferenceSpaceType('local');
    await this.renderer.xr.setSession(session);
    this.attachInputs();
    session.addEventListener('end', () => this.cleanup(), { once: true });
    this.onChange?.(true);
    return true;
  }

  async exit() {
    await this.session?.end();
  }

  attachInputs() {
    const rayGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -4)]);
    [0, 1].forEach((index) => {
      const controller = this.renderer.xr.getController(index);
      const rayMaterial = new THREE.LineBasicMaterial({ color: 0x58b8ff, transparent: true, opacity: 0.78 });
      const ray = new THREE.Line(rayGeometry, rayMaterial);
      ray.name = 'selection-ray';
      controller.add(ray);
      controller.addEventListener('connected', (event) => { controller.userData.inputSource = event.data; });
      controller.addEventListener('disconnected', () => { controller.userData.inputSource = null; });
      controller.addEventListener('selectstart', () => { ray.material.color.set(0x40e0b0); ray.material.opacity = 1; });
      controller.addEventListener('selectend', () => { ray.material.color.set(0x58b8ff); ray.material.opacity = 0.78; });
      controller.addEventListener('select', () => this.scene.selectFromController(controller));
      controller.addEventListener('squeezestart', () => this.onAction?.('advance'));
      this.scene.scene.add(controller);
      this.controllers.push(controller);
      const hand = this.renderer.xr.getHand(index);
      const handMarker = new THREE.Mesh(
        new THREE.RingGeometry(0.012, 0.022, 24),
        new THREE.MeshBasicMaterial({ color: 0x40e0b0, side: THREE.DoubleSide, transparent: true, opacity: 0.8, toneMapped: false }),
      );
      handMarker.rotation.x = -Math.PI / 2;
      hand.add(handMarker);
      this.scene.scene.add(hand);
      this.controllers.push(hand);
    });
  }

  cleanup() {
    this.controllers.forEach((input) => input.removeFromParent());
    this.controllers = [];
    this.session = null;
    this.onChange?.(false);
  }
}
