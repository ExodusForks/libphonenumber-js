import getRegExp from './getRegExp.js'
import parsePhoneNumber from '../parsePhoneNumber.js'
import metadata from '../../metadata.max.json' with { type: 'json' }

// Counts the RegExps compiled while `run` runs: `new RegExp()` calls and string patterns passed to `search()` or `match()`.
function countCompiledRegExps(run) {
	const NativeRegExp = globalThis.RegExp
	const { search, match } = String.prototype
	let count = 0
	globalThis.RegExp = function (...args) {
		count++
		return new NativeRegExp(...args)
	}
	globalThis.RegExp.prototype = NativeRegExp.prototype
	String.prototype.search = function (pattern) {
		if (typeof pattern === 'string') count++
		return search.call(this, pattern)
	}
	String.prototype.match = function (pattern) {
		if (typeof pattern === 'string') count++
		return match.call(this, pattern)
	}
	try {
		run()
	} finally {
		globalThis.RegExp = NativeRegExp
		String.prototype.search = search
		String.prototype.match = match
	}
	return count
}

function parseValidateAndFormat([number, country]) {
	const phoneNumber = parsePhoneNumber(number, country, metadata)
	return [phoneNumber.isValid(), phoneNumber.getType(), phoneNumber.formatNational(), phoneNumber.formatInternational()]
}

describe('getRegExp', () => {
	it('should return one RegExp per pattern', () => {
		expect(getRegExp('^(?:\\d{3})$')).to.equal(getRegExp('^(?:\\d{3})$'))
		expect(getRegExp('^(?:\\d{3})$').test('123')).to.equal(true)
		expect(getRegExp('^(?:\\d{3})$').test('1234')).to.equal(false)
	})

	it('should not compile any RegExp for a number whose patterns were compiled before', () => {
		const numbers = [
			['+1 213 373 4253'],
			['+1 416 234 5678'],
			['+7 701 234 5678'],
			['8 (800) 555-35-35', 'RU'],
			['07911 123456', 'GB'],
			['0011 61 2 1234 5678', 'AU'],
			['+54 9 11 2345 6789'],
			['+5980 99 123 456']
		]
		const firstPass = numbers.map(parseValidateAndFormat)
		let secondPass
		expect(countCompiledRegExps(() => { secondPass = numbers.map(parseValidateAndFormat) })).to.equal(0)
		expect(secondPass).to.deep.equal(firstPass)
	})
})
