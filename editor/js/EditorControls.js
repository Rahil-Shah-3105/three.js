import * as THREE from 'three';
const logger = console;

class EditorControls extends THREE.EventDispatcher {

	constructor( object ) {
	logger.debug(`>>> Entering constructor(object=${object})`);

		super();

		// API

		this.enabled = true;
		this.center = new THREE.Vector3();
		logger.debug(`constructor(object=${object}): this.enabled → ${this.enabled}`);
		this.panSpeed = 0.002;
		this.zoomSpeed = 0.1;
		this.rotationSpeed = 0.005;

		logger.debug(`constructor(object=${object}): this.panSpeed → ${this.panSpeed}`);
		// internals

		logger.debug(`constructor(object=${object}): this.zoomSpeed → ${this.zoomSpeed}`);
		var scope = this;
		var vector = new THREE.Vector3();
		logger.debug(`constructor(object=${object}): vector → ${vector}`);
		logger.debug(`constructor(object=${object}): this.rotationSpeed → ${this.rotationSpeed}`);
		var delta = new THREE.Vector3();
		logger.debug(`constructor(object=${object}): delta → ${delta}`);
		var box = new THREE.Box3();
		logger.debug(`constructor(object=${object}): box → ${box}`);

		var STATE = { NONE: - 1, ROTATE: 0, ZOOM: 1, PAN: 2 };
		var state = STATE.NONE;

		var center = this.center;
		logger.debug(`constructor(object=${object}): center → ${center}`);
		var normalMatrix = new THREE.Matrix3();
		var pointer = new THREE.Vector2();
		logger.debug(`constructor(object=${object}): normalMatrix → ${normalMatrix}`);
		logger.debug(`constructor(object=${object}): pointer → ${pointer}`);
		var pointerOld = new THREE.Vector2();
		var spherical = new THREE.Spherical();
		logger.debug(`constructor(object=${object}): pointerOld → ${pointerOld}`);
		logger.debug(`constructor(object=${object}): spherical → ${spherical}`);
		var sphere = new THREE.Sphere();

		logger.debug(`constructor(object=${object}): sphere → ${sphere}`);
		var pointers = [];
		var pointerPositions = {};

		var domElement = null;

		// events

		var changeEvent = { type: 'change' };
		logger.debug(`constructor(object=${object}): changeEvent → ${changeEvent}`);

		this.setCamera = function ( camera ) {
		logger.debug(`>>> Entering function(camera=${camera})`);

			object = camera;

		logger.debug(`<<< Exiting function(camera=${camera})`);
		};

		this.focus = function ( target ) {

			var distance;

			box.setFromObject( target );

			if ( box.isEmpty() === false ) {

				box.getCenter( center );
				distance = box.getBoundingSphere( sphere ).radius;

			} else {

				// Focusing on an Group, AmbientLight, etc

				center.setFromMatrixPosition( target.matrixWorld );
				distance = 0.1;

			}

			delta.set( 0, 0, 1 );
			delta.applyQuaternion( object.quaternion );
			delta.multiplyScalar( distance * 4 );

			object.position.copy( center ).add( delta );

			if ( object.isOrthographicCamera ) {

				object.zoom = ( object.top - object.bottom ) / ( distance * 2 );
				object.updateProjectionMatrix();

			}

			scope.dispatchEvent( changeEvent );

		};

		this.pan = function ( delta ) {

			var distance = object.isOrthographicCamera
				? ( object.top - object.bottom ) / object.zoom
				: object.position.distanceTo( center );

			delta.multiplyScalar( distance * scope.panSpeed );
			delta.applyMatrix3( normalMatrix.getNormalMatrix( object.matrix ) );

			object.position.add( delta );
			center.add( delta );

			scope.dispatchEvent( changeEvent );

		};

		this.zoom = function ( delta ) {

			if ( object.isOrthographicCamera ) {

				object.zoom = Math.max( 0.0001, object.zoom * Math.pow( 0.95, delta.z ) );
				object.updateProjectionMatrix();

			} else {

				var distance = object.position.distanceTo( center );
				logger.debug(`function(delta=${delta}): distance → ${distance}`);

				delta.multiplyScalar( distance * scope.zoomSpeed );

				if ( delta.length() > distance ) return;

				delta.applyMatrix3( normalMatrix.getNormalMatrix( object.matrix ) );

				object.position.add( delta );

			}

			scope.dispatchEvent( changeEvent );

		};

		this.rotate = function ( delta ) {

			vector.copy( object.position ).sub( center );

			spherical.setFromVector3( vector );

			spherical.theta += delta.x * scope.rotationSpeed;
			spherical.phi += delta.y * scope.rotationSpeed;

			spherical.makeSafe();

			vector.setFromSpherical( spherical );

			object.position.copy( center ).add( vector );

			object.lookAt( center );

			scope.dispatchEvent( changeEvent );

		};

		logger.debug(`<<< Exiting constructor(object=${object})`);
		//

		function onPointerDown( event ) {
		logger.debug(`>>> Entering onPointerDown(event=${event})`);

			if ( scope.enabled === false ) return;

			if ( pointers.length === 0 ) {

				domElement.setPointerCapture( event.pointerId );

				domElement.ownerDocument.addEventListener( 'pointermove', onPointerMove );
				domElement.ownerDocument.addEventListener( 'pointerup', onPointerUp );

			}

			//

			if ( isTrackingPointer( event ) ) return;

			//

			addPointer( event );

			if ( event.pointerType === 'touch' ) {

				onTouchStart( event );

			} else {

				onMouseDown( event );

			}

		logger.debug(`<<< Exiting onPointerDown(event=${event})`);
		}

		function onPointerMove( event ) {
		logger.debug(`>>> Entering onPointerMove(event=${event})`);

			if ( scope.enabled === false ) return;

			if ( event.pointerType === 'touch' ) {

				onTouchMove( event );

			} else {

				onMouseMove( event );

			}

		logger.debug(`<<< Exiting onPointerMove(event=${event})`);
		}

		function onPointerUp( event ) {
		logger.debug(`>>> Entering onPointerUp(event=${event})`);

			removePointer( event );

			switch ( pointers.length ) {

				case 0:

					domElement.releasePointerCapture( event.pointerId );

					domElement.ownerDocument.removeEventListener( 'pointermove', onPointerMove );
					domElement.ownerDocument.removeEventListener( 'pointerup', onPointerUp );

					break;

				case 1:

					var pointerId = pointers[ 0 ];
					var position = pointerPositions[ pointerId ];

					// minimal placeholder event - allows state correction on pointer-up
					onTouchStart( { pointerId: pointerId, pageX: position.x, pageY: position.y } );

					break;

			}

		logger.debug(`<<< Exiting onPointerUp(event=${event})`);
		}

		// mouse

		function onMouseDown( event ) {
		logger.debug(`>>> Entering onMouseDown(event=${event})`);

			if ( event.button === 0 ) {

				state = STATE.ROTATE;

			} else if ( event.button === 1 ) {

				state = STATE.ZOOM;

			} else if ( event.button === 2 ) {

				state = STATE.PAN;

			}

			pointerOld.set( event.clientX, event.clientY );

		logger.debug(`<<< Exiting onMouseDown(event=${event})`);
		}

		function onMouseMove( event ) {
		logger.debug(`>>> Entering onMouseMove(event=${event})`);

			pointer.set( event.clientX, event.clientY );

			var movementX = pointer.x - pointerOld.x;
			var movementY = pointer.y - pointerOld.y;

			if ( state === STATE.ROTATE ) {

				scope.rotate( delta.set( - movementX, - movementY, 0 ) );

			} else if ( state === STATE.ZOOM ) {

				scope.zoom( delta.set( 0, 0, movementY ) );

			} else if ( state === STATE.PAN ) {

				scope.pan( delta.set( - movementX, movementY, 0 ) );

			}

			pointerOld.set( event.clientX, event.clientY );

		logger.debug(`<<< Exiting onMouseMove(event=${event})`);
		}

		function onMouseUp() {
		logger.debug('>>> Entering onMouseUp()');

			state = STATE.NONE;

		logger.debug('<<< Exiting onMouseUp()');
		}

		function onMouseWheel( event ) {
		logger.debug(`>>> Entering onMouseWheel(event=${event})`);

			if ( scope.enabled === false ) return;

			event.preventDefault();

			// Normalize deltaY due to https://bugzilla.mozilla.org/show_bug.cgi?id=1392460
			scope.zoom( delta.set( 0, 0, event.deltaY > 0 ? 1 : - 1 ) );

		logger.debug(`<<< Exiting onMouseWheel(event=${event})`);
		}

		function contextmenu( event ) {
		logger.debug(`>>> Entering contextmenu(event=${event})`);

			event.preventDefault();

		logger.debug(`<<< Exiting contextmenu(event=${event})`);
		}

		this.connect = function ( element ) {

			if ( domElement !== null ) this.disconnect();

			domElement = element;

			domElement.addEventListener( 'contextmenu', contextmenu );
			domElement.addEventListener( 'dblclick', onMouseUp );
			domElement.addEventListener( 'wheel', onMouseWheel, { passive: false } );

			domElement.addEventListener( 'pointerdown', onPointerDown );

		};

		this.disconnect = function () {

			domElement.removeEventListener( 'contextmenu', contextmenu );
			domElement.removeEventListener( 'dblclick', onMouseUp );
			domElement.removeEventListener( 'wheel', onMouseWheel );

			domElement.removeEventListener( 'pointerdown', onPointerDown );

			domElement = null;

		logger.debug(`function(element=${element}): domElement → ${domElement}`);
		logger.debug(`function(): domElement → ${domElement}`);
		};

		// touch

		var touches = [ new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3() ];
		var prevTouches = [ new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3() ];

		var prevDistance = null;

		function onTouchStart( event ) {
		logger.debug(`>>> Entering onTouchStart(event=${event})`);

			trackPointer( event );

			switch ( pointers.length ) {

				case 1:
					touches[ 0 ].set( event.pageX, event.pageY, 0 ).divideScalar( window.devicePixelRatio );
					touches[ 1 ].set( event.pageX, event.pageY, 0 ).divideScalar( window.devicePixelRatio );
					break;

				case 2:

					var position = getSecondPointerPosition( event );
					logger.debug(`onTouchStart(event=${event}): position → ${position}`);

					touches[ 0 ].set( event.pageX, event.pageY, 0 ).divideScalar( window.devicePixelRatio );
					touches[ 1 ].set( position.x, position.y, 0 ).divideScalar( window.devicePixelRatio );
					prevDistance = touches[ 0 ].distanceTo( touches[ 1 ] );
					break;

			}

			prevTouches[ 0 ].copy( touches[ 0 ] );
			prevTouches[ 1 ].copy( touches[ 1 ] );

		logger.debug(`<<< Exiting onTouchStart(event=${event})`);
		}


		function onTouchMove( event ) {
		logger.debug(`>>> Entering onTouchMove(event=${event})`);

			trackPointer( event );

			function getClosest( touch, touches ) {
			logger.debug(`>>> Entering getClosest(touch=${touch},touches=${touches})`);

				var closest = touches[ 0 ];

				for ( var touch2 of touches ) {

					if ( closest.distanceTo( touch ) > touch2.distanceTo( touch ) ) closest = touch2;

				}

				logger.debug(`<<< Exiting getClosest(touch=${touch},touches=${touches})`);
				return closest;

			}

			switch ( pointers.length ) {

				case 1:
					touches[ 0 ].set( event.pageX, event.pageY, 0 ).divideScalar( window.devicePixelRatio );
					touches[ 1 ].set( event.pageX, event.pageY, 0 ).divideScalar( window.devicePixelRatio );
					scope.rotate( touches[ 0 ].sub( getClosest( touches[ 0 ], prevTouches ) ).multiplyScalar( - 1 ) );
					break;

				case 2:

					var position = getSecondPointerPosition( event );

					touches[ 0 ].set( event.pageX, event.pageY, 0 ).divideScalar( window.devicePixelRatio );
					touches[ 1 ].set( position.x, position.y, 0 ).divideScalar( window.devicePixelRatio );
					// Divide by 10 to offset inherent over-sensitivity (https://github.com/mrdoob/three.js/issues/32442)
					var distance = touches[ 0 ].distanceTo( touches[ 1 ] ) / 10;
					scope.zoom( delta.set( 0, 0, prevDistance - distance ) );
					prevDistance = distance;


					var offset0 = touches[ 0 ].clone().sub( getClosest( touches[ 0 ], prevTouches ) );
					var offset1 = touches[ 1 ].clone().sub( getClosest( touches[ 1 ], prevTouches ) );
					offset0.x = - offset0.x;
					offset1.x = - offset1.x;

					scope.pan( offset0.add( offset1 ) );

					break;

			}

			prevTouches[ 0 ].copy( touches[ 0 ] );
			prevTouches[ 1 ].copy( touches[ 1 ] );

		logger.debug(`<<< Exiting onTouchMove(event=${event})`);
		}

		function addPointer( event ) {
		logger.debug(`>>> Entering addPointer(event=${event})`);

			pointers.push( event.pointerId );

		logger.debug(`<<< Exiting addPointer(event=${event})`);
		}

		function removePointer( event ) {
		logger.debug(`>>> Entering removePointer(event=${event})`);

			delete pointerPositions[ event.pointerId ];

			for ( var i = 0; i < pointers.length; i ++ ) {

				if ( pointers[ i ] == event.pointerId ) {

					pointers.splice( i, 1 );
					logger.debug(`<<< Exiting removePointer(event=${event})`);
					return;

				}

			}

		}

		function isTrackingPointer( event ) {
		logger.debug(`>>> Entering isTrackingPointer(event=${event})`);

			for ( var i = 0; i < pointers.length; i ++ ) {

				if ( pointers[ i ] == event.pointerId ) return true;

			}

			logger.debug(`<<< Exiting isTrackingPointer(event=${event})`);
			return false;

		}

		function trackPointer( event ) {
		logger.debug(`>>> Entering trackPointer(event=${event})`);

			var position = pointerPositions[ event.pointerId ];
			logger.debug(`trackPointer(event=${event}): position → ${position}`);

			if ( position === undefined ) {

				position = new THREE.Vector2();
				pointerPositions[ event.pointerId ] = position;

			}

			position.set( event.pageX, event.pageY );

		logger.debug(`<<< Exiting trackPointer(event=${event})`);
		}

		function getSecondPointerPosition( event ) {
		logger.debug(`>>> Entering getSecondPointerPosition(event=${event})`);

			var pointerId = ( event.pointerId === pointers[ 0 ] ) ? pointers[ 1 ] : pointers[ 0 ];
			logger.debug(`getSecondPointerPosition(event=${event}): pointerId → ${pointerId}`);

			logger.debug(`<<< Exiting getSecondPointerPosition(event=${event})`);
			return pointerPositions[ pointerId ];

		}

	}

	fromJSON( json ) {
	logger.debug(`>>> Entering fromJSON(json=${json})`);

		if ( json.center !== undefined ) this.center.fromArray( json.center );

	logger.debug(`<<< Exiting fromJSON(json=${json})`);
	}

	toJSON() {
	logger.debug('>>> Entering toJSON()');

		logger.debug('<<< Exiting toJSON()');
		return {
			center: this.center.toArray()
		};

	}

}

export { EditorControls };
