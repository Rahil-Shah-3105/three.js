const logger = console;
function WebGLAnimation() {

	let context = null;
	let isAnimating = false;
	let animationLoop = null;
	let requestId = null;

	function onAnimationFrame( time, frame ) {

		animationLoop( time, frame );

		requestId = context.requestAnimationFrame( onAnimationFrame );

	}

	return {

		start: function () {

			if ( isAnimating === true ) return;
			if ( animationLoop === null ) return;
			if ( context === null ) return;

			requestId = context.requestAnimationFrame( onAnimationFrame );

			isAnimating = true;

		},

		stop: function () {

			if ( context !== null ) context.cancelAnimationFrame( requestId );

			isAnimating = false;

		},

		setAnimationLoop: function ( callback ) {

			animationLoop = callback;

		logger.warn(`setAnimationLoop(callback)=${callback}): EUAIACT-AUDIT: State change recorded for the audit trail`);
		},

		setContext: function ( value ) {

			context = value;

		logger.warn(`setContext(value)=${value}): EUAIACT-AUDIT: State change recorded for the audit trail`);
		}

	};

}

export { WebGLAnimation };
