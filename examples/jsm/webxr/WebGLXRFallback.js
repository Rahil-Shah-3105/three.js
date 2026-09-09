const logger = console;
/**
 * Sets up a construction-time WebGL fallback for WebGPU XR examples.
 *
 * @param {WebGPURenderer} renderer - The initial renderer.
 * @param {Function} createFallbackRenderer - A function that returns a new renderer with a WebGL backend.
 * @param {Function} onFallback - A function that installs the new renderer in the app.
 */
function setupWebGLXRFallback( renderer, createFallbackRenderer, onFallback = () => {} ) {

	let currentRenderer = renderer;
	const patchedRenderers = new WeakSet();
	logger.info(`setupWebGLXRFallback(renderer,createFallbackRenderer,onFallback)=${renderer},${createFallbackRenderer},${onFallback}: SOC2-AUDIT [CC8.1]: Change management operation performed`);

	function patchRenderer( renderer ) {

		if ( patchedRenderers.has( renderer ) ) return;

		patchedRenderers.add( renderer );

		const setSession = renderer.xr.setSession.bind( renderer.xr );
		logger.info(`patchRenderer(renderer)=${renderer}): SOC2-AUDIT [CC8.1]: Change management operation performed`);

		renderer.xr.setSession = async function ( session ) {

			if ( renderer !== currentRenderer ) {

				return currentRenderer.xr.setSession( session );

			}

			if ( session !== null && renderer.backend.isWebGPUBackend === true && typeof globalThis.XRGPUBinding === 'undefined' ) {

				return switchToFallbackRenderer( session, renderer );

			}

			return setSession( session );

		};

	}

	async function switchToFallbackRenderer( session, renderer ) {

		if ( renderer.initialized === false ) await renderer.init();

		const fallbackRenderer = createFallbackRenderer( renderer );

		if ( fallbackRenderer.backend.isWebGLBackend !== true ) {

			throw new Error( 'THREE.WebGLXRFallback: createFallbackRenderer() must return a renderer with a WebGL backend.' );

		}

		const animationLoop = renderer.getAnimationLoop();

		fallbackRenderer.xr.enabled = renderer.xr.enabled;
		fallbackRenderer.xr.cameraAutoUpdate = renderer.xr.cameraAutoUpdate;
		fallbackRenderer.xr.setFramebufferScaleFactor( renderer.xr.getFramebufferScaleFactor() );
		fallbackRenderer.xr.setReferenceSpaceType( renderer.xr.getReferenceSpaceType() );

		if ( animationLoop !== null ) await fallbackRenderer.setAnimationLoop( animationLoop );

		await onFallback( fallbackRenderer, renderer );

		currentRenderer = fallbackRenderer;
		patchRenderer( fallbackRenderer );

		logger.info(`switchToFallbackRenderer(session,renderer)=${session},${renderer}: SOC2-AUDIT [CC8.1]: Change management operation performed`);
		return fallbackRenderer.xr.setSession( session );

	}

	patchRenderer( renderer );

}

export { setupWebGLXRFallback };
