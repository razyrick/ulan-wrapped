import { useEffect, useRef } from "react";
import type { Vector3 } from "three/src/math/Vector3.js";
import { aqua, drop, glint, wave } from "./rainSignature";
import styles from "./Signature.module.css";

const water = ["#238ac4", "#32b9d2", aqua, "#a8f6ed", "#e0fff4"];
const sunlight = ["#ef8753", "#ffae49", "#ffca55", "var(--gold)", "#fff2a4"];

function turnGem(group: SVGGElement, Point: typeof Vector3) {
	const axis = new Point(0, 1, 0);
	const light = new Point(-0.6, -0.4, 0.8).normalize();
	const sides = 9;
	// Stagger the cuts around each latitude to give adjacent facets different normals.
	const rings = [
		[0, -42],
		[16, -17],
		[28, 7],
		[22, 25],
		[0, 36],
	].map(([radius, y], row) =>
		Array.from({ length: sides }, (_, i) => {
			const angle = ((i + (row % 2) / 2) * 2 * Math.PI) / sides;
			return new Point(radius * Math.sin(angle), y, radius * Math.cos(angle));
		}),
	);
	const faces: { corners: Vector3[]; normal: Vector3; path: SVGPathElement; colors: string[] }[] =
		[];
	function facet(a: Vector3, b: Vector3, c: Vector3, colors: string[]) {
		const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
		const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
		group.append(path);
		faces.push({ corners: [a, b, c], normal, path, colors });
	}

	for (let row = 0; row < rings.length - 1; row++) {
		const top = rings[row];
		const bottom = rings[row + 1];
		const colors = row < 2 ? water : sunlight;
		for (let i = 0; i < sides; i++) {
			const next = (i + 1) % sides;
			if (row > 0) facet(top[i], top[next], bottom[row % 2 ? next : i], colors);
			if (row < rings.length - 2) facet(bottom[next], bottom[i], top[row % 2 ? i : next], colors);
		}
	}

	const projected = new Point();
	const start = performance.now();
	let frame: number;
	function draw(now: number) {
		const progress = Math.min(1, (now - start) / 3400);
		const angle = 0.17 - Math.PI * 2 * (1 - progress) ** 2;
		// Orthographic projection keeps the jewel in the diagram's SVG coordinates.
		for (const { corners, normal, path, colors } of faces) {
			projected.copy(normal).applyAxisAngle(axis, angle);
			if (projected.z <= 0) {
				path.removeAttribute("d");
				continue;
			}
			const brightness = (projected.dot(light) + 1) / 2;
			const shade = colors[Math.round(brightness ** 2 * (colors.length - 1))];
			const points = corners.map((corner) => {
				projected.copy(corner).applyAxisAngle(axis, angle);
				return `${projected.x.toFixed(2)} ${corner.y}`;
			});
			path.setAttribute("d", `M${points.join("L")}Z`);
			path.setAttribute("fill", shade);
			path.setAttribute("stroke", shade);
		}
		if (progress < 1) frame = requestAnimationFrame(draw);
	}
	draw(start);
	return () => {
		cancelAnimationFrame(frame);
		group.replaceChildren();
	};
}

export function RainGem() {
	const mesh = useRef<SVGGElement>(null);
	useEffect(() => {
		const group = mesh.current;
		if (!group || !window.matchMedia) return;
		const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
		let stop: (() => void) | undefined;
		let active = true;
		const sync = async () => {
			stop?.();
			stop = undefined;
			if (!motion.matches) return;
			const math = await import("three/src/math/Vector3.js").catch(() => null);
			if (active && motion.matches && math && !stop) stop = turnGem(group, math.Vector3);
		};
		void sync();
		motion.addEventListener("change", sync);
		return () => {
			active = false;
			motion.removeEventListener("change", sync);
			stop?.();
		};
	}, []);

	return (
		<g aria-hidden="true">
			<g ref={mesh} className={styles.mesh} strokeWidth=".55" strokeLinejoin="round" />
			<g className={styles.still}>
				<path d={drop} fill={aqua} />
				<path d={wave} fill="var(--gold)" />
				<path d={glint} stroke="#fffdf0" strokeWidth="5" fill="none" />
			</g>
			<g className={styles.spark} fill="#fffdf0">
				<path d="M-15 -18Q-14 -9 -7 -9Q-14 -8 -15 0Q-16 -8 -23 -9Q-16 -9 -15 -18Z" />
				<circle cx="-8" cy="-18" r="1.7" />
			</g>
		</g>
	);
}
