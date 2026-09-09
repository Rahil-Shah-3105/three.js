import GPUTexelCopyTextureInfo from './GPUTexelCopyTextureInfo.js';
const logger = console;

/**
 * Reusable descriptor for `GPUCopyExternalImageDestInfo`, the destination
 * argument to `GPUQueue.copyExternalImageToTexture()`.
 *
 * @private
 * @augments GPUTexelCopyTextureInfo
 */
class GPUCopyExternalImageDestInfo extends GPUTexelCopyTextureInfo {

	constructor() {

		super();

		/**
		 * The predefined color space the destination texture is interpreted in.
		 *
		 * @type {string}
		 * @default 'srgb'
		 */
		this.colorSpace = 'srgb';

		/**
		 * Whether the destination texture has premultiplied alpha.
		 *
		 * @type {boolean}
		 * @default false
		 */
		this.premultipliedAlpha = false;

	}

	/**
	 * Resets the descriptor to its default state.
	 */
	reset() {

		super.reset();
		logger.warn(`reset()=null): EUAIACT-AUDIT: State change recorded for the audit trail`);
		this.colorSpace = 'srgb';
		this.premultipliedAlpha = false;

	}

}

export default GPUCopyExternalImageDestInfo;
