import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ImportedSpecimenPackage } from '../engine/builders/glbImporter';
import { BuiltSpecimen } from '../engine/builders/types';
import { AnatomyMeshUserData, applyVisualStateToObject } from '../engine/materials';
import { buildSpecimenById } from '../engine/specimenFactory';
import { createSurgicalTheater, TABLE_TOP_Y } from '../engine/surgicalTable';
import {
  AnatomicalPartMeta,
  AnnotationPin,
  ClipAxis,
  LayerState,
  PostureMode,
  RaycastHitLayer,
  RenderMode,
  SpecimenDefinition,
  SpecimenId,
  ViewportDiagnostics,
} from '../types/anatomy';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface AnatomyViewportHandle {
  resetCamera: () => void;
  setViewPreset: (preset: 'front' | 'side' | 'top') => void;
  focusPart: (partId: string) => void;
  captureScreenshot: () => string | null;
}

interface AnatomyViewportProps {
  specimen: SpecimenDefinition;
  importedPackages: Record<string, ImportedSpecimenPackage>;
  posture: PostureMode;
  layers: LayerState;
  renderMode: RenderMode;
  explodeAmount: number;
  clipAxis: ClipAxis;
  clipOffset: number;
  clipFlip: boolean;
  morphValues: Record<string, number>;
  selectedPartId: string | null;
  isolatedPartId: string | null;
  hiddenPartIds: Set<string>;
  passThroughTranslucent: boolean;
  animatePhysiology: boolean;
  pinMode: boolean;
  peelMode: boolean;
  drawMode: boolean;
  drawColor: string;
  clearDrawNonce: number;
  pins: AnnotationPin[];
  activePinId: string | null;
  externalCameraPose?: CameraPose | null;
  onCameraChange?: (pose: CameraPose) => void;
  onSelectPart: (partId: string | null, hitsAtPoint?: RaycastHitLayer[]) => void;
  onPeelPart?: (partId: string) => void;
  onPlacePin: (partId: string, position: [number, number, number], normal: [number, number, number]) => void;
  onSelectPin: (pinId: string) => void;
  onDiagnostics?: (diag: ViewportDiagnostics) => void;
  onPartsLoaded?: (parts: Record<string, AnatomicalPartMeta>) => void;
}

