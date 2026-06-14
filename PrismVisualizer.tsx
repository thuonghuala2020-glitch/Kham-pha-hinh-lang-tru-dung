import React, { useState, useRef, useEffect, useMemo } from 'react';
import { PrismType, Vector3D, DisplayOptions } from '../types';

interface PrismVisualizerProps {
  type: PrismType.TRIANGULAR | PrismType.QUADRANGULAR;
  foldFactor: number; // 0 to 1
  options: DisplayOptions;
  rotationX: number; // in degrees
  rotationY: number; // in degrees
  onRotate: (rx: number, ry: number) => void;
  highlightedElement: { type: 'vertex' | 'edge' | 'face'; id: string } | null;
  onHoverElement?: (element: { type: 'vertex' | 'edge' | 'face'; id: string } | null) => void;
}

export default function PrismVisualizer({
  type,
  foldFactor,
  options,
  rotationX,
  rotationY,
  onRotate,
  highlightedElement,
  onHoverElement,
}: PrismVisualizerProps) {
  const containerRef = useRef<SVGSVGElement | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [baseRotation, setBaseRotation] = useState<{ x: number; y: number }>({ x: rotationX, y: rotationY });

  // Synchronize base rotation when external rotation changes
  useEffect(() => {
    if (!dragStart) {
      setBaseRotation({ x: rotationX, y: rotationY });
    }
  }, [rotationX, rotationY, dragStart]);

  const H = 1.3; // Height of prism

  // Calculate face vertices in 3D (unfolded space) based on t = foldFactor
  const faces = useMemo(() => {
    const t = foldFactor;
    if (type === PrismType.TRIANGULAR) {
      const w1 = 1.5;
      const w2 = Math.sqrt(1.93); // approx 1.389
      const delta1 = Math.atan2(1.2, -0.7);
      const phi1 = (1 - t) * delta1;
      const delta2 = Math.atan2(1.2, -0.9);
      const phi2 = (1 - t) * delta2;
      const phiBase = (1 - t) * Math.PI / 2;

      return [
        {
          id: 'face_L0',
          label: 'Mặt bên ABB\'A\'',
          type: 'lateral' as const,
          points: [
            { x: -0.8, y: -H / 2, z: 0, label: 'A' },
            { x: 0.8, y: -H / 2, z: 0, label: 'B' },
            { x: 0.8, y: H / 2, z: 0, label: "B'" },
            { x: -0.8, y: H / 2, z: 0, label: "A'" },
          ],
        },
        {
          id: 'face_L1',
          label: 'Mặt bên CAA\'C\'',
          type: 'lateral' as const,
          points: [
            { x: -0.8 - w2 * Math.cos(phi1), y: -H / 2, z: w2 * Math.sin(phi1), label: 'C' },
            { x: -0.8, y: -H / 2, z: 0, label: 'A' },
            { x: -0.8, y: H / 2, z: 0, label: "A'" },
            { x: -0.8 - w2 * Math.cos(phi1), y: H / 2, z: w2 * Math.sin(phi1), label: "C'" },
          ],
        },
        {
          id: 'face_L2',
          label: 'Mặt bên BCC\'B\'',
          type: 'lateral' as const,
          points: [
            { x: 0.8, y: -H / 2, z: 0, label: 'B' },
            { x: 0.8 + w1 * Math.cos(phi2), y: -H / 2, z: w1 * Math.sin(phi2), label: 'C' },
            { x: 0.8 + w1 * Math.cos(phi2), y: H / 2, z: w1 * Math.sin(phi2), label: "C'" },
            { x: 0.8, y: H / 2, z: 0, label: "B'" },
          ],
        },
        {
          id: 'face_B0',
          label: 'Mặt đáy ABC',
          type: 'base_bottom' as const,
          points: [
            { x: -0.8, y: -H / 2, z: 0, label: 'A' },
            { x: -0.1, y: -H / 2 - 1.2 * Math.cos(phiBase), z: 1.2 * Math.sin(phiBase), label: 'C' },
            { x: 0.8, y: -H / 2, z: 0, label: 'B' },
          ],
        },
        {
          id: 'face_B1',
          label: 'Mặt đáy A\'B\'C\'',
          type: 'base_top' as const,
          points: [
            { x: -0.8, y: H / 2, z: 0, label: "A'" },
            { x: 0.8, y: H / 2, z: 0, label: "B'" },
            { x: -0.1, y: H / 2 + 1.2 * Math.cos(phiBase), z: 1.2 * Math.sin(phiBase), label: "C'" },
          ],
        },
      ];
    } else {
      // Quadrangular Prism (Trapezoidal)
      const w1 = Math.sqrt(1.37); // approx 1.170
      const w2 = 0.8;
      const w3 = Math.sqrt(1.37);

      const delta1 = Math.atan2(1.1, -0.4);
      const phi1 = (1 - t) * delta1;

      const theta2 = (1 - t) * Math.PI;

      const delta3 = Math.atan2(1.1, -0.4);
      const phi3 = (1 - t) * delta3;

      const phiBase = (1 - t) * Math.PI / 2;

      const xJointL = 0.8 + w1 * Math.cos(phi1);
      const zJointL = w1 * Math.sin(phi1);

      return [
        {
          id: 'face_L0',
          label: 'Mặt bên ABB\'A\'',
          type: 'lateral' as const,
          points: [
            { x: -0.8, y: -H / 2, z: 0, label: 'A' },
            { x: 0.8, y: -H / 2, z: 0, label: 'B' },
            { x: 0.8, y: H / 2, z: 0, label: "B'" },
            { x: -0.8, y: H / 2, z: 0, label: "A'" },
          ],
        },
        {
          id: 'face_L1',
          label: 'Mặt bên BCC\'B\'',
          type: 'lateral' as const,
          points: [
            { x: 0.8, y: -H / 2, z: 0, label: 'B' },
            { x: xJointL, y: -H / 2, z: zJointL, label: 'C' },
            { x: xJointL, y: H / 2, z: zJointL, label: "C'" },
            { x: 0.8, y: H / 2, z: 0, label: "B'" },
          ],
        },
        {
          id: 'face_L2',
          label: 'Mặt bên CDD\'C\'',
          type: 'lateral' as const,
          points: [
            { x: xJointL, y: -H / 2, z: zJointL, label: 'C' },
            { x: xJointL + w2 * Math.cos(theta2), y: -H / 2, z: zJointL + w2 * Math.sin(theta2), label: 'D' },
            { x: xJointL + w2 * Math.cos(theta2), y: H / 2, z: zJointL + w2 * Math.sin(theta2), label: "D'" },
            { x: xJointL, y: H / 2, z: zJointL, label: "C'" },
          ],
        },
        {
          id: 'face_L3',
          label: 'Mặt bên DAA\'D\'',
          type: 'lateral' as const,
          points: [
            { x: -0.8 - w3 * Math.cos(phi3), y: -H / 2, z: w3 * Math.sin(phi3), label: 'D' },
            { x: -0.8, y: -H / 2, z: 0, label: 'A' },
            { x: -0.8, y: H / 2, z: 0, label: "A'" },
            { x: -0.8 - w3 * Math.cos(phi3), y: H / 2, z: w3 * Math.sin(phi3), label: "D'" },
          ],
        },
        {
          id: 'face_B0',
          label: 'Mặt đáy ABCD',
          type: 'base_bottom' as const,
          points: [
            { x: -0.8, y: -H / 2, z: 0, label: 'A' },
            { x: -0.4, y: -H / 2 - 1.1 * Math.cos(phiBase), z: 1.1 * Math.sin(phiBase), label: 'D' },
            { x: 0.4, y: -H / 2 - 1.1 * Math.cos(phiBase), z: 1.1 * Math.sin(phiBase), label: 'C' },
            { x: 0.8, y: -H / 2, z: 0, label: 'B' },
          ],
        },
        {
          id: 'face_B1',
          label: 'Mặt đáy A\'B\'C\'D\'',
          type: 'base_top' as const,
          points: [
            { x: -0.1 * 0 - 0.8, y: H / 2, z: 0, label: "A'" },
            { x: 0.8, y: H / 2, z: 0, label: "B'" },
            { x: 0.4, y: H / 2 + 1.1 * Math.cos(phiBase), z: 1.1 * Math.sin(phiBase), label: "C'" },
            { x: -0.4, y: H / 2 + 1.1 * Math.cos(phiBase), z: 1.1 * Math.sin(phiBase), label: "D'" },
          ],
        },
      ];
    }
  }, [type, foldFactor]);

  // Rotate a point in 3D space based on camera angle controls
  const rotatePointCamera = (p: Vector3D, rx: number, ry: number): Vector3D => {
    // rx, ry are in degrees. Convert to radians.
    const radX = (rx * Math.PI) / 180;
    const radY = (ry * Math.PI) / 180;

    // 1. Rotate around screen Y-axis (vertical)
    const x1 = p.x * Math.cos(radY) + p.z * Math.sin(radY);
    const z1 = -p.x * Math.sin(radY) + p.z * Math.cos(radY);

    // 2. Rotate around screen X-axis (horizontal)
    const y2 = p.y * Math.cos(radX) - z1 * Math.sin(radX);
    const z2 = p.y * Math.sin(radX) + z1 * Math.cos(radX);

    return { x: x1, y: y2, z: z2 };
  };

  // SVG parameters
  const viewWidth = 600;
  const viewHeight = 450;
  const scale = 140; // Pixels per unit coordinate

  // Rotate and project all vertices
  const projectedFaces = useMemo(() => {
    // Average of all coordinates to find the prism center
    let cx = 0, cy = 0, cz = 0, count = 0;
    faces.forEach((f) => {
      f.points.forEach((p) => {
        cx += p.x;
        cy += p.y;
        cz += p.z;
        count++;
      });
    });
    const prismCenter = { x: cx / count, y: cy / count, z: cz / count };

    return faces.map((face) => {
      // Calculate face center in 3D
      let fcx = 0, fcy = 0, fcz = 0;
      face.points.forEach((p) => {
        fcx += p.x;
        fcy += p.y;
        fcz += p.z;
      });
      const faceCenter = { x: fcx / face.points.length, y: fcy / face.points.length, z: fcz / face.points.length };

      // Calculate outward raw normal of the face using cross product of first 3 points
      let normal = { x: 0, y: 1, z: 0 };
      if (face.points.length >= 3) {
        const p0 = face.points[0];
        const p1 = face.points[1];
        const p2 = face.points[2];
        const v1 = { x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z };
        const v2 = { x: p2.x - p0.x, y: p2.y - p0.y, z: p2.z - p0.z };
        // Cross product: v1 x v2
        const rawN = {
          x: v1.y * v2.z - v1.z * v2.y,
          y: v1.z * v2.x - v1.x * v2.z,
          z: v1.x * v2.y - v1.y * v2.x,
        };
        const len = Math.sqrt(rawN.x * rawN.x + rawN.y * rawN.y + rawN.z * rawN.z);
        if (len > 0.0001) {
          normal = { x: rawN.x / len, y: rawN.y / len, z: rawN.z / len };
        }
      }

      // Check if normal points outward from center, if not, flip
      const vecToCenter = { x: faceCenter.x - prismCenter.x, y: faceCenter.y - prismCenter.y, z: faceCenter.z - prismCenter.z };
      const dot = normal.x * vecToCenter.x + normal.y * vecToCenter.y + normal.z * vecToCenter.z;
      if (dot < 0) {
        normal = { x: -normal.x, y: -normal.y, z: -normal.z };
      }

      // Rotate physical normal to camera space
      const rotatedNormal = rotatePointCamera(normal, rotationX, rotationY);

      // Determine face visibility: facing the camera if normal.z > 0
      // In our camera system, positive Z is facing towards the user.
      const isFacingCamera = rotatedNormal.z > 0;

      // Project vertices to screen coordinates (isometric-ish projection)
      const projectedPoints = face.points.map((p) => {
        const rotPrism = rotatePointCamera(p, rotationX, rotationY);
        // Orthographic mapping
        const rxScreen = viewWidth / 2 + rotPrism.x * scale;
        const ryScreen = viewHeight / 2 - rotPrism.y * scale; // invert Y for SVG
        return {
          original: p,
          camera: rotPrism,
          screenX: rxScreen,
          screenY: ryScreen,
        };
      });

      // Calculate camera space average depth for Painter's algorithm sorting
      const avgCameraDepth = projectedPoints.reduce((sum, p) => sum + p.camera.z, 0) / projectedPoints.length;

      return {
        ...face,
        projectedPoints,
        avgCameraDepth,
        isFacingCamera,
      };
    });
  }, [faces, rotationX, rotationY, scale]);

  // Sort faces back-to-front (Painter's algorithm)
  // Smaller depths (further away/negative Z) are drawn first, larger depths (closer/positive Z) are drawn on top.
  const sortedFacesForRender = useMemo(() => {
    return [...projectedFaces].sort((a, b) => a.avgCameraDepth - b.avgCameraDepth);
  }, [projectedFaces]);

  // Map of unique edges in the model and their visibility
  const projectedEdges = useMemo(() => {
    const edgeMap: Record<string, {
      uLabel: string;
      vLabel: string;
      uScreenX: number;
      uScreenY: number;
      vScreenX: number;
      vScreenY: number;
      type: 'base_top' | 'base_bottom' | 'lateral';
      adjacentFaces: string[];
      isBoundary: boolean;
    }> = {};

    projectedFaces.forEach((face) => {
      const len = face.projectedPoints.length;
      for (let i = 0; i < len; i++) {
        const pt1 = face.projectedPoints[i];
        const pt2 = face.projectedPoints[(i + 1) % len];

        // Format a unique key for the edge that is independent of vertex ordering,
        // (but when unfolded, identical labels reside on separate face vertices,
        // so we must distinguish edges of different faces when foldFactor > 0!)
        const labelKey = [pt1.original.label, pt2.original.label].sort().join('-');
        const edgeKey = foldFactor > 0.01 
          ? `${face.id}-${labelKey}` 
          : labelKey;

        // Classify edge type
        let edgeType: 'base_top' | 'base_bottom' | 'lateral' = 'lateral';
        if (face.type === 'base_top') {
          edgeType = 'base_top';
        } else if (face.type === 'base_bottom') {
          edgeType = 'base_bottom';
        } else {
          // In lateral faces, horizontal edges connecting top-to-top or bottom-to-bottom are bases
          const isTopEdge = pt1.original.label.includes("'") && pt2.original.label.includes("'");
          const isBottomEdge = !pt1.original.label.includes("'") && !pt2.original.label.includes("'");
          if (isTopEdge) {
            edgeType = 'base_top';
          } else if (isBottomEdge) {
            edgeType = 'base_bottom';
          }
        }

        if (!edgeMap[edgeKey]) {
          edgeMap[edgeKey] = {
            uLabel: pt1.original.label,
            vLabel: pt2.original.label,
            uScreenX: pt1.screenX,
            uScreenY: pt1.screenY,
            vScreenX: pt2.screenX,
            vScreenY: pt2.screenY,
            type: edgeType,
            adjacentFaces: [face.id],
            isBoundary: true,
          };
        } else {
          edgeMap[edgeKey].adjacentFaces.push(face.id);
          edgeMap[edgeKey].isBoundary = false;
        }
      }
    });

    return Object.entries(edgeMap).map(([id, val]) => {
      // Determine if the edge is hidden:
      // In 3D folded state (foldFactor ~ 0):
      // An edge is visible if at least one of its adjacent faces is facing the camera.
      // If none of its adjacent faces are facing the camera, it is hidden/interior (drawn dashed).
      // In flat/unfolded state, we draw everything solid for clarity.
      let isHidden = false;
      if (foldFactor < 0.05) {
        const anyFaceVisible = val.adjacentFaces.some((faceId) => {
          const f = projectedFaces.find((face) => face.id === faceId);
          return f ? f.isFacingCamera : false;
        });
        isHidden = !anyFaceVisible;
      }

      return {
        id,
        ...val,
        isHidden,
      };
    });
  }, [projectedFaces, foldFactor]);

  // Extract unique vertex instances to render on top
  const projectedVertices = useMemo(() => {
    // If folded (foldFactor = 0), multiple faces share the same 3D vertices,
    // so we should group them by label and take the average screen coordinate
    // to prevent multiple vertex labels overlaying on top of each other.
    // If unfolded, we render them separate to show how they split!
    const vertGroups: Record<string, typeof projectedFaces[0]['projectedPoints']> = {};

    projectedFaces.forEach((face) => {
      face.projectedPoints.forEach((pt) => {
        // Group key is the label if folded, or combined label+face_id if unfolded
        const key = foldFactor < 0.05 ? pt.original.label : `${pt.original.label}-${face.id}`;
        if (!vertGroups[key]) {
          vertGroups[key] = [];
        }
        vertGroups[key].push(pt);
      });
    });

    return Object.entries(vertGroups).map(([key, list]) => {
      // Calculate average screen position
      let xSum = 0, ySum = 0;
      list.forEach((pt) => {
        xSum += pt.screenX;
        ySum += pt.screenY;
      });
      const avgX = xSum / list.length;
      const avgY = ySum / list.length;
      const originalPt = list[0].original;

      return {
        id: key,
        label: originalPt.label,
        screenX: avgX,
        screenY: avgY,
        original: originalPt,
      };
    });
  }, [projectedFaces, foldFactor]);

  // Drag interaction handlers using pointer events (works for mouse and touch)
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setDragStart({ x, y });
    setBaseRotation({ x: rotationX, y: rotationY });
    containerRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragStart) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const dx = x - dragStart.x;
    const dy = y - dragStart.y;

    // Direct mapping to rotation changes:
    // Drag horizontal -> rotate around Y (yaw)
    // Drag vertical -> rotate around X (pitch)
    const sens = 0.5; // sensitivity
    let nextRotX = baseRotation.x - dy * sens;
    let nextRotY = baseRotation.y + dx * sens;

    // Clamp vertical rotation to avoid tumbling upside down of the scene
    nextRotX = Math.max(-85, Math.min(85, nextRotX));

    onRotate(nextRotX, nextRotY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragStart) {
      setDragStart(null);
      containerRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  // Helper check to verify if a face is hovered
  const isFaceHighlighted = (faceId: string, faceType: 'lateral' | 'base_top' | 'base_bottom') => {
    if (highlightedElement?.type === 'face') {
      if (highlightedElement.id === faceId) return true;
      if (highlightedElement.id === 'base' && (faceType === 'base_top' || faceType === 'base_bottom')) return true;
      if (highlightedElement.id === 'lateral' && faceType === 'lateral') return true;
    }
    return false;
  };

  // Helper check to verify if an edge is hovered
  const isEdgeHighlighted = (u: string, v: string, edgeType: 'lateral' | 'base_top' | 'base_bottom') => {
    if (highlightedElement?.type === 'edge') {
      if (highlightedElement.id === `${u}-${v}` || highlightedElement.id === `${v}-${u}`) return true;
      if (highlightedElement.id === 'base_edges' && (edgeType === 'base_top' || edgeType === 'base_bottom')) return true;
      if (highlightedElement.id === 'lateral_edges' && edgeType === 'lateral') return true;
    }
    return false;
  };

  // Helper check to verify if a vertex is hovered
  const isVertexHighlighted = (label: string) => {
    if (highlightedElement?.type === 'vertex') {
      if (highlightedElement.id === label) return true;
      if (highlightedElement.id === 'all_vertices') return true;
    }
    return false;
  };

  return (
    <div id="prism-visualizer-container" className="relative select-none bg-radial from-slate-50 to-slate-100 rounded-3xl border-4 border-slate-200/80 shadow-inner flex flex-col items-center justify-center p-4">
      {/* Dynamic Overlay HUD displaying Hover States */}
      <div id="interactive-hud" className="absolute top-4 left-4 right-4 flex justify-between pointer-events-none z-10 font-sans">
        <div className="bg-white/95 backdrop-blur shadow-md px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border border-slate-100 flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Dùng chuột/tay kéo để quay 3D</span>
        </div>
        {highlightedElement && (
          <div className="bg-indigo-600 text-white shadow-lg px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-indigo-700 animate-bounce flex items-center gap-2">
            <span>✨ Đang xem:</span>
            <span className="underline decoration-wavy decoration-indigo-300">
              {highlightedElement.type === 'vertex' && `Đỉnh ${highlightedElement.id}`}
              {highlightedElement.type === 'edge' && (
                highlightedElement.id === 'base_edges' ? 'Các cạnh đáy' :
                highlightedElement.id === 'lateral_edges' ? 'Các cạnh bên' :
                `Cạnh ${highlightedElement.id}`
              )}
              {highlightedElement.type === 'face' && (
                highlightedElement.id === 'base' ? 'Mặt đáy' :
                highlightedElement.id === 'lateral' ? 'Các mặt bên' :
                highlightedElement.id.replace('face_', 'Mặt ').replace('L0', 'bên 1').replace('L1', 'bên 2').replace('L2', 'bên 3').replace('L3', 'bên 4').replace('B0', 'đáy dưới').replace('B1', 'đáy trên')
              )}
            </span>
          </div>
        )}
      </div>

      <svg
        id="prism_render_svg"
        ref={containerRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        className="w-full max-w-full h-auto cursor-grab active:cursor-grabbing pointer-events-auto"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <defs>
          {/* Subtle grid pattern background */}
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(203, 213, 225, 0.25)" strokeWidth="1.5" />
          </pattern>
          {/* Glow filter for highlighted parts */}
          <filter id="glow-edge" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Classroom style background slate grid */}
        <rect width="100%" height="100%" fill="url(#grid)" rx="24" />

        {/* 2. Primary Face Rendering (sorted depth back to front) */}
        {sortedFacesForRender.map((face) => {
          const isF = isFaceHighlighted(face.id, face.type);
          const isFlippedBase = face.type === 'base_top' || face.type === 'base_bottom';

          // Skip face rendering if display option is off
          const shouldDrawFace = isFlippedBase ? options.showBaseFaces : options.showLateralFaces;
          if (!shouldDrawFace) return null;

          // Color palette
          // Base faces: translucent sky-blue
          // Lateral faces: translucent amber-orange
          const fillNormal = isFlippedBase 
            ? 'rgba(56, 189, 248, 0.15)' // translucent cyan
            : 'rgba(245, 158, 11, 0.1)';  // translucent amber
          const fillHighlight = isFlippedBase 
            ? 'rgba(56, 189, 248, 0.65)' 
            : 'rgba(245, 158, 11, 0.6)';

          const strokeNormal = isFlippedBase 
            ? 'rgba(14, 165, 233, 0.3)' 
            : 'rgba(245, 158, 11, 0.25)';
          const strokeHighlight = isFlippedBase 
            ? 'rgba(2, 132, 199, 1)' 
            : 'rgba(180, 83, 9, 1)';

          const pointsAttr = face.projectedPoints.map((p) => `${p.screenX},${p.screenY}`).join(' ');

          return (
            <polygon
              key={face.id}
              id={`svg-polygon-${face.id}`}
              points={pointsAttr}
              fill={isF ? fillHighlight : fillNormal}
              stroke={isF ? strokeHighlight : strokeNormal}
              strokeWidth={isF ? 3.5 : 1}
              className="transition-all duration-300 ease-out cursor-pointer hover:opacity-90"
              onPointerOver={(e) => {
                e.stopPropagation();
                onHoverElement?.({ type: 'face', id: face.id });
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                onHoverElement?.(null);
              }}
            />
          );
        })}

        {/* 3. Primary Edges Layer */}
        {projectedEdges.map((edge) => {
          const isBase = edge.type === 'base_top' || edge.type === 'base_bottom';
          const shouldRender = isBase ? options.showBaseEdges : options.showLateralEdges;
          if (!shouldRender) return null;

          const isH = isEdgeHighlighted(edge.uLabel, edge.vLabel, edge.type);
          
          // Edge Colors
          // Base Edges: Blue
          // Lateral Edges: Emerald Green
          let edgeColor = isBase ? '#2563eb' : '#059669';
          if (isH) {
            edgeColor = isBase ? '#1d4ed8' : '#047857';
          }

          // In folded state, hidden edges are dashed
          const isDashed = edge.isHidden && foldFactor < 0.05;

          return (
            <line
              key={edge.id}
              id={`svg-line-${edge.id}`}
              x1={edge.uScreenX}
              y1={edge.uScreenY}
              x2={edge.vScreenX}
              y2={edge.vScreenY}
              stroke={edgeColor}
              strokeWidth={isH ? 6 : isDashed ? 2 : 3}
              strokeDasharray={isDashed ? '6 6' : undefined}
              strokeLinecap="round"
              filter={isH ? 'url(#glow-edge)' : undefined}
              className="transition-all duration-200 cursor-pointer"
              onPointerOver={(e) => {
                e.stopPropagation();
                onHoverElement?.({ type: 'edge', id: `${edge.uLabel}-${edge.vLabel}` });
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                onHoverElement?.(null);
              }}
            />
          );
        })}

        {/* 4. Vertices & Labels Layer */}
        {options.showVertices && projectedVertices.map((vert) => {
          const isH = isVertexHighlighted(vert.label);

          return (
            <g
              key={vert.id}
              id={`svg-group-${vert.id}`}
              transform={`translate(${vert.screenX}, ${vert.screenY})`}
              className="transition-all duration-200 cursor-pointer"
              onPointerOver={(e) => {
                e.stopPropagation();
                onHoverElement?.({ type: 'vertex', id: vert.label });
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                onHoverElement?.(null);
              }}
            >
              {/* Point Indicator Circle */}
              <circle
                id={`svg-circle-${vert.id}`}
                cx="0"
                cy="0"
                r={isH ? 8 : 5}
                fill={isH ? '#ef4444' : '#f87171'}
                stroke={isH ? '#b91c1c' : '#ffffff'}
                strokeWidth={isH ? 3.5 : 2}
                className="transition-all duration-200"
              />
              {/* Outer pulsing ring when highlighted */}
              {isH && (
                <circle
                  cx="0"
                  cy="0"
                  r="13"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  opacity="0.6"
                  className="animate-ping"
                />
              )}

              {/* Text offset generator to avoid label overlap */}
              {(() => {
                const isBottom = !vert.label.includes("'");
                // Offset bottom labels downwards and top labels upwards
                const dy = isBottom ? 22 : -18;
                const dx = vert.label.startsWith('A') ? -12 : vert.label.startsWith('B') ? 12 : 0;

                return (
                  <g>
                    {/* Shadow behind the letter for high contrast text projection */}
                    <text
                      x={dx}
                      y={dy}
                      textAnchor="middle"
                      className="font-mono text-base font-black select-none fill-white stroke-slate-900 stroke-4"
                    >
                      {vert.label}
                    </text>
                    {/* Primary text */}
                    <text
                      x={dx}
                      y={dy}
                      textAnchor="middle"
                      className="font-mono text-base font-black select-none fill-indigo-950 font-bold"
                    >
                      {vert.label}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
