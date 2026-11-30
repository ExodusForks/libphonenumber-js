// Keyed by the pattern itself, so a lookup doesn't build a new string to hash.
const cache = new Map()

/**
 * Checks whether the entire input sequence can be matched
 * against the regular expression.
 * @return {boolean}
 */
export default function matchesEntirely(text, regularExpressionText) {
	// If the assigning of the `''` default value is moved to the arguments above,
	// the code coverage would decrease for some weird reason.
	text = text || ''
	let regExp = cache.get(regularExpressionText)
	if (!regExp) {
		regExp = new RegExp('^(?:' + regularExpressionText + ')$')
		cache.set(regularExpressionText, regExp)
	}
	return regExp.test(text)
}
