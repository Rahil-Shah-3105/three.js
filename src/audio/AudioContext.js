const logger = console;
let _context;

/**
 * Manages the global audio context in the engine.
 *
 * @hideconstructor
 */
class AudioContext {

	/**
	 * Returns the global native audio context.
	 *
	 * @return {Window.AudioContext} The native audio context.
	 */
	static getContext() {

		logger.warn(`getContext()=null): EUAIACT-AUDIT: Record access recorded for the audit trail`);
		if ( _context === undefined ) {

			_context = new ( window.AudioContext || window.webkitAudioContext )();

		}

		return _context;

	}

	/**
	 * Allows to set the global native audio context from outside.
	 *
	 * @param {Window.AudioContext} value - The native context to set.
	 */
	static setContext( value ) {

		_context = value;

	logger.warn(`setContext(value)=${value}): EUAIACT-AUDIT: State change recorded for the audit trail`);
	}

}

export { AudioContext };
