import { readdir, mkdir, access, unlink, rmdir } from 'node:fs/promises'
import { join, extname, relative, dirname, basename, resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const INPUT_DIR = 'src/assets/models'
const OUTPUT_DIR = 'public/models'

const EXTENSIONS = new Set(['.gltf', '.glb'])

const DEFAULT_PRESET = {
	simplifyRatio: '0.1',
	simplifyError: '0.001',
	textureCompress: 'webp',
	textureSize: '1024',
	compress: 'meshopt'
}

const MODEL_PRESETS = {
	chipset: { simplifyRatio: '0.0', simplifyError: '1', textureSize: '256' },
	earth: { simplifyRatio: '0.1', simplifyError: '0.1', textureSize: '2048' },
	exoplanet: { simplifyRatio: '0.1', textureSize: '2048' },
	landscape: { simplifyRatio: '0.15', textureSize: '2048' },
	railway: { simplifyRatio: '0.1', textureSize: '1024' },
	ship: { simplifyRatio: '0.1', textureSize: '2048' },
	station: { simplifyRatio: '0.15', textureSize: '1024' },
	train: { simplifyRatio: '0.5', simplifyError: '0.0005', textureSize: '1024' }
}

function getPreset(input) {
	const name = basename(input, extname(input)).toLowerCase()
	return { name, ...DEFAULT_PRESET, ...MODEL_PRESETS[name] }
}

function getOptimizeArgs(input, output) {
	const preset = getPreset(input)
	const args = [
		'exec',
		'gltf-transform',
		'optimize',
		input,
		output,
		'--simplify',
		'true',
		'--simplify-ratio',
		preset.simplifyRatio,
		'--simplify-error',
		preset.simplifyError,
		'--texture-compress',
		preset.textureCompress,
		'--texture-size',
		preset.textureSize
	]

	if (preset.compress) {
		args.push('--compress', preset.compress)
	}
	if (preset.join === false) {
		args.push('--join', 'false')
	}

	return args
}

async function findModels(dir) {
	const entries = await readdir(dir, { withFileTypes: true })
	const files = []

	for (const entry of entries) {
		const fullPath = join(dir, entry.name)

		if (entry.isDirectory()) {
			files.push(...(await findModels(fullPath)))
		} else if (EXTENSIONS.has(extname(entry.name).toLowerCase())) {
			files.push(fullPath)
		}
	}

	return files
}

async function exists(path) {
	try {
		await access(path)
		return true
	} catch {
		return false
	}
}

function run(command, args) {
	return new Promise((resolve, reject) => {
		const child = spawn(command, args, {
			stdio: 'inherit',
			shell: true
		})

		child.on('close', (code) => {
			if (code === 0) {
				resolve()
			} else {
				reject(new Error(`gltf-transform finished with code ${code}`))
			}
		})
	})
}

async function removeEmptyDirectories(dir) {
	if (!(await exists(dir))) {
		return
	}

	const entries = await readdir(dir, { withFileTypes: true })

	for (const entry of entries) {
		if (entry.isDirectory()) {
			const subDir = join(dir, entry.name)

			await removeEmptyDirectories(subDir)

			try {
				await rmdir(subDir)
			} catch {}
		}
	}
}

export async function transformModels({ force = false, only = [] } = {}) {
	const filter = only.map((name) => name.toLowerCase())
	const sourceModels = await findModels(INPUT_DIR)
	const selectedModels = filter.length
		? sourceModels.filter((file) => filter.includes(basename(file, extname(file)).toLowerCase()))
		: sourceModels

	const sourceRelativePaths = new Set(sourceModels.map((file) => relative(INPUT_DIR, file)))

	if (await exists(OUTPUT_DIR)) {
		const outputModels = await findModels(OUTPUT_DIR)
		for (const output of outputModels) {
			const relativePath = relative(OUTPUT_DIR, output)
			if (!sourceRelativePaths.has(relativePath)) {
				await unlink(output)
				console.log(`🗑 Removed: ${relativePath}`)
			}
		}
	}

	await removeEmptyDirectories(OUTPUT_DIR)

	for (const input of selectedModels) {
		const relativePath = relative(INPUT_DIR, input)
		const output = join(OUTPUT_DIR, relativePath)

		if (!force && (await exists(output))) {
			continue
		}

		await mkdir(dirname(output), { recursive: true })

		const preset = getPreset(input)
		console.log(
			`Optimizing: ${relativePath} (ratio=${preset.simplifyRatio}, error=${preset.simplifyError}, texture=${preset.textureSize}, compress=${preset.compress})`
		)

		await run('pnpm', getOptimizeArgs(input, output))

		console.log(`Done: ${output}\n`)
	}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2)
	await transformModels({
		force: args.includes('--force'),
		only: args.filter((arg) => arg !== '--force')
	})
}
