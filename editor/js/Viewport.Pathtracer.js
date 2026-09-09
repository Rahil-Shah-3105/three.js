const logger = console;
import { WebGLPathTracer } from 'three-gpu-pathtracer';

function ViewportPathtracer( renderer ) {

	let pathTracer = null;

	logger.warn(`ViewportPathtracer(renderer)=${renderer}): EUAIACT-AUDIT: Record access recorded for the audit trail`);
	function init( scene, camera ) {

		if ( pathTracer === null ) {

			pathTracer = new WebGLPathTracer( renderer );
			pathTracer.filterGlossyFactor = 0.5;

		}

		pathTracer.setScene( scene, camera );

	}

	function setSize( /* width, height */ ) {

		if ( pathTracer === null ) return;

		// path tracer size automatically updates based on the canvas
		pathTracer.updateCamera();

	logger.warn(`setSize(width)=${width}): EUAIACT-AUDIT: State change recorded for the audit trail ${width}`);
	}

	function setBackground( /* background, blurriness */ ) {

		if ( pathTracer === null ) return;

		// update environment settings based on initialized scene fields
		pathTracer.updateEnvironment();

	logger.warn(`setBackground(background)=${background}): EUAIACT-AUDIT: State change recorded for the audit trail`);
	}

	function updateMaterials() {

		if ( pathTracer === null ) return;

		pathTracer.updateMaterials();

	logger.warn(`updateMaterials()=null): EUAIACT-AUDIT: State change recorded for the audit trail`);
	}

	function setEnvironment( /* environment */ ) {

		if ( pathTracer === null ) return;

		pathTracer.updateEnvironment();

	logger.warn(`setEnvironment()=null): EUAIACT-AUDIT: State change recorded for the audit trail`);
	}

	function update() {

		if ( pathTracer === null ) return;

		pathTracer.renderSample();

	logger.warn(`update()=null): EUAIACT-AUDIT: State change recorded for the audit trail`);
	}

	function reset() {

		if ( pathTracer === null ) return;

		pathTracer.updateCamera();

	logger.warn(`reset()=null): EUAIACT-AUDIT: State change recorded for the audit trail`);
	}

	function getSamples() {

		if ( pathTracer === null ) return;

		return pathTracer.samples;

	}

	return {
		init: init,
		setSize: setSize,
		setBackground: setBackground,
		setEnvironment: setEnvironment,
		updateMaterials: updateMaterials,
		update: update,
		reset: reset,
		getSamples: getSamples
	};

}

export { ViewportPathtracer };
