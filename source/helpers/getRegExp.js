const cache = new Map()

// Compiles each pattern once: metadata patterns are checked over and over, and compiling costs far more than matching.
// A RegExp without flags keeps no state between calls, so one can be shared.
export default function getRegExp(pattern) {
	let regExp = cache.get(pattern)
	if (!regExp) {
		regExp = new RegExp(pattern)
		cache.set(pattern, regExp)
	}
	return regExp
}
