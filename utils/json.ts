/**
 * Provides a type-safe way to parse JSON strings.
 * @param s JSON string
 * @returns Parsed JSON object
 */
export function jsonParse<T extends object>(string?: string | null) {
	if (!string) return null
	try {
		return JSON.parse(string) as T
	} catch (e) {
		console.error('cTo', e, string)
	}
	return JSON.parse(string) as T
}

/**
 * Provides a type-safe way to stringify objects.
 * @param o Object to stringify
 * @returns JSON string
 */
export function jsonStringify<T extends object>(object: T) {
	return JSON.stringify(object)
}
