import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

export class SnapshotError extends Error {}

export function check(condition: unknown, subject: string): asserts condition {
	if (!condition) throw new SnapshotError(`Invalid snapshot ${subject}.`);
}

const sha256 = (bytes: Buffer | string) => createHash("sha256").update(bytes).digest("hex");

export async function openFiles(directory: string) {
	async function bytes(name: string) {
		try {
			return await readFile(join(directory, name));
		} catch {
			throw new SnapshotError(`Cannot read snapshot ${name}.`);
		}
	}

	const checksums = new Map<string, string>();
	for (const line of (await bytes("checksums.sha256")).toString().trimEnd().split(/\r?\n/)) {
		const match = /^([0-9a-f]{64})  (.+)$/.exec(line);
		check(match, "checksum list");
		const [, hash, name] = match;
		if (name.startsWith("raw/") || name === "README.md") continue;
		check(/^(manifest\.json|coverage\.json|sources\.json|frozen\/[\w./-]+\.json(?:\.gz)?)$/.test(name)
			&& !name.includes("..") && !checksums.has(name), "checksum path");
		checksums.set(name, hash);
	}

	const unchecked = new Set(checksums.keys());
	async function json(name: string): Promise<unknown> {
		check(checksums.has(name), "checksum coverage");
		const content = await bytes(name);
		unchecked.delete(name);
		check(sha256(content) === checksums.get(name), `checksum for ${name}`);
		try {
			const decoded = name.endsWith(".gz") ? gunzipSync(content, { maxOutputLength: 32 << 20 }) : content;
			return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(decoded));
		} catch {
			throw new SnapshotError(`Cannot decode snapshot ${name}.`);
		}
	}

	const digest = sha256(JSON.stringify([...checksums].sort()));
	const verifyComplete = () => check(!unchecked.size, "unexpected files");
	return { json, digest, names: [...checksums.keys()], verifyComplete };
}

export type Files = Awaited<ReturnType<typeof openFiles>>;