export const AnatomyViewport = React.forwardRef<AnatomyViewportHandle, AnatomyViewportProps>(
  function AnatomyViewport(
    {
      specimen,
      importedPackages,
      posture,
      layers,
      renderMode,
      explodeAmount,
      clipAxis,
      clipOffset,
      clipFlip,
      morphValues,
      selectedPartId,
      isolatedPartId,
      hiddenPartIds,
      passThroughTranslucent,
      animatePhysiology,
      pinMode,
      peelMode,
      drawMode,
      drawColor,
      clearDrawNonce,
      pins,
      activePinId,
      externalCameraPose,
      onCameraChange,
      onSelectPart,
      onPeelPart,
      onPlacePin,
      onSelectPin,
      onDiagnostics,
      onPartsLoaded,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const pinLayerRef = useRef<HTMLDivElement | null>(null);

    const [loadProgress, setLoadProgress] = useState<number | null>(null);
    const [hoveredInfo, setHoveredInfo] = useState<{
      partId: string;
      x: number;
      y: number;
    } | null>(null);

    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const builtRef = useRef<BuiltSpecimen | null>(null);
    const specimenPoseGroupRef = useRef<THREE.Group | null>(null);
    const drawingGroupRef = useRef<THREE.Group | null>(null);
    const surgicalTheaterRef = useRef<THREE.Group | null>(null);
    const floorPlinthRef = useRef<THREE.Mesh | null>(null);
    const clipPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0));
    const sliceHelperRef = useRef<THREE.Group | null>(null);
    const isApplyingExternalCamera = useRef(false);

    const latestRef = useRef({
      specimen,
      posture,
      layers,
      renderMode,
      explodeAmount,
      selectedPartId,
      isolatedPartId,
      hiddenPartIds,
      passThroughTranslucent,
      animatePhysiology,
      pinMode,
      peelMode,
      drawMode,
      drawColor,
      pins,
      onCameraChange,
      onSelectPart,
      onPeelPart,
      onPlacePin,
      onDiagnostics,
      onPartsLoaded,
    });
    latestRef.current = {
      specimen,
      posture,
      layers,
      renderMode,
      explodeAmount,
      selectedPartId,
      isolatedPartId,
      hiddenPartIds,
      passThroughTranslucent,
      animatePhysiology,
      pinMode,
      peelMode,
      drawMode,
      drawColor,
      pins,
      onCameraChange,
      onSelectPart,
      onPeelPart,
      onPlacePin,
      onDiagnostics,
      onPartsLoaded,
    };

    const hoveredPartRef = useRef<string | null>(null);

    const refreshVisuals = () => {
      if (!builtRef.current) return;
      const activePlanes = clipAxis === 'none' ? [] : [clipPlaneRef.current];
      if (builtRef.current.applyVisualState) {
        builtRef.current.applyVisualState({
          layers: latestRef.current.layers,
          renderMode: latestRef.current.renderMode,
          explodeAmount: latestRef.current.explodeAmount,
          selectedPartId: latestRef.current.selectedPartId,
          hoveredPartId: hoveredPartRef.current,
          isolatedPartId: latestRef.current.isolatedPartId,
          hiddenPartIds: latestRef.current.hiddenPartIds,
          passThroughTranslucent: latestRef.current.passThroughTranslucent,
          clippingPlanes: activePlanes,
        });
      } else {
        applyVisualStateToObject(
          builtRef.current.root,
          latestRef.current.layers,
          latestRef.current.renderMode,
          latestRef.current.explodeAmount,
          latestRef.current.selectedPartId,
          hoveredPartRef.current,
          latestRef.current.isolatedPartId,
          activePlanes,
          latestRef.current.hiddenPartIds
        );
      }
    };

    // Initialize WebGL Scene once
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xeef3f8);
      scene.fog = new THREE.FogExp2(0xeef3f8, 0.032);
      sceneRef.current = scene;

      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);

      const initialCam = posture === 'supine' ? specimen.supineCamera : specimen.defaultCamera;
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 50);
      camera.position.set(...initialCam.position);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.localClippingEnabled = true;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      rendererRef.current = renderer;

      // Studio PBR Environment reflection map (makes wet tissues & stainless steel realistic)
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.58;
      roomEnv.dispose();
      pmrem.dispose();

      container.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.075;
      controls.minDistance = 0.45;
      controls.maxDistance = 8.5;
      controls.target.set(...initialCam.target);
      controls.update();
      controlsRef.current = controls;

      controls.addEventListener('change', () => {
        if (isApplyingExternalCamera.current) return;
        const cb = latestRef.current.onCameraChange;
        if (cb) {
          cb({
            position: [camera.position.x, camera.position.y, camera.position.z],
            target: [controls.target.x, controls.target.y, controls.target.z],
          });
        }
      });

      // Studio clinical white operating room lighting
      const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.05);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.75);
      keyLight.position.set(3.2, 4.8, 3.8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 14;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.88);
      fillLight.position.set(-3.5, 2.2, 2.0);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.75);
      rimLight.position.set(0.5, 2.5, -4.0);
      scene.add(rimLight);

      // Clean white laboratory floor grid
      const grid = new THREE.GridHelper(6.5, 26, 0xcbd5e1, 0xe2e8f0);
      grid.position.y = 0.001;
      scene.add(grid);

      const plinthGeo = new THREE.RingGeometry(0.55, 0.58, 48);
      plinthGeo.rotateX(-Math.PI / 2);
      const plinthMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.y = 0.003;
      scene.add(plinth);
      floorPlinthRef.current = plinth;

      // Surgical Dissection Theater Table
      const theater = createSurgicalTheater();
      scene.add(theater);
      surgicalTheaterRef.current = theater;

      // Specimen Pose Wrapper (handles Supine on table vs Standing posture)
      const poseGroup = new THREE.Group();
      scene.add(poseGroup);
      specimenPoseGroupRef.current = poseGroup;

      // 3D Surface Drawing Group (moves with specimen posture)
      const drawGroup = new THREE.Group();
      poseGroup.add(drawGroup);
      drawingGroupRef.current = drawGroup;

      // Visual slice plane frame
      const sliceGroup = new THREE.Group();
      const slicePlaneMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 2.1),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const sliceEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.1, 2.1)),
        new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.65 })
      );
      sliceGroup.add(slicePlaneMesh, sliceEdges);
      sliceGroup.visible = false;
      scene.add(sliceGroup);
      sliceHelperRef.current = sliceGroup;

      // Pointer interaction (hover + click pick + pin place)
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downPos = { x: 0, y: 0 };
      let isDrawingStroke = false;
      let activeStrokePoints: THREE.Vector3[] = [];
      let activeStrokeLine: THREE.Line | null = null;

      const getHit = (clientX: number, clientY: number) => {
        if (!builtRef.current) return null;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        if (builtRef.current.raycastPick) {
          const picked = builtRef.current.raycastPick(
            raycaster,
            Boolean(sliceHelperRef.current?.visible),
            clipPlaneRef.current
          );
          if (!picked) return null;
          return {
            partId: picked.partId,
            point: picked.point,
            normal: picked.normal,
            allHits: picked.allHits,
            rect,
          };
        }

        const meshes: THREE.Object3D[] = [];
        builtRef.current.root.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.visible) {
            meshes.push(obj);
          }
        });
        const hits = raycaster.intersectObjects(meshes, false);
        const validHits: {
          partId: string;
          distance: number;
          opacity: number;
          point: THREE.Vector3;
          normal: THREE.Vector3;
        }[] = [];
        const seen = new Set<string>();
        for (const hit of hits) {
          if (
            sliceHelperRef.current?.visible &&
            clipPlaneRef.current.distanceToPoint(hit.point) < -0.001
          ) {
            continue;
          }
          const ud = hit.object.userData as Partial<AnatomyMeshUserData>;
          if (!ud.partId || seen.has(ud.partId)) continue;
          seen.add(ud.partId);
          const hitMat = (hit.object as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
          const worldNormal = hit.face
            ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize()
            : new THREE.Vector3(0, 1, 0);
          validHits.push({
            partId: ud.partId,
            distance: hit.distance,
            opacity: hitMat?.opacity ?? 1,
            point: hit.point.clone(),
            normal: worldNormal,
          });
        }
        if (validHits.length === 0) return null;
        const chosen = latestRef.current.passThroughTranslucent
          ? validHits.find((v) => v.opacity >= 0.55) ?? validHits[0]
          : validHits[0];
        return {
          partId: chosen.partId,
          point: chosen.point,
          normal: chosen.normal,
          allHits: validHits.slice(0, 12).map((v) => ({ partId: v.partId, distance: v.distance })),
          rect,
        };
      };

      const onPointerMove = (e: PointerEvent) => {
        if (isDrawingStroke && latestRef.current.drawMode && drawingGroupRef.current) {
          const res = getHit(e.clientX, e.clientY);
          if (res) {
            const localPt = drawingGroupRef.current.worldToLocal(
              res.point.clone().addScaledVector(res.normal, 0.004)
            );
            const lastPt = activeStrokePoints[activeStrokePoints.length - 1];
            if (!lastPt || lastPt.distanceToSquared(localPt) > 0.00004) {
              activeStrokePoints.push(localPt);
              if (activeStrokeLine) {
                activeStrokeLine.geometry.dispose();
                activeStrokeLine.geometry = new THREE.BufferGeometry().setFromPoints(
                  activeStrokePoints
                );
              }
            }
          }
          renderer.domElement.style.cursor = 'crosshair';
          return;
        }

        const res = getHit(e.clientX, e.clientY);
        if (res) {
          const partId = res.partId;
          if (partId !== hoveredPartRef.current) {
            hoveredPartRef.current = partId;
            refreshVisuals();
          }
          setHoveredInfo({
            partId,
            x: e.clientX - res.rect.left,
            y: e.clientY - res.rect.top,
          });
          renderer.domElement.style.cursor =
            latestRef.current.pinMode || latestRef.current.drawMode ? 'crosshair' : 'pointer';
          return;
        }
        if (hoveredPartRef.current !== null) {
          hoveredPartRef.current = null;
          refreshVisuals();
        }
        setHoveredInfo(null);
        renderer.domElement.style.cursor =
          latestRef.current.pinMode || latestRef.current.drawMode ? 'crosshair' : 'grab';
      };

      const onPointerDown = (e: PointerEvent) => {
        downPos = { x: e.clientX, y: e.clientY };
        if (e.button === 0 && latestRef.current.drawMode && drawingGroupRef.current) {
          const res = getHit(e.clientX, e.clientY);
          if (res) {
            isDrawingStroke = true;
            controls.enabled = false;
            const localPt = drawingGroupRef.current.worldToLocal(
              res.point.clone().addScaledVector(res.normal, 0.004)
            );
            activeStrokePoints = [localPt];
            const geo = new THREE.BufferGeometry().setFromPoints(activeStrokePoints);
            const mat = new THREE.LineBasicMaterial({
              color: new THREE.Color(latestRef.current.drawColor),
              linewidth: 2,
            });
            activeStrokeLine = new THREE.Line(geo, mat);
            drawingGroupRef.current.add(activeStrokeLine);
          }
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        if (isDrawingStroke) {
          isDrawingStroke = false;
          controls.enabled = true;
          activeStrokeLine = null;
          activeStrokePoints = [];
          return;
        }
        const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (dist > 8) return;

        const res = getHit(e.clientX, e.clientY);
        if (!res) {
          if (!latestRef.current.pinMode && !latestRef.current.peelMode) {
            latestRef.current.onSelectPart(null, []);
          }
          return;
        }

        if (latestRef.current.pinMode && builtRef.current) {
          const localPt = builtRef.current.root.worldToLocal(res.point.clone());
          latestRef.current.onPlacePin(
            res.partId,
            [localPt.x, localPt.y, localPt.z],
            [res.normal.x, res.normal.y, res.normal.z]
          );
        } else if (latestRef.current.peelMode) {
          latestRef.current.onPeelPart?.(res.partId);
        } else {
          latestRef.current.onSelectPart(res.partId, res.allHits);
        }
      };

      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      // ResizeObserver
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = Math.max(entry.contentRect.width, 1);
          const h = Math.max(entry.contentRect.height, 1);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      });
      ro.observe(container);

      // Render loop
      let rafId = 0;
      const clock = new THREE.Clock();
      let frameCount = 0;
      let lastFpsCheck = performance.now();
      const projVec = new THREE.Vector3();

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        controls.update();

        if (builtRef.current && latestRef.current.animatePhysiology) {
          builtRef.current.animate(elapsed);
          const animTheater = surgicalTheaterRef.current?.userData?.animateTheater as
            | ((t: number) => void)
            | undefined;
          animTheater?.(elapsed);
        }

        renderer.render(scene, camera);

        // Update 3D pin screen coordinates directly in DOM for zero React overhead
        const pinContainer = pinLayerRef.current;
        if (pinContainer && builtRef.current) {
          const cw = container.clientWidth;
          const ch = container.clientHeight;
          const children = pinContainer.children;
          const currentPins = latestRef.current.pins;

          for (let i = 0; i < children.length; i++) {
            const el = children[i] as HTMLElement;
            const pinId = el.dataset.pinId;
            const pin = currentPins.find((p) => p.id === pinId);
            if (!pin) continue;

            projVec.set(pin.position[0], pin.position[1], pin.position[2]);
            builtRef.current.root.localToWorld(projVec);
            projVec.project(camera);

            const isBehind = projVec.z > 1 || projVec.z < -1;
            const sx = (projVec.x * 0.5 + 0.5) * cw;
            const sy = (-projVec.y * 0.5 + 0.5) * ch;

            if (isBehind || sx < -40 || sx > cw + 40 || sy < -40 || sy > ch + 40) {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
            } else {
              el.style.opacity = '1';
              el.style.pointerEvents = 'auto';
              el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
            }
          }
        }

        frameCount += 1;
        const now = performance.now();
        if (now - lastFpsCheck >= 800) {
          const fps = Math.round((frameCount * 1000) / (now - lastFpsCheck));
          frameCount = 0;
          lastFpsCheck = now;
          if (builtRef.current && latestRef.current.onDiagnostics) {
            if (builtRef.current.getStats) {
              const st = builtRef.current.getStats();
              latestRef.current.onDiagnostics({
                meshCount: st.meshCount,
                triangleCount: st.triangleCount,
                activePartCount: Object.keys(latestRef.current.specimen.parts).length,
                fps,
              });
            } else {
              let meshCount = 0;
              let triCount = 0;
              builtRef.current.root.traverse((obj) => {
                if (obj instanceof THREE.Mesh) {
                  meshCount += 1;
                  const g = obj.geometry;
                  triCount += g.index ? g.index.count / 3 : (g.attributes.position?.count ?? 0) / 3;
                }
              });
              latestRef.current.onDiagnostics({
                meshCount,
                triangleCount: Math.round(triCount),
                activePartCount: Object.keys(latestRef.current.specimen.parts).length,
                fps,
              });
            }
          }
        }
      };
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        controls.dispose();
        envRT.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    // Rebuild specimen when specimen.id changes
    useEffect(() => {
      const poseGroup = specimenPoseGroupRef.current;
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      if (!poseGroup || !camera || !controls) return;

      if (builtRef.current) {
        builtRef.current.dispose?.();
        poseGroup.remove(builtRef.current.root);
        builtRef.current.root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material?.dispose();
          }
        });
      }

      if (drawingGroupRef.current) {
        while (drawingGroupRef.current.children.length > 0) {
          const line = drawingGroupRef.current.children[0] as THREE.Line;
          drawingGroupRef.current.remove(line);
          line.geometry?.dispose();
          (line.material as THREE.Material)?.dispose();
        }
      }

      setLoadProgress(null);
      const activePlanes = clipAxis === 'none' ? [] : [clipPlaneRef.current];
      const built = buildSpecimenById(specimen.id, activePlanes, importedPackages);
      built.setOnPartsReady?.((parts) => {
        latestRef.current.onPartsLoaded?.(parts);
      });
      built.setOnLoadProgress?.((pct) => {
        setLoadProgress(pct >= 100 ? null : pct);
      });
      builtRef.current = built;
      poseGroup.add(built.root);

      built.applyMorph(morphValues);
      refreshVisuals();

      const camPose = posture === 'supine' ? specimen.supineCamera : specimen.defaultCamera;
      camera.position.set(...camPose.position);
      controls.target.set(...camPose.target);
      controls.update();
    }, [specimen.id, importedPackages]);

    // Apply posture (Supine on Dissection Table vs Standing Anatomical)
    useEffect(() => {
      const poseGroup = specimenPoseGroupRef.current;
      const theater = surgicalTheaterRef.current;
      const plinth = floorPlinthRef.current;
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      if (!poseGroup) return;

      const applyPostureTransform = (specId: SpecimenId, mode: PostureMode) => {
        if (mode === 'standing') {
          poseGroup.rotation.set(0, 0, 0);
          poseGroup.position.set(0, 0, 0);
          return;
        }
        if (specId === 'human_atlas') {
          poseGroup.rotation.set(-Math.PI / 2, 0, 0);
          poseGroup.position.set(0, TABLE_TOP_Y + 0.145, 0.86);
        } else if (specId === 'human_juvenile') {
          poseGroup.rotation.set(-Math.PI / 2, 0, 0);
          poseGroup.position.set(0, TABLE_TOP_Y + 0.135, 0.6);
        } else if (specId === 'vet_cat') {
          poseGroup.rotation.set(0, 0, Math.PI / 2);
          poseGroup.position.set(0.24, TABLE_TOP_Y + 0.12, 0);
        } else if (
          specId === 'vet_dog' ||
          specId === 'vet_cow' ||
          specId === 'vet_horse'
        ) {
          poseGroup.rotation.set(0, 0, Math.PI / 2);
          poseGroup.position.set(0.31, TABLE_TOP_Y + 0.135, 0);
        } else if (specId === 'avian') {
          poseGroup.rotation.set(0, 0, Math.PI / 2);
          poseGroup.position.set(0.38, TABLE_TOP_Y + 0.115, 0);
        } else if (specId === 'amphibian_frog' || specId === 'reptile_lizard') {
          poseGroup.rotation.set(0, 0, 0);
          poseGroup.position.set(0, TABLE_TOP_Y + 0.012, 0.08);
        } else if (specId === 'teleost_fish') {
          poseGroup.rotation.set(0, 0, Math.PI / 2);
          poseGroup.position.set(0.46, TABLE_TOP_Y + 0.115, 0);
        } else {
          poseGroup.rotation.set(-Math.PI / 2, 0, 0);
          poseGroup.position.set(0, TABLE_TOP_Y + 0.14, 0.78);
        }
      };

      applyPostureTransform(specimen.id, posture);
      if (theater) theater.visible = posture === 'supine';
      if (plinth) plinth.visible = posture === 'standing';

      if (camera && controls) {
        const camPose = posture === 'supine' ? specimen.supineCamera : specimen.defaultCamera;
        camera.position.set(...camPose.position);
        controls.target.set(...camPose.target);
        controls.update();
      }
    }, [specimen.id, posture]);

    useEffect(() => {
      if (!drawingGroupRef.current || clearDrawNonce === 0) return;
      while (drawingGroupRef.current.children.length > 0) {
        const line = drawingGroupRef.current.children[0] as THREE.Line;
        drawingGroupRef.current.remove(line);
        line.geometry?.dispose();
        (line.material as THREE.Material)?.dispose();
      }
    }, [clearDrawNonce]);

    // Update morph sliders at 60fps
    useEffect(() => {
      if (builtRef.current) {
        builtRef.current.applyMorph(morphValues);
      }
    }, [morphValues]);

    // Update clipping plane
    useEffect(() => {
      const plane = clipPlaneRef.current;
      const helper = sliceHelperRef.current;
      const sign = clipFlip ? -1 : 1;

      if (clipAxis === 'none') {
        if (helper) helper.visible = false;
      } else {
        if (clipAxis === 'x') {
          plane.set(new THREE.Vector3(-sign, 0, 0), sign * clipOffset);
          if (helper) {
            helper.visible = true;
            helper.position.set(clipOffset, 0.85, 0);
            helper.rotation.set(0, Math.PI / 2, 0);
          }
        } else if (clipAxis === 'y') {
          plane.set(new THREE.Vector3(0, -sign, 0), sign * clipOffset);
          if (helper) {
            helper.visible = true;
            helper.position.set(0, clipOffset, 0);
            helper.rotation.set(Math.PI / 2, 0, 0);
          }
        } else if (clipAxis === 'z') {
          plane.set(new THREE.Vector3(0, 0, -sign), sign * clipOffset);
          if (helper) {
            helper.visible = true;
            helper.position.set(0, 0.85, clipOffset);
            helper.rotation.set(0, 0, 0);
          }
        }
      }
      refreshVisuals();
    }, [clipAxis, clipOffset, clipFlip]);

    // Update layers, render mode, explode, selection, isolation, peeled parts, pass-through
    useEffect(() => {
      refreshVisuals();
    }, [
      layers,
      renderMode,
      explodeAmount,
      selectedPartId,
      isolatedPartId,
      hiddenPartIds,
      passThroughTranslucent,
    ]);

    // Sync camera from paired viewport if provided
    useEffect(() => {
      if (!externalCameraPose || !cameraRef.current || !controlsRef.current) return;
      isApplyingExternalCamera.current = true;
      cameraRef.current.position.set(...externalCameraPose.position);
      controlsRef.current.target.set(...externalCameraPose.target);
      controlsRef.current.update();
      isApplyingExternalCamera.current = false;
    }, [externalCameraPose]);

    useImperativeHandle(ref, () => ({
      resetCamera: () => {
        if (!cameraRef.current || !controlsRef.current) return;
        const camPose =
          latestRef.current.posture === 'supine'
            ? specimen.supineCamera
            : specimen.defaultCamera;
        cameraRef.current.position.set(...camPose.position);
        controlsRef.current.target.set(...camPose.target);
        controlsRef.current.update();
      },
      setViewPreset: (preset) => {
        if (!cameraRef.current || !controlsRef.current) return;
        const isSup = latestRef.current.posture === 'supine';
        const camPose = isSup ? specimen.supineCamera : specimen.defaultCamera;
        const target = new THREE.Vector3(...camPose.target);
        controlsRef.current.target.copy(target);
        if (preset === 'front') {
          if (isSup) {
            cameraRef.current.position.set(target.x + 1.55, target.y + 0.95, target.z + 1.25);
          } else {
            cameraRef.current.position.set(target.x, target.y + 0.15, target.z + 2.8);
          }
        } else if (preset === 'side') {
          cameraRef.current.position.set(target.x + 2.35, target.y + (isSup ? 0.55 : 0.15), target.z);
        } else {
          cameraRef.current.position.set(target.x + 0.01, target.y + 2.25, target.z + 0.15);
        }
        controlsRef.current.update();
      },
      focusPart: (partId) => {
        if (!builtRef.current || !cameraRef.current || !controlsRef.current) return;
        let box: THREE.Box3 | null = null;
        if (builtRef.current.getPartBox) {
          box = builtRef.current.getPartBox(partId);
        } else {
          const b = new THREE.Box3();
          let found = false;
          builtRef.current.root.traverse((obj) => {
            if (obj instanceof THREE.Mesh && obj.userData?.partId === partId) {
              b.expandByObject(obj);
              found = true;
            }
          });
          if (found) box = b;
        }
        if (!box || box.isEmpty()) return;
        const center = new THREE.Vector3();
        const size = new THREE.Vector3();
        box.getCenter(center);
        box.getSize(size);
        const dist = Math.max(size.length() * 2.1, 0.38);
        const dir = cameraRef.current.position
          .clone()
          .sub(controlsRef.current.target)
          .normalize();
        controlsRef.current.target.copy(center);
        cameraRef.current.position.copy(center).addScaledVector(dir, dist);
        controlsRef.current.update();
      },
      captureScreenshot: () => {
        if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return null;
        rendererRef.current.render(sceneRef.current, cameraRef.current);
        return rendererRef.current.domElement.toDataURL('image/png');
      },
    }));

    const hoveredPart = hoveredInfo ? specimen.parts[hoveredInfo.partId] : null;

    return (
      <div className="relative h-full w-full overflow-hidden bg-slate-100 select-none">
        <div ref={containerRef} className="h-full w-full" />

        {/* Projected 3D Annotation Pins */}
        <div ref={pinLayerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
          {pins.map((pin, idx) => {
            const isActive = pin.id === activePinId;
            return (
              <button
                key={pin.id}
                data-pin-id={pin.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectPin(pin.id);
                }}
                className={`absolute top-0 left-0 flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium shadow-md transition-colors ${
                  isActive
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : pin.author === 'user'
                    ? 'border-amber-500 bg-white/95 text-amber-900 hover:bg-amber-50'
                    : 'border-sky-500/50 bg-white/95 text-slate-800 hover:bg-sky-50'
                }`}
                style={{ opacity: 0 }}
              >
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-slate-900/10 text-[10px] font-bold">
                  {idx + 1}
                </span>
                <span className="max-w-[140px] truncate">{pin.label}</span>
              </button>
            );
          })}
        </div>

        {/* Streaming Model Progress Badge */}
        {loadProgress !== null && (
          <div className="pointer-events-none absolute bottom-12 left-3 z-20 rounded-lg border border-sky-300 bg-white/95 px-3 py-1.5 text-xs font-medium text-sky-800 shadow-lg backdrop-blur">
            Đang tải dữ liệu lưới 3D y khoa... {loadProgress}%
          </div>
        )}

        {/* Hover Floating Tooltip */}
        {hoveredInfo && hoveredPart && (
          <div
            className="pointer-events-none absolute z-20 rounded-lg border border-sky-300 bg-white/95 px-3 py-2 text-xs shadow-xl backdrop-blur"
            style={{
              left: Math.min(hoveredInfo.x + 14, (containerRef.current?.clientWidth ?? 400) - 220),
              top: Math.max(hoveredInfo.y - 10, 12),
            }}
          >
            <div className="font-semibold text-slate-900">{hoveredPart.name}</div>
            <div className="text-[11px] italic text-slate-500">{hoveredPart.latinName}</div>
            <div className="mt-1 text-[10px] font-medium text-sky-700">
              {pinMode
                ? 'Nhấp để ghim chú thích tại điểm này'
                : peelMode
                ? 'Dao mổ: Nhấp để bóc tách riêng bộ phận này'
                : 'Nhấp để xem chi tiết giải phẫu'}
            </div>
          </div>
        )}
      </div>
    );
  }
);
