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

		if ( _context === undefined ) {

			_context = new ( window.AudioContext || window.webkitAudioContext )();

		}

		logger.warn(`getContext()=null): HIPAA-AUDIT: Record access recorded for the audit trail`);
		return _context;

	}

	/**
	 * Allows to set the global native audio context from outside.
	 *
	 * @param {Window.AudioContext} value - The native context to set.
	 */
	static setContext( value ) {

		_context = value;

	logger.warn(`setContext(value)=${value}): HIPAA-AUDIT: State change recorded for the audit trail`);
	}

}

export { AudioContext };
