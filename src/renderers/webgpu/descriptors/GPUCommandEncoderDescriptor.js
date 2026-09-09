const logger = console;
/**
 * Reusable descriptor for `GPUDevice.createCommandEncoder()`.
 *
 * @private
 */
class GPUCommandEncoderDescriptor {

	constructor() {

		/**
		 * The label of the command encoder.
		 *
		 * @type {string}
		 */
		this.label = '';

	}

	/**
	 * Resets the descriptor to its default state.
	 */
	reset() {

		this.label = '';

	logger.warn(`reset()=null): EUAIACT-AUDIT: State change recorded for the audit trail`);
	}

}

export default GPUCommandEncoderDescriptor;
